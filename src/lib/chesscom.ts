import { Chess } from 'chess.js';
import { stockfishEngine } from './stockfish';
import type { AnalyzedGame, MoveAnalysis, MoveLabel, PieceColor } from './types';

export interface ChessComStatsResult {
  username: string;
  rapidRating: number | null;
  rapidBest: number | null;
  rapidRd: number | null;
  rapidRecord: { win: number; loss: number; draw: number };
  blitzRating: number | null;
  blitzBest: number | null;
  blitzRecord: { win: number; loss: number; draw: number };
  tacticsHighest: number | null;
  tacticsLowest: number | null;
  puzzleRushBest: number | null;
}

export interface ChessComGameSummary {
  id: string;
  url: string;
  timeClass: 'blitz' | 'rapid';
  timeControl: string;
  date: string;
  endTime: number;
  whiteName: string;
  whiteRating: number;
  blackName: string;
  blackRating: number;
  playerColor: PieceColor;
  result: 'win' | 'loss' | 'draw';
  resultReason: string;
  openingName: string;
  eco?: string;
  pgn: string;
  source: 'chesscom_blitz' | 'chesscom_rapid';
}

export interface PgnMetadataAndClocks {
  headers: Record<string, string>;
  openingName: string;
  eco?: string;
  whiteName: string;
  blackName: string;
  whiteRating: number;
  blackRating: number;
  timeControl: string;
  date: string;
  resultHeader: string;
  clocksSec: Array<number | null>; // 0-indexed by ply
  movesSan: string[];
}

function parseClockTokenToSec(token: string): number | null {
  const m = token.trim().match(/^(\d+):(\d{2}):(\d{2}(?:\.\d+)?)$/);
  if (m) {
    return Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
  }
  const m2 = token.trim().match(/^(\d+):(\d{2}(?:\.\d+)?)$/);
  if (m2) {
    return Number(m2[1]) * 60 + Number(m2[2]);
  }
  return null;
}

function cleanOpeningFromUrl(urlStr?: string): string {
  if (!urlStr) return '';
  try {
    const seg = urlStr.split('/openings/')[1];
    if (!seg) return '';
    return decodeURIComponent(seg)
      .split('?')[0]
      .replace(/-\d+\..*$/, '')
      .replace(/-/g, ' ')
      .trim();
  } catch {
    return '';
  }
}

export function parsePgnMetadataAndClocks(pgn: string): PgnMetadataAndClocks {
  const headers: Record<string, string> = {};
  const headerRe = /^\s*\[([A-Za-z0-9_]+)\s+"([^"]*)"\]/gm;
  let hm: RegExpExecArray | null;
  while ((hm = headerRe.exec(pgn)) !== null) {
    headers[hm[1]] = hm[2];
  }

  // Strip header block
  const body = pgn.replace(/^\s*\[[^\]]*\]\s*$/gm, ' ').trim();

  // Extract clocks paired with each SAN move in order
  const clocksSec: Array<number | null> = [];
  const movesSan: string[] = [];

  // Tokenize preserving {...} comments so we tie each [%clk ...] to the preceding move
  const tokenRe = /\{[^}]*\}|\([^)]*\)|\d+\.(\.\.)?|1-0|0-1|1\/2-1\/2|\*|[^\s]+/g;
  let tm: RegExpExecArray | null;
  while ((tm = tokenRe.exec(body)) !== null) {
    const tok = tm[0];
    if (tok.startsWith('{')) {
      const clkMatch = tok.match(/\[%clk\s+([0-9:.]+)\]/);
      if (clkMatch && clocksSec.length > 0 && clocksSec[clocksSec.length - 1] === null) {
        clocksSec[clocksSec.length - 1] = parseClockTokenToSec(clkMatch[1]);
      }
      continue;
    }
    if (
      tok.startsWith('(') ||
      /^\d+\.(\.\.)?$/.test(tok) ||
      tok === '1-0' ||
      tok === '0-1' ||
      tok === '1/2-1/2' ||
      tok === '*' ||
      tok.startsWith('$')
    ) {
      continue;
    }
    movesSan.push(tok);
    clocksSec.push(null);
  }

  const openingName =
    headers.Opening ||
    cleanOpeningFromUrl(headers.ECOUrl) ||
    (headers.ECO ? `ECO ${headers.ECO}` : 'Unknown Opening');

  return {
    headers,
    openingName,
    eco: headers.ECO || undefined,
    whiteName: headers.White || 'White',
    blackName: headers.Black || 'Black',
    whiteRating: Number(headers.WhiteElo) || 0,
    blackRating: Number(headers.BlackElo) || 0,
    timeControl: headers.TimeControl || '600',
    date: (headers.UTCDate || headers.Date || '').replace(/\./g, '-'),
    resultHeader: headers.Result || '*',
    clocksSec,
    movesSan,
  };
}

function normalizeOutcome(rawResult: string): { result: 'win' | 'loss' | 'draw'; reason: string } {
  if (rawResult === 'win') return { result: 'win', reason: 'Win' };
  const drawReasons = new Set([
    'agreed',
    'repetition',
    'stalemate',
    'insufficient',
    '50move',
    'timevsinsufficient',
  ]);
  if (drawReasons.has(rawResult)) {
    return { result: 'draw', reason: rawResult };
  }
  return { result: 'loss', reason: rawResult || 'loss' };
}

export async function fetchChessComStats(username: string): Promise<ChessComStatsResult> {
  const user = username.trim().toLowerCase();
  if (!user) throw new Error('Enter a Chess.com username.');
  const res = await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(user)}/stats`);
  if (!res.ok) {
    throw new Error(
      res.status === 404 ? `Player "${user}" not found on Chess.com.` : `Chess.com API error (${res.status}).`
    );
  }
  const data = await res.json();
  const rapid = data.chess_rapid ?? {};
  const blitz = data.chess_blitz ?? {};
  return {
    username: user,
    rapidRating: rapid.last?.rating ?? null,
    rapidBest: rapid.best?.rating ?? null,
    rapidRd: rapid.last?.rd ?? null,
    rapidRecord: {
      win: rapid.record?.win ?? 0,
      loss: rapid.record?.loss ?? 0,
      draw: rapid.record?.draw ?? 0,
    },
    blitzRating: blitz.last?.rating ?? null,
    blitzBest: blitz.best?.rating ?? null,
    blitzRecord: {
      win: blitz.record?.win ?? 0,
      loss: blitz.record?.loss ?? 0,
      draw: blitz.record?.draw ?? 0,
    },
    tacticsHighest: data.tactics?.highest?.rating ?? null,
    tacticsLowest: data.tactics?.lowest?.rating ?? null,
    puzzleRushBest: data.puzzle_rush?.best?.score ?? null,
  };
}

/**
 * Fetch recent Chess.com games strictly filtered by time_class === mode ('blitz' | 'rapid').
 * NEVER includes bullet games!
 */
export async function fetchChessComGames(
  username: string,
  mode: 'blitz' | 'rapid',
  limit = 15
): Promise<ChessComGameSummary[]> {
  const user = username.trim().toLowerCase();
  if (!user) throw new Error('Enter a Chess.com username.');
  if (mode !== 'blitz' && mode !== 'rapid') {
    throw new Error('Only blitz and rapid games are allowed.');
  }

  const archRes = await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(user)}/games/archives`);
  if (!archRes.ok) {
    throw new Error(
      archRes.status === 404
        ? `Player "${user}" not found on Chess.com.`
        : `Could not load archives (${archRes.status}).`
    );
  }
  const archData = await archRes.json();
  const archives: string[] = Array.isArray(archData.archives) ? archData.archives : [];
  if (archives.length === 0) return [];

  const collected: ChessComGameSummary[] = [];

  for (let i = archives.length - 1; i >= 0 && collected.length < limit; i--) {
    const gRes = await fetch(archives[i]);
    if (!gRes.ok) continue;
    const gData = await gRes.json();
    const games: Array<Record<string, unknown>> = Array.isArray(gData.games) ? gData.games : [];

    for (let j = games.length - 1; j >= 0 && collected.length < limit; j--) {
      const g = games[j];
      // STRICT FILTER: exact mode match AND standard chess rules (NEVER bullet!)
      if (g.time_class !== mode || g.rules !== 'chess') continue;
      if (typeof g.pgn !== 'string' || !g.pgn.trim()) continue;

      const white = (g.white ?? {}) as { username?: string; rating?: number; result?: string };
      const black = (g.black ?? {}) as { username?: string; rating?: number; result?: string };
      const isWhite = (white.username ?? '').toLowerCase() === user;
      const playerObj = isWhite ? white : black;
      const { result, reason } = normalizeOutcome(playerObj.result ?? '');
      const meta = parsePgnMetadataAndClocks(g.pgn);
      const endTime = typeof g.end_time === 'number' ? g.end_time : 0;
      const dateStr = endTime
        ? new Date(endTime * 1000).toISOString().slice(0, 10)
        : meta.date || new Date().toISOString().slice(0, 10);
      const url = typeof g.url === 'string' ? g.url : `pgn-${endTime}-${collected.length}`;
      const idSeg = url.split('/').pop() || `${endTime}-${collected.length}`;

      collected.push({
        id: `cc-${mode}-${idSeg}`,
        url,
        timeClass: mode,
        timeControl: typeof g.time_control === 'string' ? g.time_control : meta.timeControl,
        date: dateStr,
        endTime,
        whiteName: white.username || meta.whiteName,
        whiteRating: Number(white.rating ?? meta.whiteRating) || 0,
        blackName: black.username || meta.blackName,
        blackRating: Number(black.rating ?? meta.blackRating) || 0,
        playerColor: isWhite ? 'w' : 'b',
        result,
        resultReason: reason,
        openingName: meta.openingName,
        eco: meta.eco,
        pgn: g.pgn,
        source: mode === 'rapid' ? 'chesscom_rapid' : 'chesscom_blitz',
      });
    }
  }

  return collected;
}

export function classifyMove(
  cpLoss: number,
  mateBefore: number | null | undefined,
  mateAfter: number | null | undefined,
  moverColor: PieceColor
): MoveLabel {
  const mBefore =
    mateBefore === null || mateBefore === undefined
      ? null
      : moverColor === 'w'
        ? mateBefore
        : -mateBefore;
  const mAfter =
    mateAfter === null || mateAfter === undefined
      ? null
      : moverColor === 'w'
        ? mateAfter
        : -mateAfter;

  // Mover had a forced win (mate in <= 6) and threw it away
  if (mBefore !== null && mBefore > 0 && mBefore <= 6 && (mAfter === null || mAfter < 0)) {
    return 'missed_mate';
  }
  // Mover walked straight into a forced mate
  if (mAfter !== null && mAfter < 0 && mAfter >= -5 && (mBefore === null || mBefore > 0)) {
    return 'blunder';
  }

  if (cpLoss <= 12) return 'best';
  if (cpLoss <= 30) return 'excellent';
  if (cpLoss <= 60) return 'good';
  if (cpLoss <= 120) return 'inaccuracy';
  if (cpLoss <= 240) return 'mistake';
  return 'blunder';
}

function estimateAccuracyFromCpLosses(cpLosses: number[]): number {
  if (cpLosses.length === 0) return 100;
  // Lichess-style smooth ACPL -> accuracy approximation
  const avg = cpLosses.reduce((a, b) => a + b, 0) / cpLosses.length;
  const raw = 103.1668 * Math.exp(-0.04354 * avg / 10) - 3.1669;
  return Math.max(0, Math.min(100, Math.round(raw * 10) / 10));
}

export interface AnalyzeGameInput {
  id?: string;
  url?: string;
  source?: 'chesscom_blitz' | 'chesscom_rapid' | 'pgn';
  pgn: string;
  playerColor?: PieceColor;
  whiteName?: string;
  whiteRating?: number;
  blackName?: string;
  blackRating?: number;
  openingName?: string;
  timeControl?: string;
  date?: string;
  result?: 'win' | 'loss' | 'draw';
  resultReason?: string;
}

export async function analyzeGameWithStockfish(
  game: AnalyzeGameInput,
  onProgress?: (pct: number, status: string) => void,
  depth = 11
): Promise<AnalyzedGame> {
  const meta = parsePgnMetadataAndClocks(game.pgn);
  const chess = new Chess();
  // Walk moves cleanly using parsed PGN (fallback to loadPgn if needed)
  try {
    chess.loadPgn(game.pgn);
  } catch {
    chess.reset();
    for (const san of meta.movesSan) {
      try {
        chess.move(san);
      } catch {
        break;
      }
    }
  }

  const verboseHistory = chess.history({ verbose: true });
  const totalPlies = verboseHistory.length;
  const playerColor: PieceColor = game.playerColor ?? 'w';

  if (onProgress) onProgress(3, 'Warming up Stockfish 18 Lite...');
  await stockfishEngine.init();

  const replay = new Chess();
  const analyzedMoves: MoveAnalysis[] = [];
  let prevWhiteClock: number | null = null;
  let prevBlackClock: number | null = null;

  // Compute eval before ply 0 once, then reuse each position's eval as next ply's before eval!
  let prevEval = await stockfishEngine.analyzePosition(replay.fen(), depth, 1);

  for (let ply = 0; ply < totalPlies; ply++) {
    const m = verboseHistory[ply];
    const fenBefore = replay.fen();
    const color: PieceColor = m.color;
    const moveNumber = Math.floor(ply / 2) + 1;
    const uci = `${m.from}${m.to}${m.promotion ?? ''}`;

    replay.move(m);
    const fenAfter = replay.fen();

    const pct = Math.min(98, Math.round(((ply + 1) / Math.max(1, totalPlies)) * 94) + 4);
    if (onProgress) {
      onProgress(pct, `Analyzing move ${moveNumber}${color === 'w' ? '.' : '...'} ${m.san} (${ply + 1}/${totalPlies})`);
    }

    const nextEval = replay.isGameOver()
      ? {
          scoreCp: replay.isCheckmate() ? (replay.turn() === 'w' ? -1500 : 1500) : 0,
          mate: replay.isCheckmate() ? (replay.turn() === 'w' ? -1 : 1) : null,
          bestMoveUci: '',
          bestMoveSan: '',
          fen: fenAfter,
          depth,
          scoreCpMover: 0,
          mateMover: null,
          lines: [],
          engine: prevEval.engine,
        }
      : await stockfishEngine.analyzePosition(fenAfter, depth, 1);

    const beforeMover = color === 'w' ? prevEval.scoreCp : -prevEval.scoreCp;
    const afterMover = color === 'w' ? nextEval.scoreCp : -nextEval.scoreCp;
    // Exact best move played yields 0 cpLoss
    const cpLoss = uci === prevEval.bestMoveUci ? 0 : Math.max(0, beforeMover - afterMover);
    const label = classifyMove(cpLoss, prevEval.mate, nextEval.mate, color);

    const clockSec = meta.clocksSec[ply] ?? null;
    let timeSpentSec: number | null = null;
    if (clockSec !== null) {
      const prevClk = color === 'w' ? prevWhiteClock : prevBlackClock;
      if (prevClk !== null && prevClk >= clockSec) {
        timeSpentSec = Math.round((prevClk - clockSec) * 10) / 10;
      }
      if (color === 'w') prevWhiteClock = clockSec;
      else prevBlackClock = clockSec;
    }

    analyzedMoves.push({
      ply,
      moveNumber,
      color,
      san: m.san,
      uci,
      fenBefore,
      fenAfter,
      evalBeforeCp: prevEval.scoreCp,
      evalAfterCp: nextEval.scoreCp,
      mateBefore: prevEval.mate,
      mateAfter: nextEval.mate,
      bestMoveUci: prevEval.bestMoveUci || uci,
      bestMoveSan: prevEval.bestMoveSan || m.san,
      cpLoss,
      label,
      clockSec,
      timeSpentSec,
    });

    prevEval = nextEval;
  }

  const playerMoves = analyzedMoves.filter((mv) => mv.color === playerColor);
  const accuracy = estimateAccuracyFromCpLosses(playerMoves.map((mv) => mv.cpLoss));
  const blunders = playerMoves.filter((mv) => mv.label === 'blunder').length;
  const mistakes = playerMoves.filter((mv) => mv.label === 'mistake').length;
  const inaccuracies = playerMoves.filter((mv) => mv.label === 'inaccuracy').length;
  const missedMates = playerMoves.filter((mv) => mv.label === 'missed_mate').length;

  let derivedResult: 'win' | 'loss' | 'draw' = game.result ?? 'draw';
  if (!game.result) {
    if (meta.resultHeader === '1-0') derivedResult = playerColor === 'w' ? 'win' : 'loss';
    else if (meta.resultHeader === '0-1') derivedResult = playerColor === 'b' ? 'win' : 'loss';
    else derivedResult = 'draw';
  }

  if (onProgress) onProgress(100, 'Analysis complete');

  return {
    id: game.id || `pgn-${Date.now()}`,
    url: game.url,
    source: game.source ?? 'pgn',
    date: game.date || meta.date || new Date().toISOString().slice(0, 10),
    whiteName: game.whiteName || meta.whiteName,
    whiteRating: game.whiteRating ?? meta.whiteRating,
    blackName: game.blackName || meta.blackName,
    blackRating: game.blackRating ?? meta.blackRating,
    playerColor,
    result: derivedResult,
    resultReason: game.resultReason || 'Completed',
    openingName: game.openingName || meta.openingName,
    eco: meta.eco,
    timeControl: game.timeControl || meta.timeControl,
    accuracy,
    blunders,
    mistakes,
    inaccuracies,
    missedMates,
    moves: analyzedMoves,
  };
}
