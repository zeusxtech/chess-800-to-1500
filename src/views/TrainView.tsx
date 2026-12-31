import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import {
  AlertTriangle,
  ArrowRight,
  BookmarkCheck,
  Check,
  ChevronLeft,
  ChevronRight,
  Cpu,
  ExternalLink,
  Eye,
  Flame,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Shield,
  ShieldAlert,
  Sparkles,
  Swords,
  Target,
  Trash2,
  Trophy,
  Undo2,
  Zap,
} from 'lucide-react';
import type { ViewCommonProps } from '../App';
import type {
  CctCue,
  EndgameDrill,
  PieceColor,
  Puzzle,
  PuzzleTheme,
  SquareArrow,
} from '../lib/types';
import { PUZZLES } from '../data/puzzles';
import { BHARAT_BLUNDERS } from '../data/bharatBlunders';
import { ENDGAMES } from '../data/endgames';
import {
  recordCoachGameFinished,
  recordEndgameResult,
  recordPuzzleResult,
  removePersonalBlunder,
  setLastPosition,
  updateSettings,
} from '../lib/storage';
import { getNextReviewLabel, isDue } from '../lib/sm2';
import { stockfishEngine } from '../lib/stockfish';
import {
  playBlunderSound,
  playCaptureSound,
  playCheckSound,
  playErrorSound,
  playMoveSound,
  playSuccessSound,
  triggerHaptic,
} from '../lib/audio';
import ChessBoard, { type BoardMovePayload } from '../components/ChessBoard';
import EvalBar from '../components/EvalBar';
import ClockBar from '../components/ClockBar';

type TrainSub = 'tactics' | 'woodpecker' | 'blunders' | 'endgames' | 'coach';

interface TrainViewProps extends ViewCommonProps {
  onAnalyzePgn?: (pgn: string, color: PieceColor, title?: string) => void;
}

const THEME_CHIPS: Array<{ id: 'all' | 'due' | PuzzleTheme; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'due', label: 'Due' },
  { id: 'hanging', label: 'Hanging' },
  { id: 'mate1', label: 'Mate 1' },
  { id: 'mate2', label: 'Mate 2' },
  { id: 'backrank', label: 'Back Rank' },
  { id: 'fork', label: 'Fork' },
  { id: 'pin', label: 'Pin' },
  { id: 'skewer', label: 'Skewer' },
  { id: 'discovered', label: 'Discovered' },
  { id: 'deflection', label: 'Deflection' },
  { id: 'trapped', label: 'Trapped' },
  { id: 'defense', label: 'Defense' },
  { id: 'blunderspot', label: 'Blunder-Spot' },
  { id: 'endgame', label: 'Endgame' },
];

const CCT_STYLE: Record<CctCue, string> = {
  Check: 'sv-badge-crimson',
  Capture: 'sv-badge-gold',
  Threat: 'sv-badge-amber',
  Safety: 'sv-badge-blue',
};

const ENDGAME_CATS: Array<{ id: 'all' | EndgameDrill['category']; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'mate', label: 'Mate' },
  { id: 'pawn', label: 'Pawn' },
  { id: 'rook', label: 'Rook' },
  { id: 'minor', label: 'Minor' },
  { id: 'defense', label: 'Defense' },
];

const BOT_ELOS = [900, 1100, 1300, 1500, 1700];

function formatMs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatPgnClk(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  return `${h}:${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function playMoveCue(san: string, isCapture: boolean) {
  if (san.includes('+') || san.includes('#')) playCheckSound();
  else if (isCapture) playCaptureSound();
  else playMoveSound();
}

function uciToSan(fen: string, uci: string): string {
  try {
    const chess = new Chess(fen);
    const m = chess.move({
      from: uci.slice(0, 2),
      to: uci.slice(2, 4),
      promotion: uci[4] || undefined,
    });
    return m?.san || uci;
  } catch {
    return uci;
  }
}

function getTurnFromFen(fen: string): PieceColor {
  return fen.split(' ')[1] === 'b' ? 'b' : 'w';
}

function pickResumeIndex(
  pool: Puzzle[],
  savedId: string | undefined,
  isDone: (id: string) => boolean
): number {
  if (pool.length === 0) return 0;
  if (savedId) {
    const savedIdx = pool.findIndex((p) => p.id === savedId);
    if (savedIdx >= 0 && !isDone(pool[savedIdx].id)) return savedIdx;
  }
  const firstUnsolved = pool.findIndex((p) => !isDone(p.id));
  if (firstUnsolved >= 0) return firstUnsolved;
  if (savedId) {
    const savedIdx = pool.findIndex((p) => p.id === savedId);
    if (savedIdx >= 0) return savedIdx;
  }
  return 0;
}

export default function TrainView({
  progress,
  onUpdateProgress,
  onToast,
  intent,
  onAnalyzePgn,
}: TrainViewProps) {
  const [sub, setSub] = useState<TrainSub>('tactics');
  const lastIntentNonce = useRef<number | null>(null);

  const initialMergedBlunders = useMemo(() => {
    const map = new Map<string, Puzzle>();
    for (const b of progress.personalBlunders) map.set(b.id, b);
    for (const b of BHARAT_BLUNDERS) if (!map.has(b.id)) map.set(b.id, b);
    return Array.from(map.values());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tactics state — always resume at saved/next unsolved puzzle!
  const [themeFilter, setThemeFilter] = useState<'all' | 'due' | PuzzleTheme>('all');
  const [tacticIndex, setTacticIndex] = useState(() =>
    pickResumeIndex(
      PUZZLES,
      progress.lastPositions?.tacticByFilter?.all,
      (id) => Boolean(progress.solvedPuzzles[id]?.solved)
    )
  );
  const [dayPuzzleStreakIds, setDayPuzzleStreakIds] = useState<string[]>([]);

  // Blunders state — always resume at saved/next unsolved blunder!
  const [blunderFilter, setBlunderFilter] = useState<'all' | 'due' | 'bharat' | 'user'>('all');
  const [blunderIndex, setBlunderIndex] = useState(() =>
    pickResumeIndex(
      initialMergedBlunders,
      progress.lastPositions?.blunderByFilter?.all,
      (id) => Boolean(progress.solvedPuzzles[id]?.solved)
    )
  );

  // Woodpecker state — resume at first incomplete puzzle in current cycle!
  const [wpIndex, setWpIndex] = useState(() =>
    pickResumeIndex(
      PUZZLES.slice(0, 60),
      progress.lastPositions?.wpPuzzleId,
      (id) => progress.woodpecker.completedIds.includes(id)
    )
  );
  const [wpRunning, setWpRunning] = useState(false);
  const [wpElapsedMs, setWpElapsedMs] = useState(progress.woodpecker.elapsedMs || 0);
  const wpLastTickRef = useRef<number | null>(null);

  // Shared interactive puzzle runner state
  const [pzFen, setPzFen] = useState('');
  const [pzStep, setPzStep] = useState(0);
  const [pzStatus, setPzStatus] = useState<'playing' | 'solved' | 'wrong' | 'revealed'>('playing');
  const [pzWrongOnce, setPzWrongOnce] = useState(false);
  const [pzLastMove, setPzLastMove] = useState<{ from: string; to: string } | undefined>(undefined);
  const [pzArrows, setPzArrows] = useState<SquareArrow[]>([]);
  const [pzHintShown, setPzHintShown] = useState(false);
  const [pzShake, setPzShake] = useState(false);
  const [pzFlipped, setPzFlipped] = useState(false);
  const [sessionStats, setSessionStats] = useState({ solved: 0, attempts: 0, streak: 0 });
  const pzTimerRef = useRef<number | null>(null);

  // Endgame state — resume at saved or first un-won endgame!
  const [egCat, setEgCat] = useState<'all' | EndgameDrill['category']>('all');
  const [egId, setEgId] = useState<string>(() => {
    const saved = progress.lastPositions?.endgameId;
    if (saved && ENDGAMES.some((e) => e.id === saved) && !progress.endgameMastery[saved]?.won) {
      return saved;
    }
    const firstUnwon = ENDGAMES.find((e) => !progress.endgameMastery[e.id]?.won);
    return firstUnwon?.id || saved || ENDGAMES[0]?.id || '';
  });
  const [egFen, setEgFen] = useState('');
  const [egEval, setEgEval] = useState(0);
  const [egLastMove, setEgLastMove] = useState<{ from: string; to: string } | undefined>(undefined);
  const [egArrows, setEgArrows] = useState<SquareArrow[]>([]);
  const [egHintIdx, setEgHintIdx] = useState(-1);
  const [egMovesPlayed, setEgMovesPlayed] = useState(0);
  const [egThinking, setEgThinking] = useState(false);
  const [egOutcome, setEgOutcome] = useState<{ tone: 'emerald' | 'crimson' | 'gold'; text: string } | null>(null);
  const [egFlipped, setEgFlipped] = useState(false);
  const egChessRef = useRef<Chess | null>(null);

  // Coach Bot (10+0 Rapid) state
  const [coachSetupSide, setCoachSetupSide] = useState<'w' | 'b' | 'random'>('w');
  const [coachPlayerColor, setCoachPlayerColor] = useState<PieceColor>('w');
  const [coachElo, setCoachElo] = useState(1300);
  const [coachActive, setCoachActive] = useState(false);
  const [coachFen, setCoachFen] = useState(new Chess().fen());
  const [coachLastMove, setCoachLastMove] = useState<{ from: string; to: string } | undefined>(undefined);
  const [coachArrows, setCoachArrows] = useState<SquareArrow[]>([]);
  const [coachHistory, setCoachHistory] = useState<Array<{ san: string; clkSec: number }>>([]);
  const [coachWhiteSec, setCoachWhiteSec] = useState(600);
  const [coachBlackSec, setCoachBlackSec] = useState(600);
  const [coachEval, setCoachEval] = useState(0);
  const [coachShowEval, setCoachShowEval] = useState(false);
  const [coachThinking, setCoachThinking] = useState(false);
  const [coachCheckingCct, setCoachCheckingCct] = useState(false);
  const [coachHintLoading, setCoachHintLoading] = useState(false);
  const [coachHint, setCoachHint] = useState<{
    uci: string;
    san: string;
    tip: string;
  } | null>(null);
  const [coachEngineStatus, setCoachEngineStatus] = useState<'idle' | 'loading' | 'stockfish18' | 'fallback'>('idle');
  const [coachGameOver, setCoachGameOver] = useState<string | null>(null);
  const [pendingCctMove, setPendingCctMove] = useState<{
    from: string;
    to: string;
    promotion?: string;
    san: string;
    dropCp: number;
    reason: string;
    bestSan?: string;
    bestUci?: string;
    bestTip?: string;
  } | null>(null);
  const coachChessRef = useRef<Chess>(new Chess());
  const coachTimerRef = useRef<number | null>(null);
  const coachWhiteSecRef = useRef<number>(600);
  const coachBlackSecRef = useRef<number>(600);
  coachWhiteSecRef.current = coachWhiteSec;
  coachBlackSecRef.current = coachBlackSec;

  // Deep link handling
  useEffect(() => {
    if (!intent || intent.nonce === lastIntentNonce.current) return;
    lastIntentNonce.current = intent.nonce;
    if (
      intent.sub === 'tactics' ||
      intent.sub === 'woodpecker' ||
      intent.sub === 'blunders' ||
      intent.sub === 'endgames' ||
      intent.sub === 'coach'
    ) {
      setSub(intent.sub);
    }
    if (intent.sub === 'tactics' && intent.id) {
      if (intent.id === 'due' || THEME_CHIPS.some((c) => c.id === intent.id)) {
        const nextFilter = intent.id as 'all' | 'due' | PuzzleTheme;
        setThemeFilter(nextFilter);
        const pool =
          nextFilter === 'all'
            ? PUZZLES
            : nextFilter === 'due'
              ? PUZZLES.filter((p) => {
                  const item = progress.sm2Queue[`puzzle:${p.id}`];
                  return item && isDue(item);
                })
              : PUZZLES.filter((p) => p.themes.includes(nextFilter));
        setTacticIndex(
          pickResumeIndex(
            pool,
            progress.lastPositions?.tacticByFilter?.[nextFilter],
            (id) => Boolean(progress.solvedPuzzles[id]?.solved)
          )
        );
      } else {
        const idx = PUZZLES.findIndex((p) => p.id === intent.id);
        if (idx >= 0) {
          setThemeFilter('all');
          setTacticIndex(idx);
        }
      }
    }
    if (intent.sub === 'blunders' && intent.id === 'due') {
      setBlunderFilter('due');
      const dueList = initialMergedBlunders.filter((b) => {
        const item = progress.sm2Queue[`blunder:${b.id}`];
        return !item || isDue(item);
      });
      setBlunderIndex(
        pickResumeIndex(
          dueList,
          progress.lastPositions?.blunderByFilter?.due,
          (id) => Boolean(progress.solvedPuzzles[id]?.solved)
        )
      );
    }
    if (intent.sub === 'endgames' && intent.id) {
      if (ENDGAME_CATS.some((c) => c.id === intent.id)) {
        setEgCat(intent.id as EndgameDrill['category']);
      } else if (ENDGAMES.some((e) => e.id === intent.id)) {
        setEgCat('all');
        setEgId(intent.id);
      }
    }
  }, [intent]);

  // Clean up async timeouts
  useEffect(() => {
    return () => {
      if (pzTimerRef.current !== null) window.clearTimeout(pzTimerRef.current);
      if (coachTimerRef.current !== null) window.clearTimeout(coachTimerRef.current);
    };
  }, []);

  // Data pools
  const woodpeckerPool = useMemo(() => PUZZLES.slice(0, 60), []);

  const tacticsPool = useMemo(() => {
    if (themeFilter === 'all') return PUZZLES;
    if (themeFilter === 'due') {
      return PUZZLES.filter((p) => {
        const item = progress.sm2Queue[`puzzle:${p.id}`];
        return item && isDue(item);
      });
    }
    return PUZZLES.filter((p) => p.themes.includes(themeFilter));
  }, [themeFilter, progress.sm2Queue]);

  const mergedBlunders = useMemo(() => {
    const map = new Map<string, Puzzle>();
    for (const b of progress.personalBlunders) map.set(b.id, b);
    for (const b of BHARAT_BLUNDERS) if (!map.has(b.id)) map.set(b.id, b);
    const list = Array.from(map.values());
    if (blunderFilter === 'bharat') return list.filter((b) => b.source === 'bharat_blitz');
    if (blunderFilter === 'user') return list.filter((b) => b.source === 'user_game');
    if (blunderFilter === 'due') {
      return list.filter((b) => {
        const item = progress.sm2Queue[`blunder:${b.id}`];
        return !item || isDue(item);
      });
    }
    return list;
  }, [progress.personalBlunders, progress.sm2Queue, blunderFilter]);

  const activePuzzle: Puzzle | null = useMemo(() => {
    if (sub === 'tactics') return tacticsPool[tacticIndex % Math.max(1, tacticsPool.length)] || null;
    if (sub === 'woodpecker') return woodpeckerPool[wpIndex % Math.max(1, woodpeckerPool.length)] || null;
    if (sub === 'blunders') return mergedBlunders[blunderIndex % Math.max(1, mergedBlunders.length)] || null;
    return null;
  }, [sub, tacticsPool, tacticIndex, woodpeckerPool, wpIndex, mergedBlunders, blunderIndex]);

  // Reset puzzle board on activePuzzle change
  useEffect(() => {
    if (pzTimerRef.current !== null) window.clearTimeout(pzTimerRef.current);
    if (!activePuzzle) return;
    setPzFen(activePuzzle.fen);
    setPzStep(0);
    setPzStatus('playing');
    setPzWrongOnce(false);
    setPzLastMove(activePuzzle.lastMove);
    setPzArrows([]);
    setPzHintShown(false);
    setPzFlipped(getTurnFromFen(activePuzzle.fen) === 'b');
  }, [activePuzzle?.id, sub]);

  // Remember exact active puzzle / blunder / woodpecker / endgame across reloads & tab switches
  useEffect(() => {
    if (!activePuzzle) return;
    if (sub === 'tactics') {
      onUpdateProgress((prev) =>
        setLastPosition(prev, { tacticFilter: themeFilter, tacticPuzzleId: activePuzzle.id })
      );
    } else if (sub === 'blunders') {
      onUpdateProgress((prev) =>
        setLastPosition(prev, { blunderFilter, blunderPuzzleId: activePuzzle.id })
      );
    } else if (sub === 'woodpecker') {
      onUpdateProgress((prev) => setLastPosition(prev, { wpPuzzleId: activePuzzle.id }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePuzzle?.id, sub, themeFilter, blunderFilter]);

  useEffect(() => {
    if (sub === 'endgames' && egId) {
      onUpdateProgress((prev) => setLastPosition(prev, { endgameId: egId }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [egId, sub]);

  // Woodpecker live timer
  useEffect(() => {
    if (sub !== 'woodpecker' || !wpRunning) {
      wpLastTickRef.current = null;
      return;
    }
    wpLastTickRef.current = Date.now();
    const id = window.setInterval(() => {
      const now = Date.now();
      const dt = wpLastTickRef.current ? now - wpLastTickRef.current : 0;
      wpLastTickRef.current = now;
      setWpElapsedMs((prev) => prev + dt);
    }, 250);
    return () => window.clearInterval(id);
  }, [sub, wpRunning]);

  // Persist Woodpecker elapsed every pause
  useEffect(() => {
    if (!wpRunning && wpElapsedMs > 0) {
      onUpdateProgress((prev) => ({
        ...prev,
        woodpecker: { ...prev.woodpecker, elapsedMs: wpElapsedMs },
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wpRunning]);

  // Filtered endgames
  const filteredEndgames = useMemo(
    () => (egCat === 'all' ? ENDGAMES : ENDGAMES.filter((e) => e.category === egCat)),
    [egCat]
  );

  const activeEndgame: EndgameDrill | null = useMemo(
    () => ENDGAMES.find((e) => e.id === egId) || filteredEndgames[0] || null,
    [egId, filteredEndgames]
  );

  // Load Endgame drill
  useEffect(() => {
    if (sub !== 'endgames' || !activeEndgame) return;
    const chess = new Chess(activeEndgame.fen);
    egChessRef.current = chess;
    setEgFen(chess.fen());
    setEgLastMove(undefined);
    setEgArrows(activeEndgame.arrows || []);
    setEgHintIdx(-1);
    setEgMovesPlayed(0);
    setEgOutcome(null);
    setEgFlipped(activeEndgame.playerColor === 'b');
    setEgEval(0);
    stockfishEngine
      .init()
      .then(() => stockfishEngine.analyzePosition(chess.fen(), 10, 1))
      .then((res) => {
        if (typeof res.scoreCp === 'number') setEgEval(res.scoreCp);
      })
      .catch(() => {});
  }, [sub, activeEndgame?.id]);

  // Coach Bot clock loop
  useEffect(() => {
    if (sub !== 'coach' || !coachActive || coachGameOver) return;
    const id = window.setInterval(() => {
      const turn = coachChessRef.current.turn();
      if (turn === 'w') {
        setCoachWhiteSec((s) => {
          if (s <= 1) {
            setCoachGameOver(
              coachPlayerColor === 'w' ? 'Time out — Black wins on time' : 'Opponent flagged — You win!'
            );
            playBlunderSound();
            return 0;
          }
          return s - 1;
        });
      } else {
        setCoachBlackSec((s) => {
          if (s <= 1) {
            setCoachGameOver(
              coachPlayerColor === 'b' ? 'Time out — White wins on time' : 'Opponent flagged — You win!'
            );
            playBlunderSound();
            return 0;
          }
          return s - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [sub, coachActive, coachGameOver, coachPlayerColor]);

  // ---- PUZZLE MOVE HANDLER ----
  const handlePuzzleMove = (move: BoardMovePayload): boolean => {
    const { from, to, promotion } = move;
    if (!activePuzzle || pzStatus === 'solved' || pzStatus === 'revealed') return false;
    const expectedUci = activePuzzle.solution[pzStep];
    if (!expectedUci) return false;

    const chess = new Chess(pzFen);
    let m;
    try {
      m = chess.move({ from, to, promotion: promotion || expectedUci[4] || 'q' });
    } catch {
      return false;
    }
    if (!m) return false;

    const playedUci = `${from}${to}${m.promotion || ''}`;
    const isExact =
      playedUci === expectedUci ||
      (expectedUci.length === 4 && `${from}${to}` === expectedUci) ||
      chess.isCheckmate();

    if (!isExact) {
      playErrorSound();
      triggerHaptic('heavy');
      setPzShake(true);
      window.setTimeout(() => setPzShake(false), 380);
      setPzStatus('wrong');
      if (!pzWrongOnce) {
        setPzWrongOnce(true);
        setSessionStats((s) => ({ ...s, attempts: s.attempts + 1, streak: 0 }));
        onUpdateProgress((prev) =>
          recordPuzzleResult(prev, activePuzzle, false, sub === 'blunders')
        );
        if (sub === 'woodpecker') {
          onUpdateProgress((prev) => ({
            ...prev,
            woodpecker: {
              ...prev.woodpecker,
              completedIds: Array.from(new Set([...prev.woodpecker.completedIds, activePuzzle.id])),
            },
          }));
        }
      }
      return false;
    }

    // Correct move!
    playMoveCue(m.san, Boolean(m.captured));
    triggerHaptic('light');
    setPzFen(chess.fen());
    setPzLastMove({ from: m.from, to: m.to });
    setPzArrows([]);
    setPzStatus('playing');

    const nextStep = pzStep + 1;
    if (nextStep >= activePuzzle.solution.length || chess.isCheckmate()) {
      completeActivePuzzle();
      return true;
    }

    setPzStep(nextStep);
    // Auto-play opponent reply
    pzTimerRef.current = window.setTimeout(() => {
      const replyUci = activePuzzle.solution[nextStep];
      if (!replyUci) {
        completeActivePuzzle();
        return;
      }
      const oppChess = new Chess(chess.fen());
      const reply = oppChess.move({
        from: replyUci.slice(0, 2),
        to: replyUci.slice(2, 4),
        promotion: replyUci[4] || undefined,
      });
      if (reply) {
        playMoveCue(reply.san, Boolean(reply.captured));
        setPzFen(oppChess.fen());
        setPzLastMove({ from: reply.from, to: reply.to });
        setPzStep(nextStep + 1);
        if (nextStep + 1 >= activePuzzle.solution.length) {
          completeActivePuzzle();
        }
      }
    }, 420);

    return true;
  };

  const completeActivePuzzle = () => {
    if (!activePuzzle) return;
    setPzStatus('solved');
    playSuccessSound();
    triggerHaptic('medium');

    const firstTry = !pzWrongOnce;
    if (firstTry) {
      setSessionStats((s) => ({
        solved: s.solved + 1,
        attempts: s.attempts + 1,
        streak: s.streak + 1,
      }));
      onUpdateProgress((prev) =>
        recordPuzzleResult(prev, activePuzzle, true, sub === 'blunders')
      );
    }

    if (sub === 'woodpecker') {
      onUpdateProgress((prev) => {
        const completed = Array.from(new Set([...prev.woodpecker.completedIds, activePuzzle.id]));
        const correct = firstTry
          ? Array.from(new Set([...prev.woodpecker.correctIds, activePuzzle.id]))
          : prev.woodpecker.correctIds;
        return {
          ...prev,
          woodpecker: {
            ...prev.woodpecker,
            startedAt: prev.woodpecker.startedAt ?? Date.now(),
            completedIds: completed,
            correctIds: correct,
          },
        };
      });
    }
  };

  const handleNextPuzzle = () => {
    if (sub === 'tactics') setTacticIndex((i) => (i + 1) % Math.max(1, tacticsPool.length));
    if (sub === 'woodpecker') setWpIndex((i) => (i + 1) % Math.max(1, woodpeckerPool.length));
    if (sub === 'blunders') setBlunderIndex((i) => (i + 1) % Math.max(1, mergedBlunders.length));
  };

  const handlePrevPuzzle = () => {
    if (sub === 'tactics')
      setTacticIndex((i) => (i - 1 + Math.max(1, tacticsPool.length)) % Math.max(1, tacticsPool.length));
    if (sub === 'woodpecker')
      setWpIndex((i) => (i - 1 + Math.max(1, woodpeckerPool.length)) % Math.max(1, woodpeckerPool.length));
    if (sub === 'blunders')
      setBlunderIndex((i) => (i - 1 + Math.max(1, mergedBlunders.length)) % Math.max(1, mergedBlunders.length));
  };

  const handleShowHint = () => {
    if (!activePuzzle) return;
    setPzHintShown(true);
    const uci = activePuzzle.solution[pzStep];
    if (uci && uci.length >= 4) {
      setPzArrows([{ from: uci.slice(0, 2), to: uci.slice(2, 4), color: 'gold' }]);
    }
  };

  const handleRevealSolution = () => {
    if (!activePuzzle) return;
    const uci = activePuzzle.solution[pzStep];
    if (uci && uci.length >= 4) {
      setPzArrows([{ from: uci.slice(0, 2), to: uci.slice(2, 4), color: 'green' }]);
    }
    setPzStatus('revealed');
    setPzHintShown(true);
    if (!pzWrongOnce) {
      setPzWrongOnce(true);
      onUpdateProgress((prev) => recordPuzzleResult(prev, activePuzzle, false, sub === 'blunders'));
    }
  };

  const handleFinishWoodpeckerCycle = () => {
    const total = woodpeckerPool.length || 1;
    const correct = progress.woodpecker.correctIds.length;
    const acc = Math.round((correct / total) * 100);
    setWpRunning(false);
    onUpdateProgress((prev) => ({
      ...prev,
      xp: prev.xp + 120,
      woodpecker: {
        cycle: prev.woodpecker.cycle + 1,
        startedAt: null,
        completedIds: [],
        correctIds: [],
        elapsedMs: 0,
        history: [
          { cycle: prev.woodpecker.cycle, accuracy: acc, elapsedMs: wpElapsedMs, completedAt: Date.now() },
          ...prev.woodpecker.history,
        ].slice(0, 10),
      },
    }));
    setWpElapsedMs(0);
    setWpIndex(0);
    playSuccessSound();
    onToast(`Cycle completed (${acc}%)! +120 XP`, 'success');
  };

  // ---- ENDGAME HANDLERS ----
  const handleEndgameMove = (move: BoardMovePayload): boolean => {
    const { from, to, promotion } = move;
    const chess = egChessRef.current;
    if (!chess || !activeEndgame || egThinking || egOutcome) return false;
    if (chess.turn() !== activeEndgame.playerColor) return false;

    let m;
    try {
      m = chess.move({ from, to, promotion: promotion || 'q' });
    } catch {
      return false;
    }
    if (!m) return false;

    playMoveCue(m.san, Boolean(m.captured));
    setEgFen(chess.fen());
    setEgLastMove({ from: m.from, to: m.to });
    setEgArrows([]);
    const nextMoves = egMovesPlayed + 1;
    setEgMovesPlayed(nextMoves);

    // Check immediate outcomes
    if (chess.isCheckmate()) {
      const playerWon = chess.turn() !== activeEndgame.playerColor;
      setEgOutcome({
        tone: playerWon ? 'emerald' : 'crimson',
        text: playerWon
          ? `Checkmate! Endgame converted in ${nextMoves} moves (+25 XP).`
          : 'You were checkmated — reset and try again.',
      });
      if (playerWon) playSuccessSound();
      onUpdateProgress((prev) => recordEndgameResult(prev, activeEndgame.id, playerWon, nextMoves));
      return true;
    }
    if (chess.isDraw()) {
      const success = activeEndgame.goal === 'draw';
      setEgOutcome({
        tone: success ? 'emerald' : 'crimson',
        text: success
          ? 'Draw held cleanly! Fortress mastered (+25 XP).'
          : 'Stalemate / draw — reset to convert the win.',
      });
      if (success) playSuccessSound();
      onUpdateProgress((prev) => recordEndgameResult(prev, activeEndgame.id, success, nextMoves));
      return true;
    }

    // Engine reply
    setEgThinking(true);
    window.setTimeout(async () => {
      try {
        await stockfishEngine.init();
        const evalRes = await stockfishEngine.analyzePosition(chess.fen(), 10, 1);
        const cpWhite = evalRes.scoreCp ?? 0;
        setEgEval(cpWhite);

        const maxM = activeEndgame.maxMoves || 18;
        if (activeEndgame.goal === 'draw' && nextMoves >= maxM && Math.abs(cpWhite) < 180) {
          setEgOutcome({
            tone: 'emerald',
            text: `Held equal past ${maxM} moves! Draw defense mastered (+25 XP).`,
          });
          playSuccessSound();
          onUpdateProgress((prev) => recordEndgameResult(prev, activeEndgame.id, true, nextMoves));
          return;
        }

        const botUci = await stockfishEngine.pickBotMove(chess.fen(), 1600);
        if (botUci && botUci.length >= 4 && !chess.isGameOver()) {
          const reply = chess.move({
            from: botUci.slice(0, 2),
            to: botUci.slice(2, 4),
            promotion: botUci[4] || undefined,
          });
          if (reply) {
            playMoveCue(reply.san, Boolean(reply.captured));
            setEgFen(chess.fen());
            setEgLastMove({ from: reply.from, to: reply.to });
            if (chess.isCheckmate()) {
              setEgOutcome({ tone: 'crimson', text: 'Checkmated — try again!' });
              onUpdateProgress((prev) => recordEndgameResult(prev, activeEndgame.id, false, nextMoves));
            } else if (chess.isDraw()) {
              const ok = activeEndgame.goal === 'draw';
              setEgOutcome({
                tone: ok ? 'emerald' : 'crimson',
                text: ok ? 'Draw secured (+25 XP)!' : 'Drawn — retry for the win.',
              });
              onUpdateProgress((prev) => recordEndgameResult(prev, activeEndgame.id, ok, nextMoves));
            }
          }
        }
      } catch {
        // ignore cancel
      } finally {
        setEgThinking(false);
      }
    }, 320);
    return true;
  };

  const handleEndgameReset = () => {
    if (!activeEndgame) return;
    const chess = new Chess(activeEndgame.fen);
    egChessRef.current = chess;
    setEgFen(chess.fen());
    setEgLastMove(undefined);
    setEgArrows(activeEndgame.arrows || []);
    setEgHintIdx(-1);
    setEgMovesPlayed(0);
    setEgOutcome(null);
    setEgEval(0);
  };

  // ---- COACH BOT (10+0 RAPID) HANDLERS ----
  const clearCoachTimer = () => {
    if (coachTimerRef.current !== null) {
      window.clearTimeout(coachTimerRef.current);
      coachTimerRef.current = null;
    }
  };

  const startCoachGame = () => {
    clearCoachTimer();
    const color: PieceColor =
      coachSetupSide === 'random' ? (Math.random() < 0.5 ? 'w' : 'b') : coachSetupSide;
    const chess = new Chess();
    coachChessRef.current = chess;
    setCoachPlayerColor(color);
    setCoachFen(chess.fen());
    setCoachLastMove(undefined);
    setCoachArrows([]);
    setCoachHistory([]);
    setCoachWhiteSec(600);
    setCoachBlackSec(600);
    setCoachEval(0);
    setCoachHint(null);
    setCoachGameOver(null);
    setPendingCctMove(null);
    setCoachActive(true);
    setCoachEngineStatus(stockfishEngine.isReady() ? 'stockfish18' : 'loading');
    triggerHaptic('medium');

    stockfishEngine
      .init()
      .then((ok) => setCoachEngineStatus(ok ? 'stockfish18' : 'fallback'))
      .catch(() => setCoachEngineStatus('fallback'));

    onUpdateProgress((prev) => ({ ...prev, coachGamesPlayed: (prev.coachGamesPlayed || 0) + 1 }));

    if (color === 'b') {
      coachTimerRef.current = window.setTimeout(() => makeCoachBotMove(), 650);
    }
  };

  const makeCoachBotMove = async () => {
    const chess = coachChessRef.current;
    if (chess.isGameOver()) return;
    setCoachThinking(true);
    const startedAt = Date.now();
    try {
      const ok = await stockfishEngine.init();
      setCoachEngineStatus(ok ? 'stockfish18' : 'fallback');
      const plyCount = chess.history().length;
      const botUci = await stockfishEngine.pickBotMove(chess.fen(), coachElo, plyCount);

      // Subtle human thinking cadence so moves never feel robotic/instant
      const minDelay = plyCount < 8 ? 500 : 750;
      const elapsed = Date.now() - startedAt;
      if (elapsed < minDelay) {
        await new Promise((r) => window.setTimeout(r, minDelay - elapsed));
      }

      if (chess.turn() === coachPlayerColor || chess.isGameOver()) return;

      if (botUci && botUci.length >= 4 && !chess.isGameOver()) {
        const m = chess.move({
          from: botUci.slice(0, 2),
          to: botUci.slice(2, 4),
          promotion: botUci[4] || undefined,
        });
        if (m) {
          playMoveCue(m.san, Boolean(m.captured));
          const clkSec = m.color === 'w' ? coachWhiteSecRef.current : coachBlackSecRef.current;
          setCoachFen(chess.fen());
          setCoachLastMove({ from: m.from, to: m.to });
          setCoachHistory((h) => [...h, { san: m.san, clkSec }]);
          if (coachShowEval) {
            stockfishEngine.analyzePosition(chess.fen(), 10, 1).then((r) => {
              if (typeof r.scoreCp === 'number') setCoachEval(r.scoreCp);
            }).catch(() => {});
          }
          if (chess.isGameOver()) {
            finishCoachGame(chess);
          }
        }
      }
    } catch {
      // ignore cancel
    } finally {
      setCoachThinking(false);
    }
  };

  const finishCoachGame = (chess: Chess) => {
    clearCoachTimer();
    onUpdateProgress((prev) => recordCoachGameFinished(prev));
    if (chess.isCheckmate()) {
      const playerWon = chess.turn() !== coachPlayerColor;
      setCoachGameOver(playerWon ? 'Checkmate — You Won! (+35 XP)' : `Checkmate — Bot (${coachElo}) Won (+35 XP)`);
      if (playerWon) playSuccessSound();
      else playBlunderSound();
    } else if (chess.isStalemate()) {
      setCoachGameOver('Stalemate — Draw (+35 XP)');
    } else {
      setCoachGameOver('Draw reached (+35 XP)');
    }
  };

  const commitCoachMove = (from: string, to: string, promotion?: string) => {
    const chess = coachChessRef.current;
    let m;
    try {
      m = chess.move({ from, to, promotion: promotion || 'q' });
    } catch {
      return false;
    }
    if (!m) return false;
    clearCoachTimer();
    setPendingCctMove(null);
    setCoachHint(null);
    setCoachArrows([]);
    playMoveCue(m.san, Boolean(m.captured));
    const clkSec = coachPlayerColor === 'w' ? coachWhiteSecRef.current : coachBlackSecRef.current;
    setCoachFen(chess.fen());
    setCoachLastMove({ from: m.from, to: m.to });
    setCoachHistory((h) => [...h, { san: m.san, clkSec }]);

    if (chess.isGameOver()) {
      finishCoachGame(chess);
      return true;
    }

    coachTimerRef.current = window.setTimeout(() => makeCoachBotMove(), 380);
    return true;
  };

  const handleCoachHint = async () => {
    const chess = coachChessRef.current;
    if (!coachActive || coachThinking || coachCheckingCct || coachHintLoading || coachGameOver || pendingCctMove) {
      return;
    }
    if (chess.turn() !== coachPlayerColor) return;
    setCoachHintLoading(true);
    try {
      const ok = await stockfishEngine.init();
      setCoachEngineStatus(ok ? 'stockfish18' : 'fallback');
      const hint = await stockfishEngine.getCoachHint(chess.fen());
      if (hint.bestMoveUci && hint.bestMoveUci.length >= 4) {
        setCoachArrows([
          {
            from: hint.bestMoveUci.slice(0, 2),
            to: hint.bestMoveUci.slice(2, 4),
            color: 'green',
          },
        ]);
        setCoachHint({
          uci: hint.bestMoveUci,
          san: hint.bestMoveSan,
          tip: hint.tip,
        });
        triggerHaptic('light');
      }
    } catch {
      onToast('Could not fetch coach hint', 'error');
    } finally {
      setCoachHintLoading(false);
    }
  };

  const handleCoachMove = (move: BoardMovePayload): boolean => {
    const { from, to, promotion } = move;
    const chess = coachChessRef.current;
    if (!coachActive || coachThinking || coachCheckingCct || coachGameOver || pendingCctMove) {
      return false;
    }
    if (chess.turn() !== coachPlayerColor) return false;

    const testChess = new Chess(chess.fen());
    let candidate;
    try {
      candidate = testChess.move({ from, to, promotion: promotion || 'q' });
    } catch {
      return false;
    }
    if (!candidate) return false;

    if (!progress.settings.cctGuardrail) {
      return commitCoachMove(from, to, candidate.promotion);
    }

    // Run CCT Anti-Blunder Guardrail asynchronously BEFORE committing!
    const fenBefore = chess.fen();
    const moveUci = `${from}${to}${candidate.promotion || ''}`;
    setCoachCheckingCct(true);
    setCoachHint(null);
    stockfishEngine
      .init()
      .then((ok) => {
        setCoachEngineStatus(ok ? 'stockfish18' : 'fallback');
        return stockfishEngine.checkBlunder(fenBefore, moveUci);
      })
      .then((res) => {
        if (res.isBlunder) {
          playBlunderSound();
          triggerHaptic('heavy');
          const arrows: SquareArrow[] = [{ from, to, color: 'red' }];
          if (res.bestMoveUci && res.bestMoveUci.length >= 4) {
            arrows.push({
              from: res.bestMoveUci.slice(0, 2),
              to: res.bestMoveUci.slice(2, 4),
              color: 'green',
            });
          }
          setCoachArrows(arrows);
          setPendingCctMove({
            from,
            to,
            promotion: candidate.promotion,
            san: candidate.san,
            dropCp: res.cpLoss || 250,
            reason: res.reason || 'Leaves a piece hanging or drops a winning tactic.',
            bestUci: res.bestMoveUci,
            bestSan: res.bestMoveSan || (res.bestMoveUci ? uciToSan(fenBefore, res.bestMoveUci) : undefined),
            bestTip: res.bestMoveTip,
          });
        } else {
          commitCoachMove(from, to, candidate.promotion);
        }
      })
      .catch(() => {
        commitCoachMove(from, to, candidate.promotion);
      })
      .finally(() => {
        setCoachCheckingCct(false);
      });

    // Return false while guardrail inspects; committed asynchronously if safe or on "Play Anyway"
    return false;
  };

  const handleCoachUndo = () => {
    clearCoachTimer();
    const chess = coachChessRef.current;
    if (!coachActive || coachThinking || coachHistory.length === 0) return;
    chess.undo();
    let count = 1;
    if (chess.turn() !== coachPlayerColor && chess.history().length > 0) {
      chess.undo();
      count = 2;
    }
    setCoachHistory((h) => h.slice(0, Math.max(0, h.length - count)));
    setCoachFen(chess.fen());
    setCoachLastMove(undefined);
    setCoachArrows([]);
    setCoachHint(null);
    setCoachGameOver(null);
    setPendingCctMove(null);
  };

  const buildCoachPgn = (): string => {
    const wName = coachPlayerColor === 'w' ? progress.settings.username || 'You' : `Stockfish ${coachElo}`;
    const bName = coachPlayerColor === 'b' ? progress.settings.username || 'You' : `Stockfish ${coachElo}`;
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '.');
    const tokens: string[] = [];
    for (let i = 0; i < coachHistory.length; i++) {
      if (i % 2 === 0) tokens.push(`${Math.floor(i / 2) + 1}.`);
      tokens.push(`${coachHistory[i].san} {[%clk ${formatPgnClk(coachHistory[i].clkSec)}]}`);
    }
    return [
      `[Event "1500 Sprint Coach Bot 10+0"]`,
      `[Date "${dateStr}"]`,
      `[White "${wName}"]`,
      `[Black "${bName}"]`,
      `[TimeControl "600"]`,
      `[Result "*"]`,
      '',
      tokens.join(' ') + ' *',
    ].join('\n');
  };

  const coachMoveNumber = Math.floor(coachHistory.length / 2) + 1;
  const wpDoneCount = progress.woodpecker.completedIds.length;
  const wpAccPct =
    wpDoneCount > 0 ? Math.round((progress.woodpecker.correctIds.length / wpDoneCount) * 100) : 100;

  return (
    <div className="sv-page">
      {/* Top 5-Mode Segmented Bar */}
      <div className="sv-seg sv-seg-5" role="tablist" aria-label="Training modes">
        {(
          [
            { id: 'tactics', label: 'Tactics', aria: 'Tactics Puzzles' },
            { id: 'woodpecker', label: 'Cycles', aria: 'Woodpecker Cycles' },
            { id: 'blunders', label: 'Blunders', aria: 'My Blunders' },
            { id: 'endgames', label: 'Endgame', aria: 'Endgames' },
            { id: 'coach', label: 'Coach', aria: '10+0 Coach Bot' },
          ] as Array<{ id: TrainSub; label: string; aria: string }>
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-label={item.aria}
            aria-selected={sub === item.id}
            className={`sv-seg-btn ${sub === item.id ? 'active' : ''}`}
            onClick={() => setSub(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* =========================================
          TACTICS / WOODPECKER / MY BLUNDERS
         ========================================= */}
      {(sub === 'tactics' || sub === 'woodpecker' || sub === 'blunders') && (
        <div className="sv-col" style={{ gap: 10 }}>
          {/* Tactics Filter & Session Stats */}
          {sub === 'tactics' && (
            <>
              <div className="sv-chip-row">
                {THEME_CHIPS.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    className={`sv-chip ${themeFilter === c.id ? 'active' : ''}`}
                    onClick={() => {
                      const nextFilter = c.id;
                      setThemeFilter(nextFilter);
                      const nextPool =
                        nextFilter === 'all'
                          ? PUZZLES
                          : nextFilter === 'due'
                            ? PUZZLES.filter((p) => {
                                const item = progress.sm2Queue[`puzzle:${p.id}`];
                                return item && isDue(item);
                              })
                            : PUZZLES.filter((p) => p.themes.includes(nextFilter));
                      setTacticIndex(
                        pickResumeIndex(
                          nextPool,
                          progress.lastPositions?.tacticByFilter?.[nextFilter],
                          (id) => Boolean(progress.solvedPuzzles[id]?.solved)
                        )
                      );
                    }}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
              <div className="sv-row-between sv-card-subtle" style={{ padding: '7px 11px', fontSize: 12 }}>
                <span className="sv-row" style={{ gap: 8 }}>
                  <span className="sv-mono" style={{ fontWeight: 700, color: '#67c491' }}>
                    {tacticsPool.filter((p) => progress.solvedPuzzles[p.id]?.solved).length}/{tacticsPool.length} done
                  </span>
                  <span className="sv-dim">·</span>
                  <span className="sv-mono" style={{ color: '#f0bf5d' }}>
                    <Flame size={12} style={{ verticalAlign: -2 }} /> {sessionStats.streak}
                  </span>
                </span>
                <span className="sv-dim sv-mono">
                  #{tacticsPool.length > 0 ? (tacticIndex % tacticsPool.length) + 1 : 0}
                </span>
              </div>
            </>
          )}

          {/* Woodpecker Header */}
          {sub === 'woodpecker' && (
            <section className="sv-card-elevated sv-col" style={{ gap: 9, padding: 12 }}>
              <div className="sv-row-between">
                <div className="sv-row" style={{ gap: 6 }}>
                  <Target size={15} color="#d99b38" />
                  <span style={{ fontSize: 14, fontWeight: 700 }}>
                    Woodpecker Cycle {progress.woodpecker.cycle}
                  </span>
                </div>
                <div className="sv-row" style={{ gap: 6 }}>
                  <span className="sv-badge sv-badge-gold sv-mono">{formatMs(wpElapsedMs)}</span>
                  <button
                    type="button"
                    className="sv-btn sv-btn-ghost sv-btn-sm"
                    style={{ minHeight: 30, padding: '0 8px' }}
                    onClick={() => setWpRunning((v) => !v)}
                  >
                    {wpRunning ? <Pause size={13} /> : <Play size={13} />}
                    {wpRunning ? 'Pause' : 'Start'}
                  </button>
                </div>
              </div>
              <div className="sv-row-between" style={{ fontSize: 12 }}>
                <span className="sv-muted">
                  Progress: <strong className="sv-mono">{wpDoneCount}/{woodpeckerPool.length}</strong>
                </span>
                <span className="sv-mono" style={{ color: '#67c491', fontWeight: 700 }}>
                  {wpAccPct}% accuracy
                </span>
              </div>
              <div className="sv-progress-track" style={{ height: 7 }}>
                <div
                  className="sv-progress-fill"
                  style={{
                    width: `${woodpeckerPool.length ? (wpDoneCount / woodpeckerPool.length) * 100 : 0}%`,
                    background: '#d99b38',
                  }}
                />
              </div>
              {wpDoneCount >= woodpeckerPool.length && woodpeckerPool.length > 0 && (
                <button type="button" className="sv-btn sv-btn-emerald sv-btn-sm" onClick={handleFinishWoodpeckerCycle}>
                  <Trophy size={14} />
                  Complete Cycle {progress.woodpecker.cycle} &amp; Start Next!
                </button>
              )}
              {progress.woodpecker.history.length > 0 && (
                <div className="sv-dim sv-mono" style={{ fontSize: 10.5 }}>
                  Last Cycle: C{progress.woodpecker.history[0].cycle} · {progress.woodpecker.history[0].accuracy}% in{' '}
                  {formatMs(progress.woodpecker.history[0].elapsedMs)}
                </div>
              )}
            </section>
          )}

          {/* Blunders Filter */}
          {sub === 'blunders' && (
            <div className="sv-chip-row">
              {(
                [
                  { id: 'all', label: `All (${BHARAT_BLUNDERS.length + progress.personalBlunders.length})` },
                  { id: 'due', label: 'Due' },
                  { id: 'bharat', label: `Bharat Blitz (${BHARAT_BLUNDERS.length})` },
                  { id: 'user', label: `Saved Games (${progress.personalBlunders.length})` },
                ] as const
              ).map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`sv-chip ${blunderFilter === c.id ? 'active' : ''}`}
                  onClick={() => {
                    setBlunderFilter(c.id);
                    setBlunderIndex(0);
                  }}
                >
                  {c.label}
                </button>
              ))}
            </div>
          )}

          {/* Empty Filter State */}
          {!activePuzzle ? (
            <section className="sv-card" style={{ textAlign: 'center', padding: 24 }}>
              <Check size={28} color="#67c491" style={{ marginBottom: 6 }} />
              <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>All caught up here!</div>
              <div className="sv-muted" style={{ fontSize: 12.5, marginBottom: 12 }}>
                No items match this filter right now. Switch back to All to keep sharpening.
              </div>
              <button
                type="button"
                className="sv-btn sv-btn-gold sv-btn-sm"
                onClick={() => {
                  setThemeFilter('all');
                  setBlunderFilter('all');
                }}
              >
                Show All Puzzles
              </button>
            </section>
          ) : (
            <>
              {/* Active Puzzle Header */}
              <section className="sv-card sv-col" style={{ gap: 6, padding: 12 }}>
                <div className="sv-row-between sv-wrap">
                  <div className="sv-row" style={{ gap: 6 }}>
                    <span className={`sv-badge ${CCT_STYLE[activePuzzle.cctCue] || 'sv-badge-gold'}`}>
                      {activePuzzle.cctCue}
                    </span>
                    <span className="sv-badge sv-badge-neutral sv-mono">
                      {getTurnFromFen(activePuzzle.fen) === 'w' ? 'White' : 'Black'} to move
                    </span>
                    <span className="sv-mono sv-dim" style={{ fontSize: 11.5 }}>
                      ~{activePuzzle.rating}
                    </span>
                  </div>
                  {(() => {
                    const sm2Key = `${sub === 'blunders' ? 'blunder' : 'puzzle'}:${activePuzzle.id}`;
                    const item = progress.sm2Queue[sm2Key];
                    return item ? (
                      <span className="sv-dim sv-mono" style={{ fontSize: 10.5 }}>
                        {getNextReviewLabel(item)}
                      </span>
                    ) : null;
                  })()}
                </div>

                <div className="sv-row-between">
                  <div style={{ fontSize: 14.5, fontWeight: 700, lineHeight: 1.25 }}>
                    {activePuzzle.title}
                  </div>
                  {activePuzzle.source === 'user_game' && (
                    <button
                      type="button"
                      className="sv-btn sv-btn-crimson sv-btn-sm"
                      style={{ minHeight: 30, padding: '0 8px' }}
                      onClick={() => {
                        onUpdateProgress((prev) => removePersonalBlunder(prev, activePuzzle.id));
                        onToast('Removed blunder', 'info');
                      }}
                      aria-label="Delete blunder"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>

                {/* Extra metadata for real Blitz / user blunders */}
                {sub === 'blunders' && (
                  <div className="sv-row sv-wrap" style={{ gap: 6, fontSize: 11.5 }}>
                    {activePuzzle.blunderMoveSan && (
                      <span className="sv-badge sv-badge-crimson sv-mono">
                        Played: {activePuzzle.blunderMoveSan}??
                      </span>
                    )}
                    {typeof activePuzzle.evalSwing === 'number' && (
                      <span className="sv-badge sv-badge-amber sv-mono">
                        Swing: -{(Math.abs(activePuzzle.evalSwing) / 100).toFixed(1)}
                      </span>
                    )}
                    {activePuzzle.moveNumber && (
                      <span className="sv-dim sv-mono">M{activePuzzle.moveNumber}</span>
                    )}
                    {activePuzzle.gameUrl && (
                      <a
                        href={activePuzzle.gameUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="sv-row"
                        style={{ color: 'var(--gold)', textDecoration: 'none', gap: 3, fontWeight: 600 }}
                      >
                        Game <ExternalLink size={11} />
                      </a>
                    )}
                  </div>
                )}
              </section>

              {/* Interactive Chessboard */}
              <div className={`sv-board-wrap ${pzShake ? 'sv-shake' : ''}`}>
                <ChessBoard
                  fen={pzFen || activePuzzle.fen}
                  orientation={pzFlipped ? 'b' : 'w'}
                  theme={progress.settings.boardTheme}
                  lastMove={pzLastMove}
                  arrows={pzArrows}
                  onMove={handlePuzzleMove}
                  showCoordinates={progress.settings.showCoordinates}
                  showLegalDots={progress.settings.showLegalDots}
                  interactive={pzStatus !== 'solved' && pzStatus !== 'revealed'}
                />
              </div>

              {/* Status Feedback Banners */}
              {pzStatus === 'wrong' && (
                <div className="sv-banner sv-banner-crimson sv-row-between">
                  <span>
                    Not quite — scan for <strong>{activePuzzle.cctCue}</strong> moves and retry!
                  </span>
                  <button
                    type="button"
                    className="sv-btn sv-btn-outline sv-btn-sm"
                    onClick={handleShowHint}
                  >
                    Hint
                  </button>
                </div>
              )}

              {pzHintShown && pzStatus !== 'solved' && (
                <div className="sv-banner sv-banner-gold">
                  <strong>Hint:</strong> {activePuzzle.hint}
                </div>
              )}

              {(pzStatus === 'solved' || pzStatus === 'revealed') && (
                <div
                  className={`sv-banner ${pzStatus === 'solved' ? 'sv-banner-emerald' : 'sv-banner-gold'} sv-col`}
                  style={{ gap: 8 }}
                >
                  <div className="sv-row-between">
                    <span style={{ fontWeight: 700 }}>
                      {pzStatus === 'solved'
                        ? pzWrongOnce
                          ? 'Solved! SM-2 queued for retry.'
                          : 'Brilliantly solved! +15 XP'
                        : 'Solution revealed'}
                    </span>
                    <span className="sv-mono" style={{ fontSize: 11.5 }}>
                      {uciToSan(activePuzzle.fen, activePuzzle.solution[0])}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, lineHeight: 1.45 }}>{activePuzzle.explanation}</div>
                  <div className="sv-row sv-wrap" style={{ gap: 6 }}>
                    {sub === 'tactics' && (
                      <button
                        type="button"
                        className={`sv-btn sv-btn-sm ${
                          dayPuzzleStreakIds.includes(activePuzzle.id)
                            ? 'sv-btn-emerald'
                            : 'sv-btn-ghost'
                        }`}
                        onClick={() => {
                          if (!dayPuzzleStreakIds.includes(activePuzzle.id)) {
                            setDayPuzzleStreakIds((arr) => [...arr, activePuzzle.id]);
                            onUpdateProgress((prev) => ({ ...prev, xp: prev.xp + 10 }));
                            onToast("Marked as Day's Puzzle! +10 XP", 'success');
                          }
                        }}
                      >
                        <BookmarkCheck size={13} />
                        {dayPuzzleStreakIds.includes(activePuzzle.id)
                          ? "Day's Puzzle ✓"
                          : "Mark Day's Puzzle"}
                      </button>
                    )}
                    <button
                      type="button"
                      className="sv-btn sv-btn-gold sv-btn-sm"
                      style={{ flex: 1 }}
                      onClick={handleNextPuzzle}
                    >
                      Next Puzzle
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </div>
              )}

              {/* Controls Bar */}
              <div className="sv-row" style={{ gap: 6 }}>
                <button
                  type="button"
                  className="sv-btn sv-btn-ghost sv-btn-sm"
                  onClick={handlePrevPuzzle}
                  aria-label="Previous puzzle"
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  className="sv-btn sv-btn-ghost sv-btn-sm"
                  onClick={handleShowHint}
                  disabled={pzStatus === 'solved'}
                >
                  <Lightbulb size={14} />
                  Hint
                </button>
                <button
                  type="button"
                  className="sv-btn sv-btn-ghost sv-btn-sm"
                  onClick={handleRevealSolution}
                  disabled={pzStatus === 'solved' || pzStatus === 'revealed'}
                >
                  <Eye size={14} />
                  Solve
                </button>
                <button
                  type="button"
                  className="sv-btn sv-btn-ghost sv-btn-sm"
                  onClick={() => setPzFlipped((f) => !f)}
                  aria-label="Flip board"
                >
                  <RotateCw size={14} />
                </button>
                <button
                  type="button"
                  className="sv-btn sv-btn-gold sv-btn-sm"
                  style={{ flex: 1 }}
                  onClick={handleNextPuzzle}
                >
                  Next
                  <ChevronRight size={15} />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* =========================================
          ENDGAMES LAB (20+ LIVE STOCKFISH DRILLS)
         ========================================= */}
      {sub === 'endgames' && (
        <div className="sv-col" style={{ gap: 10 }}>
          <div className="sv-chip-row">
            {ENDGAME_CATS.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`sv-chip ${egCat === c.id ? 'active' : ''}`}
                onClick={() => {
                  setEgCat(c.id);
                  const first = c.id === 'all' ? ENDGAMES[0] : ENDGAMES.find((e) => e.category === c.id);
                  if (first) setEgId(first.id);
                }}
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="sv-chip-row">
            {filteredEndgames.map((e) => {
              const won = progress.endgameMastery[e.id]?.won;
              return (
                <button
                  key={e.id}
                  type="button"
                  className={`sv-chip ${activeEndgame?.id === e.id ? 'active' : ''}`}
                  onClick={() => setEgId(e.id)}
                >
                  {won && <Check size={12} />}
                  {e.title}
                </button>
              );
            })}
          </div>

          {activeEndgame && (
            <>
              <section className="sv-card sv-col" style={{ gap: 6, padding: 12 }}>
                <div className="sv-row-between">
                  <div className="sv-row" style={{ gap: 6 }}>
                    <span
                      className={`sv-badge ${
                        activeEndgame.goal === 'win' ? 'sv-badge-emerald' : 'sv-badge-blue'
                      }`}
                    >
                      {activeEndgame.goal.toUpperCase()}
                    </span>
                    <span className="sv-badge sv-badge-neutral">
                      {'★'.repeat(activeEndgame.difficulty)}
                    </span>
                    <span className="sv-dim sv-mono" style={{ fontSize: 11 }}>
                      Move {egMovesPlayed}
                      {activeEndgame.maxMoves ? `/${activeEndgame.maxMoves}` : ''}
                    </span>
                  </div>
                  <span className="sv-dim" style={{ fontSize: 11 }}>
                    {egThinking ? 'Stockfish...' : `${activeEndgame.playerColor === 'w' ? 'White' : 'Black'}`}
                  </span>
                </div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>{activeEndgame.title}</div>
                <div className="sv-muted" style={{ fontSize: 12.5 }}>{activeEndgame.goalText}</div>
              </section>

              <div className="sv-board-frame">
                <div className="sv-eval-col">
                  <EvalBar evalCp={egEval} orientation="vertical" flipped={egFlipped} />
                </div>
                <div className="sv-board-wrap">
                  <ChessBoard
                    fen={egFen || activeEndgame.fen}
                    orientation={egFlipped ? 'b' : 'w'}
                    theme={progress.settings.boardTheme}
                    lastMove={egLastMove}
                    arrows={egArrows}
                    onMove={handleEndgameMove}
                    showCoordinates={progress.settings.showCoordinates}
                    showLegalDots={progress.settings.showLegalDots}
                    interactive={!egThinking && !egOutcome}
                  />
                </div>
              </div>

              {egOutcome && (
                <div className={`sv-banner sv-banner-${egOutcome.tone}`}>{egOutcome.text}</div>
              )}

              {egHintIdx >= 0 && (
                <div className="sv-banner sv-banner-gold" style={{ fontSize: 12.5 }}>
                  <strong>Rule:</strong> {activeEndgame.keyRule}
                  {activeEndgame.hints[egHintIdx] && (
                    <div style={{ marginTop: 4 }}>• {activeEndgame.hints[egHintIdx]}</div>
                  )}
                </div>
              )}

              <div className="sv-row" style={{ gap: 6 }}>
                <button
                  type="button"
                  className="sv-btn sv-btn-ghost sv-btn-sm"
                  onClick={() => {
                    const nextIdx = Math.min(activeEndgame.hints.length - 1, egHintIdx + 1);
                    setEgHintIdx(Math.max(0, nextIdx));
                    const best = activeEndgame.firstBestUci;
                    if (egMovesPlayed === 0 && best && best.length >= 4) {
                      setEgArrows([
                        ...(activeEndgame.arrows || []),
                        { from: best.slice(0, 2), to: best.slice(2, 4), color: 'green' },
                      ]);
                    }
                  }}
                >
                  <Lightbulb size={14} />
                  Hint
                </button>
                <button type="button" className="sv-btn sv-btn-ghost sv-btn-sm" onClick={handleEndgameReset}>
                  <RotateCcw size={14} />
                  Reset
                </button>
                <button
                  type="button"
                  className="sv-btn sv-btn-ghost sv-btn-sm"
                  onClick={() => setEgFlipped((f) => !f)}
                  aria-label="Flip board"
                >
                  <RotateCw size={14} />
                </button>
                <button
                  type="button"
                  className="sv-btn sv-btn-gold sv-btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => {
                    const idx = filteredEndgames.findIndex((e) => e.id === activeEndgame.id);
                    const next = filteredEndgames[(idx + 1) % filteredEndgames.length];
                    if (next) setEgId(next.id);
                  }}
                >
                  Next Drill
                  <ArrowRight size={13} />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* =========================================
          10+0 RAPID COACH BOT + CCT GUARDRAIL
         ========================================= */}
      {sub === 'coach' && (
        <div className="sv-col" style={{ gap: 10 }}>
          {!coachActive ? (
            <section className="sv-card-elevated sv-col" style={{ gap: 14 }}>
              <div className="sv-row-between">
                <div>
                  <div className="sv-section-title" style={{ color: 'var(--gold)' }}>
                    Human-Calibrated Sparring
                  </div>
                  <h2 className="sv-serif" style={{ fontSize: 22, margin: '2px 0 0' }}>
                    10+0 Coach Bot
                  </h2>
                </div>
                <span className="sv-badge sv-badge-emerald sv-mono" style={{ fontSize: 10.5 }}>
                  SF 18 NNUE
                </span>
              </div>

              <div className="sv-dim" style={{ fontSize: 12, lineHeight: 1.45, marginTop: -4 }}>
                Uses real opening theory + Stockfish 18 human-weighted replies calibrated to your chosen Elo, plus visual <strong style={{ color: '#67c491' }}>green</strong> / <strong style={{ color: '#eb7c74' }}>red</strong> coaching arrows.
              </div>

              <div className="sv-col" style={{ gap: 6 }}>
                <span className="sv-section-title">Play As</span>
                <div className="sv-seg">
                  {(
                    [
                      { id: 'w', label: 'White' },
                      { id: 'random', label: 'Random' },
                      { id: 'b', label: 'Black' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      className={`sv-seg-btn ${coachSetupSide === opt.id ? 'active' : ''}`}
                      onClick={() => setCoachSetupSide(opt.id)}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="sv-col" style={{ gap: 6 }}>
                <span className="sv-section-title">Bot Strength (Calibrated Elo)</span>
                <div className="sv-grid-4" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
                  {BOT_ELOS.map((elo) => (
                    <button
                      key={elo}
                      type="button"
                      className={`sv-chip sv-mono ${coachElo === elo ? 'active' : ''}`}
                      style={{ justifyContent: 'center', padding: '5px 4px' }}
                      onClick={() => setCoachElo(elo)}
                    >
                      {elo}
                    </button>
                  ))}
                </div>
              </div>

              <div
                className="sv-card-subtle sv-row-between"
                style={{ padding: '10px 12px' }}
              >
                <div style={{ paddingRight: 10 }}>
                  <div className="sv-row" style={{ gap: 5, fontSize: 13, fontWeight: 700 }}>
                    <Shield size={14} color="#67c491" />
                    CCT Anti-Blunder Guardrail
                  </div>
                  <div className="sv-dim" style={{ fontSize: 11.5 }}>
                    Draws red/green arrows when you hang a piece or miss mate.
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={progress.settings.cctGuardrail}
                  className={`sv-switch ${progress.settings.cctGuardrail ? 'on' : ''}`}
                  onClick={() =>
                    onUpdateProgress((prev) =>
                      updateSettings(prev, { cctGuardrail: !prev.settings.cctGuardrail })
                    )
                  }
                >
                  <span className="sv-switch-knob" />
                </button>
              </div>

              <button type="button" className="sv-btn sv-btn-gold" onClick={startCoachGame}>
                <Play size={16} />
                Start 10+0 Game vs {coachElo}
              </button>
            </section>
          ) : (
            <>
              <div className="sv-row-between" style={{ padding: '0 2px', marginBottom: -4 }}>
                <span className="sv-dim sv-mono" style={{ fontSize: 10.5 }}>
                  {coachThinking
                    ? `Bot (${coachElo}) thinking...`
                    : coachEngineStatus === 'stockfish18'
                      ? 'Engine: Stockfish 18 NNUE'
                      : coachEngineStatus === 'loading'
                        ? 'Warming up Stockfish 18...'
                        : 'Engine: Lite fallback'}
                </span>
                <span
                  className={`sv-badge sv-mono ${
                    coachEngineStatus === 'stockfish18'
                      ? 'sv-badge-emerald'
                      : coachEngineStatus === 'fallback'
                        ? 'sv-badge-amber'
                        : 'sv-badge-neutral'
                  }`}
                  style={{ fontSize: 10, padding: '2px 7px' }}
                >
                  {coachEngineStatus === 'stockfish18'
                    ? 'NNUE READY'
                    : coachEngineStatus === 'loading'
                      ? 'LOADING'
                      : coachEngineStatus === 'fallback'
                        ? 'LITE'
                        : 'READY'}
                </span>
              </div>

              {/* Unified 10+0 Rapid ClockBar with M10/M20/M30 Checkpoints */}
              <ClockBar
                whiteName={
                  coachPlayerColor === 'w'
                    ? progress.settings.username || 'You'
                    : `Coach Bot ${coachElo}`
                }
                blackName={
                  coachPlayerColor === 'b'
                    ? progress.settings.username || 'You'
                    : `Coach Bot ${coachElo}`
                }
                whiteRating={coachPlayerColor === 'w' ? 'Rapid' : coachElo}
                blackRating={coachPlayerColor === 'b' ? 'Rapid' : coachElo}
                whiteSec={coachWhiteSec}
                blackSec={coachBlackSec}
                activeTurn={coachGameOver ? null : coachChessRef.current.turn()}
                playerColor={coachPlayerColor}
                moveNumber={coachMoveNumber}
                isRapid10={true}
              />

              <div className="sv-board-frame">
                {coachShowEval && (
                  <div className="sv-eval-col">
                    <EvalBar
                      evalCp={coachEval}
                      orientation="vertical"
                      flipped={coachPlayerColor === 'b'}
                    />
                  </div>
                )}
                <div className="sv-board-wrap">
                  <ChessBoard
                    fen={coachFen}
                    orientation={coachPlayerColor}
                    theme={progress.settings.boardTheme}
                    lastMove={coachLastMove}
                    arrows={coachArrows}
                    onMove={handleCoachMove}
                    showCoordinates={progress.settings.showCoordinates}
                    showLegalDots={progress.settings.showLegalDots}
                    interactive={!coachThinking && !coachCheckingCct && !coachGameOver && !pendingCctMove}
                  />
                </div>
              </div>

              {coachCheckingCct && (
                <div className="sv-row sv-card-subtle sv-pulse" style={{ fontSize: 12, justifyContent: 'center' }}>
                  <ShieldAlert size={14} color="#d99b38" />
                  Stockfish 18 checking move safety...
                </div>
              )}

              {/* Amber Hang Check Modal Banner with Red + Green Visual Arrows */}
              {pendingCctMove && (
                <div className="sv-banner sv-banner-amber sv-col" style={{ gap: 8 }}>
                  <div className="sv-row-between">
                    <span className="sv-row" style={{ gap: 6, fontWeight: 700, fontSize: 13.5 }}>
                      <AlertTriangle size={16} color="#f0bf5d" />
                      Hang Check!
                    </span>
                    <span className="sv-badge sv-badge-crimson sv-mono">
                      -{(Math.abs(pendingCctMove.dropCp) / 100).toFixed(1)}
                    </span>
                  </div>
                  <div style={{ fontSize: 12.5, lineHeight: 1.4 }}>
                    <strong style={{ color: '#f3a19b' }}>{pendingCctMove.san}??</strong> {pendingCctMove.reason}
                  </div>
                  {pendingCctMove.bestSan && (
                    <div
                      style={{
                        fontSize: 12,
                        lineHeight: 1.38,
                        background: 'rgba(78,166,118,0.12)',
                        border: '1px solid rgba(78,166,118,0.32)',
                        borderRadius: 9,
                        padding: '7px 9px',
                      }}
                    >
                      <div className="sv-row" style={{ gap: 8, marginBottom: 2, fontSize: 11, fontWeight: 700 }}>
                        <span style={{ color: '#eb7c74' }}>● Red: Your move</span>
                        <span style={{ color: '#67c491' }}>● Green: Best ({pendingCctMove.bestSan})</span>
                      </div>
                      {pendingCctMove.bestTip && (
                        <div style={{ color: '#d7f3e2' }}>{pendingCctMove.bestTip}</div>
                      )}
                    </div>
                  )}
                  <div className="sv-row" style={{ gap: 6, flexWrap: 'wrap' }}>
                    {pendingCctMove.bestUci && pendingCctMove.bestUci.length >= 4 && (
                      <button
                        type="button"
                        className="sv-btn sv-btn-emerald sv-btn-sm"
                        style={{ flex: 1 }}
                        onClick={() => {
                          const uci = pendingCctMove.bestUci!;
                          commitCoachMove(
                            uci.slice(0, 2),
                            uci.slice(2, 4),
                            uci[4] || undefined
                          );
                        }}
                      >
                        Play {pendingCctMove.bestSan || 'Best'}
                      </button>
                    )}
                    <button
                      type="button"
                      className="sv-btn sv-btn-gold sv-btn-sm"
                      onClick={() => {
                        if (pendingCctMove.bestUci && pendingCctMove.bestUci.length >= 4) {
                          setCoachArrows([
                            {
                              from: pendingCctMove.bestUci.slice(0, 2),
                              to: pendingCctMove.bestUci.slice(2, 4),
                              color: 'green',
                            },
                          ]);
                        }
                        setPendingCctMove(null);
                        onToast('Green arrow shows the best move!', 'info');
                      }}
                    >
                      Reconsider
                    </button>
                    <button
                      type="button"
                      className="sv-btn sv-btn-ghost sv-btn-sm"
                      onClick={() =>
                        commitCoachMove(
                          pendingCctMove.from,
                          pendingCctMove.to,
                          pendingCctMove.promotion
                        )
                      }
                    >
                      Play Anyway
                    </button>
                  </div>
                </div>
              )}

              {/* On-demand Coach Hint Card (green arrow shown on board!) */}
              {coachHint && !pendingCctMove && !coachGameOver && (
                <div className="sv-banner sv-banner-emerald sv-col" style={{ gap: 7 }}>
                  <div className="sv-row-between">
                    <span className="sv-row" style={{ gap: 6, fontWeight: 700, fontSize: 13 }}>
                      <Lightbulb size={15} color="#8fe0b3" />
                      Coach Arrow: <span className="sv-mono">{coachHint.san}</span>
                    </span>
                    <button
                      type="button"
                      className="sv-btn sv-btn-emerald sv-btn-sm"
                      style={{ minHeight: 30, padding: '0 10px' }}
                      onClick={() =>
                        commitCoachMove(
                          coachHint.uci.slice(0, 2),
                          coachHint.uci.slice(2, 4),
                          coachHint.uci[4] || undefined
                        )
                      }
                    >
                      Play {coachHint.san}
                    </button>
                  </div>
                  <div style={{ fontSize: 12, lineHeight: 1.38 }}>{coachHint.tip}</div>
                </div>
              )}

              {coachGameOver && (
                <div className="sv-banner sv-banner-gold sv-col" style={{ gap: 8 }}>
                  <div style={{ fontWeight: 700, fontSize: 14 }}>{coachGameOver}</div>
                  <div className="sv-row" style={{ gap: 8 }}>
                    {onAnalyzePgn && coachHistory.length > 0 && (
                      <button
                        type="button"
                        className="sv-btn sv-btn-gold sv-btn-sm"
                        style={{ flex: 1 }}
                        onClick={() =>
                          onAnalyzePgn(buildCoachPgn(), coachPlayerColor, `Coach Bot (${coachElo})`)
                        }
                      >
                        <Cpu size={14} />
                        Analyze This Game
                      </button>
                    )}
                    <button
                      type="button"
                      className="sv-btn sv-btn-ghost sv-btn-sm"
                      onClick={() => {
                        clearCoachTimer();
                        setCoachActive(false);
                      }}
                    >
                      New Game
                    </button>
                  </div>
                </div>
              )}

              {/* Compact Move Strip */}
              {coachHistory.length > 0 && (
                <div className="sv-move-strip">
                  {coachHistory.map((item, i) => (
                    <span key={i} className="sv-move-pill">
                      {i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ` : ''}
                      {item.san}
                    </span>
                  ))}
                </div>
              )}

              {/* Game Controls */}
              <div className="sv-row" style={{ gap: 5, flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className="sv-btn sv-btn-gold sv-btn-sm"
                  onClick={handleCoachHint}
                  disabled={coachThinking || coachCheckingCct || coachHintLoading || Boolean(coachGameOver) || Boolean(pendingCctMove)}
                >
                  <Lightbulb size={13} />
                  {coachHintLoading ? '...' : 'Hint'}
                </button>
                <button
                  type="button"
                  className="sv-btn sv-btn-ghost sv-btn-sm"
                  onClick={handleCoachUndo}
                  disabled={coachThinking || coachHistory.length === 0}
                >
                  <Undo2 size={14} />
                  Undo
                </button>
                <button
                  type="button"
                  className={`sv-btn sv-btn-sm ${coachShowEval ? 'sv-btn-gold' : 'sv-btn-ghost'}`}
                  onClick={() => setCoachShowEval((v) => !v)}
                >
                  <Zap size={13} />
                  Eval
                </button>
                <button
                  type="button"
                  className={`sv-btn sv-btn-sm ${progress.settings.cctGuardrail ? 'sv-btn-emerald' : 'sv-btn-ghost'}`}
                  onClick={() =>
                    onUpdateProgress((prev) =>
                      updateSettings(prev, { cctGuardrail: !prev.settings.cctGuardrail })
                    )
                  }
                >
                  <Shield size={13} />
                  CCT
                </button>
                <button
                  type="button"
                  className="sv-btn sv-btn-crimson sv-btn-sm"
                  onClick={() => {
                    clearCoachTimer();
                    if (coachHistory.length >= 6) {
                      onUpdateProgress((prev) => recordCoachGameFinished(prev));
                      setCoachGameOver('Resigned — counted toward today’s 10+0 goal (+35 XP).');
                    } else {
                      setCoachGameOver('Resigned — review your moves below!');
                    }
                  }}
                  disabled={Boolean(coachGameOver)}
                >
                  Resign
                </button>
                <button
                  type="button"
                  className="sv-btn sv-btn-ghost sv-btn-sm"
                  style={{ flex: 1 }}
                  onClick={() => {
                    clearCoachTimer();
                    setCoachActive(false);
                  }}
                >
                  Setup
                </button>
              </div>
              {onAnalyzePgn && coachHistory.length >= 2 && !coachGameOver && (
                <button
                  type="button"
                  className="sv-btn sv-btn-outline sv-btn-sm"
                  style={{ width: '100%' }}
                  onClick={() =>
                    onAnalyzePgn(buildCoachPgn(), coachPlayerColor, `Coach Bot (${coachElo})`)
                  }
                >
                  <Sparkles size={13} />
                  Analyze This Game with Stockfish
                </button>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
