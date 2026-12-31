import { Chess } from 'chess.js';
import type { PieceColor } from './types';
import { pickBookMove } from './openingBook';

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
  bestMoveTip: string;
  playedSan: string;
  opponentReplySan?: string;
}

export interface CoachHintResult {
  bestMoveUci: string;
  bestMoveSan: string;
  tip: string;
  scoreCp: number;
  mate: number | null;
  engine: 'stockfish18' | 'fallback';
}

export type EngineStatus = 'idle' | 'loading' | 'stockfish18' | 'fallback';

const PIECE_VALUES: Record<string, number> = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 0,
};

const PIECE_NAMES: Record<string, string> = {
  p: 'pawn',
  n: 'knight',
  b: 'bishop',
  r: 'rook',
  q: 'queen',
  k: 'king',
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

/**
 * Generates a short, human-friendly coaching explanation for any suggested move.
 */
export function describeMoveCoachTip(fen: string, uci: string): string {
  if (!uci || uci.length < 4) return 'Look for your most active, safe piece move.';
  try {
    const chess = new Chess(fen);
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const promotion = uci.length >= 5 ? (uci[4] as 'q' | 'r' | 'b' | 'n') : undefined;
    const movingPiece = chess.get(from as Parameters<Chess['get']>[0]);
    const targetPiece = chess.get(to as Parameters<Chess['get']>[0]);
    const m = chess.move({ from, to, promotion });
    if (!m) return 'Look for a safer developing move.';

    if (chess.isCheckmate()) return `Delivers checkmate immediately with ${m.san}!`;
    if (m.flags.includes('k')) return 'Castles kingside to tuck your king safely away and activate the rook.';
    if (m.flags.includes('q')) return 'Castles queenside to safeguard your king and bring the rook to the d-file.';
    if (m.promotion) return `Promotes your pawn to a ${PIECE_NAMES[m.promotion] || 'queen'}!`;
    if (m.san.includes('+')) {
      return m.captured
        ? `Captures the ${PIECE_NAMES[m.captured] || 'piece'} with check — strong forcing move!`
        : `Gives check with your ${PIECE_NAMES[m.piece] || 'piece'} to keep the initiative.`;
    }
    if (m.captured && targetPiece) {
      const gained = (PIECE_VALUES[m.captured] ?? 0) - (PIECE_VALUES[m.piece] ?? 0);
      if (gained >= 150) {
        return `Wins material — grabs the ${PIECE_NAMES[m.captured] || 'piece'} on ${to}!`;
      }
      return `Captures on ${to} to simplify safely and control the position.`;
    }
    const startRank = m.color === 'w' ? '1' : '8';
    const centerSquares = new Set(['d4', 'e4', 'd5', 'e5', 'c4', 'f4', 'c5', 'f5']);
    if ((m.piece === 'n' || m.piece === 'b') && from[1] === startRank) {
      return `Develops your ${PIECE_NAMES[m.piece]} toward the center and speeds up castling.`;
    }
    if (m.piece === 'p' && centerSquares.has(to)) {
      return `Claims central space with your pawn and opens lines for your pieces.`;
    }
    if (m.piece === 'r' && (to[0] === 'd' || to[0] === 'e' || to[0] === 'c')) {
      return `Brings your rook onto an active central file.`;
    }
    if (movingPiece && (movingPiece.type === 'q' || movingPiece.type === 'r' || movingPiece.type === 'b' || movingPiece.type === 'n')) {
      return `Repositions your ${PIECE_NAMES[movingPiece.type]} to a safer, more active square (${to}).`;
    }
    return `Solid practical move (${m.san}) improving your position safely.`;
  } catch {
    return 'Improves safety and activity.';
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

/**
 * Selects a human-like move from Stockfish MultiPV lines using softmax temperature
 * calibrated to real Chess.com Rapid Elo ratings (no weird engine self-destructs).
 */
function pickHumanMoveFromLines(lines: EngineLine[], targetElo: number): string {
  if (lines.length === 0) return '';
  if (lines.length === 1) return lines[0].bestMoveUci;

  // Always take obvious mate-in-1 / forced mates cleanly at >=1100
  if (lines[0].mateMover !== null && lines[0].mateMover > 0 && lines[0].mateMover <= 2 && targetElo >= 1000) {
    return lines[0].bestMoveUci;
  }

  const topCp = lines[0].scoreCpMover;
  // Calibrated temperature (higher = more human inaccuracies/variety) & max tolerable drop
  const cfg =
    targetElo <= 950
      ? { temp: 145, maxDrop: 260, blunderChance: 0.14 }
      : targetElo <= 1150
        ? { temp: 95, maxDrop: 170, blunderChance: 0.08 }
        : targetElo <= 1350
          ? { temp: 58, maxDrop: 110, blunderChance: 0.04 }
          : targetElo <= 1550
            ? { temp: 34, maxDrop: 65, blunderChance: 0.0 }
            : { temp: 18, maxDrop: 35, blunderChance: 0.0 };

  const candidates = lines.filter((l) => topCp - l.scoreCpMover <= cfg.maxDrop && l.bestMoveUci);
  if (candidates.length === 0) return lines[0].bestMoveUci;

  // Small realistic chance of a natural human slip at <=1300
  if (cfg.blunderChance > 0 && lines.length >= 3 && Math.random() < cfg.blunderChance) {
    const slipped = lines[lines.length - 1];
    if (slipped.mateMover === null && topCp - slipped.scoreCpMover <= 380) {
      return slipped.bestMoveUci;
    }
  }

  const weights = candidates.map((l) => {
    const diff = Math.max(0, topCp - l.scoreCpMover);
    return Math.exp(-diff / cfg.temp);
  });
  const total = weights.reduce((a, b) => a + b, 0);
  let r = Math.random() * total;
  for (let i = 0; i < candidates.length; i++) {
    r -= weights[i];
    if (r <= 0) return candidates[i].bestMoveUci;
  }
  return candidates[0].bestMoveUci;
}

class StockfishService {
  private worker: Worker | null = null;
  private ready = false;
  private initPromise: Promise<boolean> | null = null;
  private queue: Promise<void> = Promise.resolve();
  private activeHandler: ((line: string) => void) | null = null;
  private failed = false;
  private status: EngineStatus = 'idle';

  isReady(): boolean {
    return this.ready && Boolean(this.worker);
  }

  getStatus(): EngineStatus {
    return this.status;
  }

  async init(): Promise<boolean> {
    if (this.ready && this.worker) return true;
    if (this.failed) return false;
    if (this.initPromise) return this.initPromise;

    this.status = 'loading';
    this.initPromise = new Promise<boolean>((resolve) => {
      if (typeof window === 'undefined' || typeof Worker === 'undefined') {
        this.failed = true;
        this.status = 'fallback';
        resolve(false);
        return;
      }

      const timeout = window.setTimeout(() => {
        if (!this.ready) {
          this.failed = true;
          this.status = 'fallback';
          this.terminate();
          resolve(false);
        }
      }, 22000);

      try {
        const base =
          (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL || '/';
        const baseAbs = new URL(base, window.location.href).href;
        const jsUrl = `${baseAbs}stockfish/stockfish-18-lite-single.js`;
        const wasmUrl = `${baseAbs}stockfish/stockfish-18-lite-single.wasm`;
        // CRITICAL: DO NOT append ",worker" — Stockfish 18 treats ",worker" as an internal pthread child and skips initializing onmessage!
        const workerUrl = `${jsUrl}#${encodeURIComponent(wasmUrl)}`;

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
              w.postMessage('setoption name Hash value 32');
              w.postMessage('isready');
              return;
            }
            if (line === 'readyok') {
              this.ready = true;
              this.status = 'stockfish18';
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
          this.status = 'fallback';
          this.terminate();
          resolve(false);
        };

        w.postMessage('uci');
      } catch {
        window.clearTimeout(timeout);
        this.failed = true;
        this.status = 'fallback';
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

  private syncReady(): Promise<void> {
    return new Promise((resolve) => {
      const w = this.worker;
      if (!w || !this.ready) return resolve();
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        window.clearTimeout(t);
        if (this.activeHandler === handler) this.activeHandler = null;
        resolve();
      };
      const t = window.setTimeout(finish, 2000);
      const handler = (line: string) => {
        if (line === 'readyok') finish();
      };
      this.activeHandler = handler;
      w.postMessage('isready');
    });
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
    return new Promise(async (resolve) => {
      const w = this.worker;
      if (!w || !this.ready) {
        resolve({ bestMove: '', lines: [], maxDepth: 0 });
        return;
      }

      const turn: PieceColor = fen.split(' ')[1] === 'b' ? 'b' : 'w';
      const multiPv = Math.max(1, opts.multiPv ?? 1);

      // Apply options cleanly and wait for readyok so Stockfish never races option updates
      w.postMessage('stop');
      w.postMessage(`setoption name MultiPV value ${multiPv}`);
      w.postMessage('setoption name UCI_LimitStrength value false');
      w.postMessage(
        `setoption name Skill Level value ${
          typeof opts.skillLevel === 'number' ? Math.max(0, Math.min(20, Math.round(opts.skillLevel))) : 20
        }`
      );
      if (typeof opts.limitElo === 'number') {
        w.postMessage('setoption name UCI_LimitStrength value true');
        w.postMessage(`setoption name UCI_Elo value ${Math.max(1320, Math.min(3190, Math.round(opts.limitElo)))}`);
      }
      await this.syncReady();

      const pvMap = new Map<number, EngineLine>();
      let maxDepth = 0;
      let done = false;

      const finish = (bestMove: string) => {
        if (done) return;
        done = true;
        window.clearTimeout(guard);
        if (this.activeHandler === handler) this.activeHandler = null;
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

      const handler = (line: string) => {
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

      this.activeHandler = handler;
      w.postMessage(`position fen ${fen}`);
      if (opts.movetimeMs) {
        w.postMessage(`go movetime ${Math.max(100, Math.round(opts.movetimeMs))}`);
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

  /**
   * Returns a human-like move calibrated strictly to targetElo:
   * 1. Real Chess.com opening book for the first ~10 plies
   * 2. Stockfish 18 MultiPV=4 + Elo-calibrated softmax human selector
   */
  async pickBotMove(fen: string, targetElo = 1100, plyCount = 12): Promise<string> {
    const chess = new Chess(fen);
    const legal = chess.moves({ verbose: true });
    if (legal.length === 0) return '';
    if (legal.length === 1) return `${legal[0].from}${legal[0].to}${legal[0].promotion ?? ''}`;

    // Human opening book for realistic early game play!
    if (plyCount < 10) {
      const book = pickBookMove(fen, plyCount);
      if (book && Math.random() < (targetElo <= 950 ? 0.72 : 0.88)) {
        return book.uci;
      }
    }

    return this.enqueue(async () => {
      const ok = await this.init();
      if (!ok) {
        const res = fallbackAnalyze(fen, Math.min(4, legal.length));
        return (
          pickHumanMoveFromLines(res.lines, targetElo) ||
          res.lines[0]?.bestMoveUci ||
          `${legal[0].from}${legal[0].to}${legal[0].promotion ?? ''}`
        );
      }

      // Use real Stockfish 18 MultiPV=4 at full Skill Level, then apply human-like softmax
      // so low Elo plays natural human inaccuracies instead of bizarre random Skill 1 moves!
      const multiPv = Math.min(targetElo >= 1650 ? 2 : 4, legal.length);
      const movetimeMs =
        targetElo >= 1650 ? 550 : targetElo >= 1450 ? 420 : targetElo >= 1250 ? 340 : 280;

      const { lines, bestMove } = await this.runSearch(fen, {
        movetimeMs,
        multiPv,
        skillLevel: 20,
      });

      if (lines.length >= 2) {
        const chosen = pickHumanMoveFromLines(lines, targetElo);
        if (chosen) return chosen;
      }
      return bestMove || lines[0]?.bestMoveUci || `${legal[0].from}${legal[0].to}${legal[0].promotion ?? ''}`;
    });
  }

  async getCoachHint(fen: string): Promise<CoachHintResult> {
    const res = await this.analyzePosition(fen, 12, 1);
    const tip = describeMoveCoachTip(fen, res.bestMoveUci);
    return {
      bestMoveUci: res.bestMoveUci,
      bestMoveSan: res.bestMoveSan,
      tip,
      scoreCp: res.scoreCp,
      mate: res.mate,
      engine: res.engine,
    };
  }

  /**
   * Anti-Blunder CCT Guardrail check using real Stockfish 18 NNUE before committing a move.
   * Catches hanging pieces, mate-in-1/2/3 oversights, and massive tactical drops.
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
        bestMoveTip: '',
        playedSan: moveUci,
      };
    }
    const fenAfter = chess.fen();

    if (chess.isCheckmate()) {
      return {
        isBlunder: false,
        severity: 'ok',
        cpLoss: 0,
        reason: '',
        bestMoveUci: moveUci,
        bestMoveSan: played.san,
        bestMoveTip: 'Delivers checkmate!',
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
        const isBlunder = cpLoss >= 220;
        return {
          isBlunder,
          severity: isBlunder ? 'blunder' : cpLoss >= 120 ? 'mistake' : 'ok',
          cpLoss,
          reason: isBlunder
            ? `Drops material (~${(cpLoss / 100).toFixed(1)}). Check undefended pieces & replies!`
            : '',
          bestMoveUci: before.bestMoveUci,
          bestMoveSan: before.bestMoveSan,
          bestMoveTip: describeMoveCoachTip(fenBefore, before.bestMoveUci),
          playedSan: played.san,
          opponentReplySan: after.bestMoveSan,
        };
      }

      // Real Stockfish 18 NNUE: ~260ms each side reaches strong tactical depth cleanly
      const beforeRes = await this.runSearch(fenBefore, { movetimeMs: 260, multiPv: 1, skillLevel: 20 });
      const afterRes = await this.runSearch(fenAfter, { movetimeMs: 280, multiPv: 1, skillLevel: 20 });

      const bTop = beforeRes.lines[0];
      const aTop = afterRes.lines[0];

      const beforeMover = bTop ? (moverColor === 'w' ? bTop.scoreCp : -bTop.scoreCp) : 0;
      const afterMover = aTop ? (moverColor === 'w' ? aTop.scoreCp : -aTop.scoreCp) : 0;
      const cpLoss = Math.max(0, beforeMover - afterMover);

      const oppMate = aTop?.mateMover;
      const allowsMate = typeof oppMate === 'number' && oppMate > 0 && oppMate <= 3;
      const hadMate = typeof bTop?.mateMover === 'number' && bTop.mateMover > 0 && bTop.mateMover <= 3;
      const bestMoveUci = beforeRes.bestMove || bTop?.bestMoveUci || moveUci;
      const bestMoveSan = uciToSan(fenBefore, bestMoveUci);
      const bestMoveTip = describeMoveCoachTip(fenBefore, bestMoveUci);
      const replyUci = afterRes.bestMove || aTop?.bestMoveUci || '';
      const opponentReplySan = replyUci ? uciToSan(fenAfter, replyUci) : undefined;

      // Describe specifically what opponent's punishment captures if it's a capture
      let punishDetail = opponentReplySan ? ` to ${opponentReplySan}` : '';
      if (replyUci && replyUci.length >= 4) {
        try {
          const replyChess = new Chess(fenAfter);
          const rm = replyChess.move({
            from: replyUci.slice(0, 2),
            to: replyUci.slice(2, 4),
            promotion: replyUci[4] as 'q' | 'r' | 'b' | 'n' | undefined,
          });
          if (rm?.captured) {
            punishDetail = ` — opponent can win your ${PIECE_NAMES[rm.captured] || 'piece'} with ${rm.san}`;
          }
        } catch {
          // keep default
        }
      }

      if (allowsMate && !hadMate) {
        return {
          isBlunder: true,
          severity: 'mate',
          cpLoss: Math.max(cpLoss, 1000),
          reason: `Safety alert! Allows forced mate in ${oppMate}${opponentReplySan ? ` (${opponentReplySan})` : ''}.`,
          bestMoveUci,
          bestMoveSan,
          bestMoveTip,
          playedSan: played.san,
          opponentReplySan,
        };
      }

      if (cpLoss >= 200) {
        return {
          isBlunder: true,
          severity: 'blunder',
          cpLoss,
          reason: `Drops ~${(cpLoss / 100).toFixed(1)} pawns${punishDetail}.`,
          bestMoveUci,
          bestMoveSan,
          bestMoveTip,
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
        bestMoveTip,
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
    this.status = 'idle';
    this.initPromise = null;
    this.activeHandler = null;
  }
}

export const stockfishEngine = new StockfishService();
export default stockfishEngine;
