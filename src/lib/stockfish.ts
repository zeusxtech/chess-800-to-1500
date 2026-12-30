import { Chess } from 'chess.js';
import type { PieceColor } from './types';

export interface EngineLine {
  multipv: number;
  depth: number;
  scoreCp: number; // Always normalized to White's perspective, clamped [-1500, 1500]
  scoreCpMover: number; // From side-to-move perspective
  mate: number | null; // White's perspective: +N White mates, -N Black mates
  mateMover: number | null; // Side-to-move perspective
  pv: string[];
  bestMoveUci: string;
}

export interface EngineAnalysis {
  fen: string;
  depth: number;
  bestMoveUci: string;
  bestMoveSan: string;
  scoreCp: number; // White's perspective
  scoreCpMover: number; // Side-to-move perspective
  mate: number | null; // White's perspective
  mateMover: number | null; // Side-to-move perspective
  lines: EngineLine[];
  engine: 'stockfish18' | 'fallback';
}

export interface BlunderCheckResult {
  isBlunder: boolean;
  severity: 'ok' | 'inaccuracy' | 'mistake' | 'blunder' | 'mate';
  cpLoss: number;
  reason: string;
  bestMoveUci: string;
  bestMoveSan: string;
  playedSan: string;
  opponentReplySan?: string;
}

const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 0,
};

function clampCp(cp: number): number {
  return Math.max(-1500, Math.min(1500, Math.round(cp)));
}

function uciToSan(fen: string, uci: string): string {
  if (!uci || uci.length < 4) return uci;
  try {
    const chess = new Chess(fen);
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const promotion = uci.length >= 5 ? (uci[4] as 'q' | 'r' | 'b' | 'n') : undefined;
    const m = chess.move({ from, to, promotion });
    return m ? m.san : uci;
  } catch {
    return uci;
  }
}

function evalMaterialFallback(chess: Chess): number {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? -1500 : 1500;
  }
  if (chess.isDraw()) return 0;
  let score = 0;
  const board = chess.board();
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = board[r][c];
      if (!p) continue;
      let val = PIECE_VALUES[p.type] ?? 0;
      // Mild center & advancement bonus
      const centerDist = Math.abs(3.5 - c) + Math.abs(3.5 - r);
      if (p.type === 'n' || p.type === 'b' || p.type === 'p') {
        val += Math.round((4 - centerDist) * 4);
      }
      if (p.type === 'p') {
        val += p.color === 'w' ? (6 - r) * 6 : (r - 1) * 6;
      }
      score += p.color === 'w' ? val : -val;
    }
  }
  return clampCp(score);
}

function alphabeta(
  chess: Chess,
  depth: number,
  alpha: number,
  beta: number,
  maximizing: boolean
): number {
  if (depth === 0 || chess.isGameOver()) {
    return evalMaterialFallback(chess);
  }
  const moves = chess.moves({ verbose: true });
  // Order captures first for speed
  moves.sort((a, b) => {
    const ca = a.captured ? PIECE_VALUES[a.captured] ?? 0 : 0;
    const cb = b.captured ? PIECE_VALUES[b.captured] ?? 0 : 0;
    return cb - ca;
  });

  if (maximizing) {
    let best = -2000;
    for (const m of moves) {
      chess.move(m);
      const val = alphabeta(chess, depth - 1, alpha, beta, false);
      chess.undo();
      if (val > best) best = val;
      if (best > alpha) alpha = best;
      if (beta <= alpha) break;
    }
    return best;
  } else {
    let best = 2000;
    for (const m of moves) {
      chess.move(m);
      const val = alphabeta(chess, depth - 1, alpha, beta, true);
      chess.undo();
      if (val < best) best = val;
      if (best < beta) beta = best;
      if (beta <= alpha) break;
    }
    return best;
  }
}

function fallbackAnalyze(fen: string, multiPv = 1): EngineAnalysis {
  const chess = new Chess(fen);
  const turn: PieceColor = chess.turn();
  const maximizing = turn === 'w';
  const moves = chess.moves({ verbose: true });
  if (moves.length === 0) {
    const cp = evalMaterialFallback(chess);
    return {
      fen,
      depth: 0,
      bestMoveUci: '',
      bestMoveSan: '',
      scoreCp: cp,
      scoreCpMover: turn === 'w' ? cp : -cp,
      mate: chess.isCheckmate() ? (turn === 'w' ? -1 : 1) : null,
      mateMover: chess.isCheckmate() ? -1 : null,
      lines: [],
      engine: 'fallback',
    };
  }

  const scored: Array<{ uci: string; san: string; cpWhite: number }> = [];
  for (const m of moves) {
    chess.move(m);
    const cpWhite = alphabeta(chess, 1, -2000, 2000, chess.turn() === 'w');
    chess.undo();
    scored.push({
      uci: `${m.from}${m.to}${m.promotion ?? ''}`,
      san: m.san,
      cpWhite,
    });
  }

  scored.sort((a, b) => (maximizing ? b.cpWhite - a.cpWhite : a.cpWhite - b.cpWhite));
  const lines: EngineLine[] = scored.slice(0, Math.max(1, multiPv)).map((s, i) => ({
    multipv: i + 1,
    depth: 2,
    scoreCp: s.cpWhite,
    scoreCpMover: turn === 'w' ? s.cpWhite : -s.cpWhite,
    mate: null,
    mateMover: null,
    pv: [s.uci],
    bestMoveUci: s.uci,
  }));
  const top = scored[0];
  return {
    fen,
    depth: 2,
    bestMoveUci: top.uci,
    bestMoveSan: top.san,
    scoreCp: top.cpWhite,
    scoreCpMover: turn === 'w' ? top.cpWhite : -top.cpWhite,
    mate: null,
    mateMover: null,
    lines,
    engine: 'fallback',
  };
}

class StockfishService {
  private worker: Worker | null = null;
  private ready = false;
  private initPromise: Promise<boolean> | null = null;
  private queue: Promise<void> = Promise.resolve();
  private activeHandler: ((line: string) => void) | null = null;
  private failed = false;

  isReady(): boolean {
    return this.ready && Boolean(this.worker);
  }

  async init(): Promise<boolean> {
    if (this.ready && this.worker) return true;
    if (this.failed) return false;
    if (this.initPromise) return this.initPromise;

    this.initPromise = new Promise<boolean>((resolve) => {
      if (typeof window === 'undefined' || typeof Worker === 'undefined') {
        this.failed = true;
        resolve(false);
        return;
      }

      const timeout = window.setTimeout(() => {
        if (!this.ready) {
          this.failed = true;
          this.terminate();
          resolve(false);
        }
      }, 18000);

      try {
        const base =
          (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL || '/';
        const baseAbs = new URL(base, window.location.href).href;
        const jsUrl = `${baseAbs}stockfish/stockfish-18-lite-single.js`;
        const wasmUrl = `${baseAbs}stockfish/stockfish-18-lite-single.wasm`;
        const workerUrl = `${jsUrl}#${encodeURIComponent(wasmUrl)},worker`;

        const w = new Worker(workerUrl);
        this.worker = w;

        let uciOkSeen = false;

        w.onmessage = (event: MessageEvent) => {
          const line = typeof event.data === 'string' ? event.data.trim() : '';
          if (!line) return;

          if (!this.ready) {
            if (line === 'uciok' && !uciOkSeen) {
              uciOkSeen = true;
              w.postMessage('setoption name Threads value 1');
              w.postMessage('setoption name Hash value 16');
              w.postMessage('isready');
              return;
            }
            if (line === 'readyok') {
              this.ready = true;
              window.clearTimeout(timeout);
              resolve(true);
              return;
            }
          }

          if (this.activeHandler) {
            this.activeHandler(line);
          }
        };

        w.onerror = () => {
          window.clearTimeout(timeout);
          this.failed = true;
          this.ready = false;
          this.terminate();
          resolve(false);
        };

        w.postMessage('uci');
      } catch {
        window.clearTimeout(timeout);
        this.failed = true;
        resolve(false);
      }
    });

    return this.initPromise;
  }

  private enqueue<T>(fn: () => Promise<T>): Promise<T> {
    const run = this.queue.then(fn, fn);
    this.queue = run.then(
      () => undefined,
      () => undefined
    );
    return run;
  }

  private runSearch(
    fen: string,
    opts: {
      depth?: number;
      movetimeMs?: number;
      multiPv?: number;
      skillLevel?: number;
      limitElo?: number;
    }
  ): Promise<{ bestMove: string; lines: EngineLine[]; maxDepth: number }> {
    return new Promise((resolve) => {
      const w = this.worker;
      if (!w || !this.ready) {
        resolve({ bestMove: '', lines: [], maxDepth: 0 });
        return;
      }

      const turn: PieceColor = fen.split(' ')[1] === 'b' ? 'b' : 'w';
      const multiPv = Math.max(1, opts.multiPv ?? 1);
      const pvMap = new Map<number, EngineLine>();
      let maxDepth = 0;
      let done = false;

      const finish = (bestMove: string) => {
        if (done) return;
        done = true;
        window.clearTimeout(guard);
        this.activeHandler = null;
        const lines = Array.from(pvMap.values()).sort((a, b) => a.multipv - b.multipv);
        resolve({ bestMove, lines, maxDepth });
      };

      const guardMs = Math.max(6000, (opts.movetimeMs ?? 2500) + 6000);
      const guard = window.setTimeout(() => {
        try {
          w.postMessage('stop');
        } catch {
          // Ignore
        }
        window.setTimeout(() => finish(pvMap.get(1)?.bestMoveUci ?? ''), 300);
      }, guardMs);

      this.activeHandler = (line: string) => {
        if (line.startsWith('info ') && line.includes(' pv ')) {
          const depthMatch = line.match(/\bdepth (\d+)/);
          const pvIdxMatch = line.match(/\bmultipv (\d+)/);
          const scoreMatch = line.match(/\bscore (cp|mate) (-?\d+)/);
          const pvMatch = line.match(/\bpv (.+)$/);
          if (!pvMatch) return;

          const depth = depthMatch ? Number(depthMatch[1]) : 0;
          const multipv = pvIdxMatch ? Number(pvIdxMatch[1]) : 1;
          const pv = pvMatch[1].trim().split(/\s+/);
          if (depth > maxDepth) maxDepth = depth;

          let scoreCpMover = 0;
          let mateMover: number | null = null;
          if (scoreMatch) {
            const val = Number(scoreMatch[2]);
            if (scoreMatch[1] === 'cp') {
              scoreCpMover = clampCp(val);
            } else {
              mateMover = val;
              scoreCpMover = val > 0 ? 1500 : -1500;
            }
          }

          const scoreCp = turn === 'w' ? scoreCpMover : -scoreCpMover;
          const mate =
            mateMover === null ? null : turn === 'w' ? mateMover : -mateMover;

          pvMap.set(multipv, {
            multipv,
            depth,
            scoreCp: clampCp(scoreCp),
            scoreCpMover,
            mate,
            mateMover,
            pv,
            bestMoveUci: pv[0] ?? '',
          });
        } else if (line.startsWith('bestmove ')) {
          const parts = line.split(/\s+/);
          const bestMove = parts[1] && parts[1] !== '(none)' ? parts[1] : '';
          finish(bestMove);
        }
      };

      w.postMessage('stop');
      w.postMessage(`setoption name MultiPV value ${multiPv}`);
      if (typeof opts.limitElo === 'number') {
        w.postMessage('setoption name UCI_LimitStrength value true');
        w.postMessage(`setoption name UCI_Elo value ${Math.max(1320, Math.min(3190, Math.round(opts.limitElo)))}`);
      } else {
        w.postMessage('setoption name UCI_LimitStrength value false');
        if (typeof opts.skillLevel === 'number') {
          w.postMessage(`setoption name Skill Level value ${Math.max(0, Math.min(20, Math.round(opts.skillLevel)))}`);
        } else {
          w.postMessage('setoption name Skill Level value 20');
        }
      }

      w.postMessage(`position fen ${fen}`);
      if (opts.movetimeMs) {
        w.postMessage(`go movetime ${Math.max(80, Math.round(opts.movetimeMs))}`);
      } else {
        w.postMessage(`go depth ${Math.max(1, Math.min(18, Math.round(opts.depth ?? 12)))}`);
      }
    });
  }

  async analyzePosition(
    fen: string,
    depth = 12,
    multiPv = 1
  ): Promise<EngineAnalysis> {
    return this.enqueue(async () => {
      const ok = await this.init();
      if (!ok) {
        return fallbackAnalyze(fen, multiPv);
      }
      const { bestMove, lines, maxDepth } = await this.runSearch(fen, { depth, multiPv });
      const top = lines[0];
      const finalBest = bestMove || top?.bestMoveUci || '';
      if (!finalBest) {
        return fallbackAnalyze(fen, multiPv);
      }
      const turn: PieceColor = fen.split(' ')[1] === 'b' ? 'b' : 'w';
      const scoreCp = top?.scoreCp ?? 0;
      const mate = top?.mate ?? null;
      return {
        fen,
        depth: maxDepth || depth,
        bestMoveUci: finalBest,
        bestMoveSan: uciToSan(fen, finalBest),
        scoreCp,
        scoreCpMover: turn === 'w' ? scoreCp : -scoreCp,
        mate,
        mateMover: mate === null ? null : turn === 'w' ? mate : -mate,
        lines,
        engine: 'stockfish18',
      };
    });
  }

  async pickBotMove(fen: string, targetElo = 1100): Promise<string> {
    const chess = new Chess(fen);
    const legal = chess.moves({ verbose: true });
    if (legal.length === 0) return '';
    if (legal.length === 1) return `${legal[0].from}${legal[0].to}${legal[0].promotion ?? ''}`;

    return this.enqueue(async () => {
      const ok = await this.init();
      if (!ok) {
        const res = fallbackAnalyze(fen, Math.min(4, legal.length));
        const pickIdx = targetElo < 1050 ? Math.floor(Math.random() * Math.min(3, res.lines.length)) : 0;
        return res.lines[pickIdx]?.bestMoveUci || `${legal[0].from}${legal[0].to}${legal[0].promotion ?? ''}`;
      }

      if (targetElo >= 1320) {
        const { bestMove } = await this.runSearch(fen, {
          movetimeMs: targetElo >= 1650 ? 650 : 420,
          multiPv: 1,
          limitElo: targetElo,
        });
        return bestMove || `${legal[0].from}${legal[0].to}${legal[0].promotion ?? ''}`;
      }

      // Calibrated human-like play for 900–1300 Elo using Skill Level + MultiPV selection
      const skill = targetElo <= 950 ? 1 : targetElo <= 1150 ? 4 : 7;
      const multiPv = targetElo <= 950 ? 4 : 3;
      const { lines, bestMove } = await this.runSearch(fen, {
        depth: targetElo <= 950 ? 5 : 7,
        multiPv,
        skillLevel: skill,
      });

      if (lines.length >= 2) {
        const topCp = lines[0].scoreCpMover;
        const r = Math.random();
        const maxDrop = targetElo <= 950 ? 220 : targetElo <= 1150 ? 130 : 75;
        const reasonable = lines.filter((l) => topCp - l.scoreCpMover <= maxDrop);
        if (targetElo <= 950 && r < 0.48 && reasonable.length >= 2) {
          return reasonable[Math.min(reasonable.length - 1, 1 + Math.floor(Math.random() * 2))].bestMoveUci;
        }
        if (targetElo <= 1150 && r < 0.32 && reasonable.length >= 2) {
          return reasonable[1].bestMoveUci;
        }
      }
      return bestMove || lines[0]?.bestMoveUci || `${legal[0].from}${legal[0].to}${legal[0].promotion ?? ''}`;
    });
  }

  /**
   * Fast (~0.35s) Anti-Blunder CCT Guardrail check before committing a move.
   * Catches hanging pieces, mate-in-1/2 oversights, and massive tactical drops.
   */
  async checkBlunder(fenBefore: string, moveUci: string): Promise<BlunderCheckResult> {
    const chess = new Chess(fenBefore);
    const moverColor: PieceColor = chess.turn();
    const from = moveUci.slice(0, 2);
    const to = moveUci.slice(2, 4);
    const promotion = moveUci.length >= 5 ? (moveUci[4] as 'q' | 'r' | 'b' | 'n') : undefined;
    const played = chess.move({ from, to, promotion });
    if (!played) {
      return {
        isBlunder: false,
        severity: 'ok',
        cpLoss: 0,
        reason: '',
        bestMoveUci: moveUci,
        bestMoveSan: moveUci,
        playedSan: moveUci,
      };
    }
    const fenAfter = chess.fen();

    // Instant checkmate delivery is obviously great
    if (chess.isCheckmate()) {
      return {
        isBlunder: false,
        severity: 'ok',
        cpLoss: 0,
        reason: '',
        bestMoveUci: moveUci,
        bestMoveSan: played.san,
        playedSan: played.san,
      };
    }

    return this.enqueue(async () => {
      const ok = await this.init();
      if (!ok) {
        const before = fallbackAnalyze(fenBefore, 1);
        const after = fallbackAnalyze(fenAfter, 1);
        const beforeMover = moverColor === 'w' ? before.scoreCp : -before.scoreCp;
        const afterMover = moverColor === 'w' ? after.scoreCp : -after.scoreCp;
        const cpLoss = Math.max(0, beforeMover - afterMover);
        const isBlunder = cpLoss >= 250;
        return {
          isBlunder,
          severity: isBlunder ? 'blunder' : cpLoss >= 120 ? 'mistake' : 'ok',
          cpLoss,
          reason: isBlunder
            ? `Drops material (${(cpLoss / 100).toFixed(1)}). Check undefended pieces & replies!`
            : '',
          bestMoveUci: before.bestMoveUci,
          bestMoveSan: before.bestMoveSan,
          playedSan: played.san,
          opponentReplySan: after.bestMoveSan,
        };
      }

      // Fast ~170ms each side (~340ms total)
      const beforeRes = await this.runSearch(fenBefore, { movetimeMs: 160, multiPv: 1 });
      const afterRes = await this.runSearch(fenAfter, { movetimeMs: 180, multiPv: 1 });

      const bTop = beforeRes.lines[0];
      const aTop = afterRes.lines[0];

      const beforeMover = bTop ? (moverColor === 'w' ? bTop.scoreCp : -bTop.scoreCp) : 0;
      const afterMover = aTop ? (moverColor === 'w' ? aTop.scoreCp : -aTop.scoreCp) : 0;
      const cpLoss = Math.max(0, beforeMover - afterMover);

      // Detect allowing forced mate
      const oppMate = aTop?.mateMover;
      const allowsMate = typeof oppMate === 'number' && oppMate > 0 && oppMate <= 3;
      const hadMate = typeof bTop?.mateMover === 'number' && bTop.mateMover > 0 && bTop.mateMover <= 3;
      const bestMoveUci = beforeRes.bestMove || bTop?.bestMoveUci || moveUci;
      const bestMoveSan = uciToSan(fenBefore, bestMoveUci);
      const replyUci = afterRes.bestMove || aTop?.bestMoveUci || '';
      const opponentReplySan = replyUci ? uciToSan(fenAfter, replyUci) : undefined;

      if (allowsMate && !hadMate) {
        return {
          isBlunder: true,
          severity: 'mate',
          cpLoss: Math.max(cpLoss, 1000),
          reason: `Safety alert! ${played.san} allows forced mate in ${oppMate}${opponentReplySan ? ` (${opponentReplySan})` : ''}.`,
          bestMoveUci,
          bestMoveSan,
          playedSan: played.san,
          opponentReplySan,
        };
      }

      if (cpLoss >= 220) {
        return {
          isBlunder: true,
          severity: 'blunder',
          cpLoss,
          reason: `${played.san} drops ~${(cpLoss / 100).toFixed(1)} pawns${opponentReplySan ? ` to ${opponentReplySan}` : ''}. Better looks like ${bestMoveSan}.`,
          bestMoveUci,
          bestMoveSan,
          playedSan: played.san,
          opponentReplySan,
        };
      }

      return {
        isBlunder: false,
        severity: cpLoss >= 120 ? 'mistake' : cpLoss >= 60 ? 'inaccuracy' : 'ok',
        cpLoss,
        reason: '',
        bestMoveUci,
        bestMoveSan,
        playedSan: played.san,
        opponentReplySan,
      };
    });
  }

  terminate(): void {
    if (this.worker) {
      try {
        this.worker.postMessage('quit');
        this.worker.terminate();
      } catch {
        // Ignore
      }
    }
    this.worker = null;
    this.ready = false;
    this.initPromise = null;
    this.activeHandler = null;
  }
}

export const stockfishEngine = new StockfishService();
export default stockfishEngine;
