import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BookmarkPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Cpu,
  DownloadCloud,
  ExternalLink,
  FileCode2,
  RotateCw,
  ShieldAlert,
  Sparkles,
  X,
} from 'lucide-react';
import type { ViewCommonProps } from '../App';
import type {
  AnalyzedGame,
  AppTab,
  MoveAnalysis,
  MoveLabel,
  OpeningStatRow,
  PieceColor,
  Puzzle,
  SquareArrow,
} from '../lib/types';
import { BHARAT_REPORT } from '../data/bharatReport';
import {
  analyzeGameWithStockfish,
  fetchChessComGames,
  parsePgnMetadataAndClocks,
} from '../lib/chesscom';
import { addPersonalBlunder, saveGameAnalysis } from '../lib/storage';
import { playSuccessSound, triggerHaptic } from '../lib/audio';
import ChessBoard from '../components/ChessBoard';
import EvalBar from '../components/EvalBar';

type AnalyzeSub = 'diagnostic' | 'import' | 'review';

interface RawGameCandidate {
  id: string;
  url?: string;
  source: 'chesscom_blitz' | 'chesscom_rapid' | 'pgn';
  date: string;
  whiteName: string;
  whiteRating: number;
  blackName: string;
  blackRating: number;
  playerColor: PieceColor;
  result: 'win' | 'loss' | 'draw';
  resultReason: string;
  openingName: string;
  eco?: string;
  timeControl: string;
  pgn: string;
}

interface AnalyzeViewProps extends ViewCommonProps {
  pendingPgn?: { pgn: string; color: PieceColor; title?: string } | null;
  onClearPendingPgn?: () => void;
}

const LABEL_BADGE: Record<MoveLabel, { text: string; cls: string }> = {
  best: { text: 'BEST', cls: 'sv-badge-emerald' },
  excellent: { text: 'EXCELLENT', cls: 'sv-badge-emerald' },
  good: { text: 'GOOD', cls: 'sv-badge-blue' },
  inaccuracy: { text: 'INACCURACY', cls: 'sv-badge-amber' },
  mistake: { text: 'MISTAKE', cls: 'sv-badge-amber' },
  blunder: { text: 'BLUNDER', cls: 'sv-badge-crimson' },
  missed_mate: { text: 'MISSED MATE', cls: 'sv-badge-crimson' },
};

function fmtClock(sec?: number | null): string {
  if (typeof sec !== 'number' || !Number.isFinite(sec)) return '—';
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

function fmtEval(cp: number, mate?: number | null): string {
  if (typeof mate === 'number' && mate !== 0) return `M${Math.abs(mate)}`;
  const val = cp / 100;
  return `${val >= 0 ? '+' : ''}${val.toFixed(1)}`;
}

function parseTargetRoute(route: string): { tab: AppTab; sub?: string; id?: string } {
  const parts = route.split('/').filter(Boolean);
  const tab = (['today', 'train', 'openings', 'analyze', 'book'].includes(parts[0])
    ? parts[0]
    : 'train') as AppTab;
  return { tab, sub: parts[1], id: parts[2] };
}

function OpeningBars({ title, rows }: { title: string; rows: OpeningStatRow[] }) {
  const sorted = useMemo(
    () => [...rows].sort((a, b) => b.games - a.games).slice(0, 8),
    [rows]
  );
  return (
    <section className="sv-card sv-col" style={{ gap: 9 }}>
      <div className="sv-row-between">
        <span className="sv-section-title">{title}</span>
        <span className="sv-dim" style={{ fontSize: 10.5 }}>Win Rate (Blitz)</span>
      </div>
      <div className="sv-col" style={{ gap: 8 }}>
        {sorted.map((row) => {
          const wr = Math.round(row.winRate);
          const color = wr >= 55 ? '#4ea676' : wr >= 42 ? '#e2a93b' : '#d65a52';
          return (
            <div key={row.name} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <div className="sv-row-between" style={{ fontSize: 12 }}>
                <span style={{ fontWeight: 600, color: 'var(--text-1)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '64%' }}>
                  {row.name}
                </span>
                <span className="sv-mono" style={{ fontSize: 11.5, color }}>
                  <strong>{wr}%</strong>{' '}
                  <span className="sv-dim">({row.wins}-{row.losses}-{row.draws})</span>
                </span>
              </div>
              <div className="sv-progress-track" style={{ height: 7 }}>
                <div
                  className="sv-progress-fill"
                  style={{ width: `${Math.max(4, Math.min(100, wr))}%`, background: color }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

function EvalSwingChart({
  moves,
  activePly,
  onSelectPly,
}: {
  moves: MoveAnalysis[];
  activePly: number;
  onSelectPly: (ply: number) => void;
}) {
  const W = 340;
  const H = 92;
  const clamp = (v: number) => Math.max(-1000, Math.min(1000, v));

  const points = useMemo(() => {
    const arr = [{ ply: 0, cp: 20, label: 'good' as MoveLabel }];
    for (const m of moves) {
      arr.push({ ply: m.ply, cp: clamp(m.evalAfterCp), label: m.label });
    }
    return arr;
  }, [moves]);

  const xOf = (i: number) => (points.length <= 1 ? W / 2 : (i / (points.length - 1)) * (W - 12) + 6);
  const yOf = (cp: number) => H / 2 - (cp / 1000) * (H / 2 - 8);

  const linePath = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${xOf(i).toFixed(1)},${yOf(p.cp).toFixed(1)}`)
    .join(' ');

  const areaPath = `${linePath} L${xOf(points.length - 1).toFixed(1)},${H / 2} L${xOf(0).toFixed(1)},${H / 2} Z`;
  const activeIdx = Math.max(0, Math.min(points.length - 1, activePly));

  return (
    <div
      style={{
        background: 'var(--bg-0)',
        border: '1px solid var(--border)',
        borderRadius: 12,
        padding: '8px 6px 4px',
      }}
    >
      <div className="sv-row-between" style={{ padding: '0 6px 4px', fontSize: 10 }}>
        <span className="sv-dim">EVAL SWING (TAP TO JUMP)</span>
        <span className="sv-dim sv-mono">White ↑ · Black ↓</span>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        style={{ width: '100%', height: 92, display: 'block', touchAction: 'manipulation', cursor: 'pointer' }}
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const rel = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          const idx = Math.round(rel * (points.length - 1));
          onSelectPly(points[idx]?.ply ?? 0);
        }}
      >
        {/* Zero line */}
        <line x1={0} y1={H / 2} x2={W} y2={H / 2} stroke="rgba(255,244,224,0.18)" strokeDasharray="3 3" strokeWidth={1} />
        <path d={areaPath} fill="rgba(217,155,56,0.15)" />
        <path d={linePath} fill="none" stroke="#d99b38" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

        {/* Blunder / Mistake markers */}
        {points.map((p, i) => {
          if (p.label !== 'blunder' && p.label !== 'missed_mate' && p.label !== 'mistake') return null;
          const color = p.label === 'mistake' ? '#e2a93b' : '#d65a52';
          return (
            <circle
              key={p.ply}
              cx={xOf(i)}
              cy={yOf(p.cp)}
              r={p.label === 'mistake' ? 2.8 : 3.6}
              fill={color}
              stroke="#0e1012"
              strokeWidth={1}
            />
          );
        })}

        {/* Active ply marker */}
        <line
          x1={xOf(activeIdx)}
          y1={4}
          x2={xOf(activeIdx)}
          y2={H - 4}
          stroke="#f5f1e8"
          strokeWidth={1.2}
          strokeOpacity={0.75}
        />
        <circle
          cx={xOf(activeIdx)}
          cy={yOf(points[activeIdx]?.cp ?? 0)}
          r={4.5}
          fill="#f5f1e8"
          stroke="#d99b38"
          strokeWidth={2}
        />
      </svg>
    </div>
  );
}

export default function AnalyzeView({
  progress,
  onUpdateProgress,
  onNavigate,
  onToast,
  intent,
  pendingPgn,
  onClearPendingPgn,
}: AnalyzeViewProps) {
  const [sub, setSub] = useState<AnalyzeSub>('diagnostic');
  const [username, setUsername] = useState(progress.settings.username || 'bharatschess');
  const [importMode, setImportMode] = useState<'blitz' | 'rapid'>('blitz');
  const [fetching, setFetching] = useState(false);
  const [fetchedGames, setFetchedGames] = useState<RawGameCandidate[]>([]);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // PGN modal
  const [showPgnModal, setShowPgnModal] = useState(false);
  const [pgnText, setPgnText] = useState('');
  const [pgnColor, setPgnColor] = useState<PieceColor>('w');

  // Review state
  const [rawGame, setRawGame] = useState<RawGameCandidate | null>(null);
  const [analyzedGame, setAnalyzedGame] = useState<AnalyzedGame | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeDepth, setAnalyzeDepth] = useState(11);
  const [progressPct, setProgressPct] = useState(0);
  const [progressLabel, setProgressLabel] = useState('');
  const [reviewPly, setReviewPly] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const mountedRef = useRef(true);
  const lastIntentNonce = useRef<number | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!intent || intent.nonce === lastIntentNonce.current) return;
    lastIntentNonce.current = intent.nonce;
    if (intent.sub === 'diagnostic' || intent.sub === 'import' || intent.sub === 'review') {
      setSub(intent.sub);
    }
  }, [intent]);

  // Consume pending PGN sent from Coach Bot / Spar
  useEffect(() => {
    if (!pendingPgn) return;
    const candidate = buildCandidateFromPgn(pendingPgn.pgn, pendingPgn.color, pendingPgn.title);
    setRawGame(candidate);
    setAnalyzedGame(null);
    setReviewPly(0);
    setFlipped(pendingPgn.color === 'b');
    setSub('review');
    onClearPendingPgn?.();
    onToast('Game loaded — tap Run Stockfish Analysis', 'info');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pendingPgn]);

  const s = BHARAT_REPORT.blitzSummary;
  const totalLosses = Math.max(1, s.losses);
  const cmPct = ((s.checkmateLosses / totalLosses) * 100).toFixed(1);
  const shortPct = ((s.shortLossesLe20 / totalLosses) * 100).toFixed(1);
  const longPct = ((s.longLossesGe40 / totalLosses) * 100).toFixed(1);
  const timeoutPct = ((s.timeoutLosses / totalLosses) * 100).toFixed(1);

  const phaseTotal = Math.max(
    1,
    s.phaseLosses.openingLe12 +
      s.phaseLosses.earlyMid13to22 +
      s.phaseLosses.mid23to39 +
      s.phaseLosses.endgameGe40
  );

  function buildCandidateFromPgn(pgn: string, color: PieceColor, title?: string): RawGameCandidate {
    const meta = parsePgnMetadataAndClocks(pgn);
    const resStr = meta.resultHeader || '*';
    let result: 'win' | 'loss' | 'draw' = 'draw';
    if (resStr === '1-0') result = color === 'w' ? 'win' : 'loss';
    else if (resStr === '0-1') result = color === 'b' ? 'win' : 'loss';
    return {
      id: `pgn-${Date.now()}`,
      source: 'pgn',
      date: meta.date || new Date().toISOString().slice(0, 10),
      whiteName: meta.whiteName || (color === 'w' ? progress.settings.username || 'You' : 'Opponent'),
      whiteRating: meta.whiteRating || 1157,
      blackName: meta.blackName || (color === 'b' ? progress.settings.username || 'You' : 'Opponent'),
      blackRating: meta.blackRating || 1200,
      playerColor: color,
      result,
      resultReason: resStr === '*' ? 'Finished' : resStr,
      openingName: title || meta.openingName || 'Custom PGN Game',
      eco: meta.eco,
      timeControl: meta.timeControl || '600',
      pgn,
    };
  }

  const handleFetchGames = async () => {
    const clean = username.trim().toLowerCase();
    if (!clean) {
      onToast('Enter a Chess.com username', 'warning');
      return;
    }
    setFetching(true);
    setFetchError(null);
    try {
      const games = await fetchChessComGames(clean, importMode, 15);
      // Double defensive guard: never allow bullet games into UI
      const filtered: RawGameCandidate[] = games
        .filter((g) => g.timeClass === importMode)
        .map((g) => ({ ...g }));
      setFetchedGames(filtered);
      if (filtered.length === 0) {
        setFetchError(`No recent ${importMode} games found for "${clean}".`);
      } else {
        onToast(`Loaded ${filtered.length} ${importMode} games (no bullet)`, 'success');
      }
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : 'Failed to reach Chess.com public API.');
    } finally {
      setFetching(false);
    }
  };

  const handleLoadPgn = () => {
    const trimmed = pgnText.trim();
    if (!trimmed) {
      onToast('Paste a valid PGN first', 'warning');
      return;
    }
    try {
      const test = new Chess();
      test.loadPgn(trimmed);
      if (test.history().length === 0) throw new Error('No moves found');
    } catch {
      onToast('Could not parse PGN moves. Check formatting.', 'error');
      return;
    }
    const candidate = buildCandidateFromPgn(trimmed, pgnColor);
    setRawGame(candidate);
    setAnalyzedGame(null);
    setReviewPly(0);
    setFlipped(pgnColor === 'b');
    setShowPgnModal(false);
    setPgnText('');
    setSub('review');
  };

  const handleOpenRawGame = (g: RawGameCandidate) => {
    setRawGame(g);
    setAnalyzedGame(null);
    setReviewPly(0);
    setFlipped(g.playerColor === 'b');
    setSub('review');
  };

  const handleRunStockfish = async () => {
    if (!rawGame || analyzing) return;
    setAnalyzing(true);
    setProgressPct(2);
    setProgressLabel('Booting Stockfish WASM...');
    try {
      const result = await analyzeGameWithStockfish(
        rawGame,
        (pct: number, status: string) => {
          if (!mountedRef.current) return;
          setProgressPct(pct);
          setProgressLabel(status);
        },
        analyzeDepth
      );
      if (!mountedRef.current) return;
      setAnalyzedGame(result);
      setReviewPly(0);
      setFlipped(result.playerColor === 'b');
      onUpdateProgress((prev) => saveGameAnalysis(prev, result));
      playSuccessSound();
      triggerHaptic('medium');
      onToast(`Analysis complete — ${Math.round(result.accuracy)}% accuracy!`, 'success');
    } catch (err) {
      if (mountedRef.current) {
        onToast(err instanceof Error ? err.message : 'Stockfish analysis failed', 'error');
      }
    } finally {
      if (mountedRef.current) {
        setAnalyzing(false);
        setProgressLabel('');
      }
    }
  };

  const currentMove: MoveAnalysis | null = useMemo(() => {
    if (!analyzedGame || reviewPly <= 0) return null;
    return analyzedGame.moves[reviewPly - 1] || null;
  }, [analyzedGame, reviewPly]);

  const currentFen = useMemo(() => {
    if (!analyzedGame) return new Chess().fen();
    if (reviewPly <= 0) {
      return analyzedGame.moves[0]?.fenBefore || new Chess().fen();
    }
    return analyzedGame.moves[reviewPly - 1]?.fenAfter || new Chess().fen();
  }, [analyzedGame, reviewPly]);

  const reviewArrows: SquareArrow[] = useMemo(() => {
    if (!currentMove) return [];
    const arr: SquareArrow[] = [];
    if (
      currentMove.bestMoveUci &&
      currentMove.bestMoveUci.length >= 4 &&
      currentMove.bestMoveUci.slice(0, 4) !== currentMove.uci.slice(0, 4)
    ) {
      arr.push({
        from: currentMove.bestMoveUci.slice(0, 2),
        to: currentMove.bestMoveUci.slice(2, 4),
        color: 'green',
      });
    }
    if (currentMove.label === 'blunder' || currentMove.label === 'missed_mate') {
      arr.push({
        from: currentMove.uci.slice(0, 2),
        to: currentMove.uci.slice(2, 4),
        color: 'red',
      });
    }
    return arr;
  }, [currentMove]);

  const isAlreadySavedBlunder = useMemo(() => {
    if (!currentMove || !analyzedGame) return false;
    const id = `usr-${analyzedGame.id}-p${currentMove.ply}`;
    return progress.personalBlunders.some((b) => b.id === id);
  }, [currentMove, analyzedGame, progress.personalBlunders]);

  const handleSaveToBlunders = () => {
    if (!currentMove || !analyzedGame || !currentMove.bestMoveUci) return;
    const id = `usr-${analyzedGame.id}-p${currentMove.ply}`;
    if (isAlreadySavedBlunder) {
      onToast('Already in My Blunders', 'info');
      return;
    }
    const puzzle: Puzzle = {
      id,
      title: `Move ${currentMove.moveNumber}: ${analyzedGame.openingName}`,
      fen: currentMove.fenBefore,
      solution: [currentMove.bestMoveUci],
      rating: 1150,
      themes: ['personal', 'blunderspot'],
      cctCue: currentMove.label === 'missed_mate' ? 'Check' : 'Safety',
      explanation: `You played ${currentMove.san} (${(currentMove.cpLoss / 100).toFixed(1)} pawn drop). Best was ${currentMove.bestMoveSan}.`,
      hint: `Look closer at Checks, Captures & Threats before moving ${currentMove.san.replace(/[+#x]/g, '')}.`,
      source: 'user_game',
      gameUrl: analyzedGame.url,
      moveNumber: currentMove.moveNumber,
      evalSwing: currentMove.cpLoss,
      blunderMoveSan: currentMove.san,
      playedOn: analyzedGame.date,
    };
    onUpdateProgress((prev) => addPersonalBlunder(prev, puzzle));
    playSuccessSound();
    triggerHaptic('medium');
    onToast('Saved to My Blunders + SM-2 Queue!', 'success');
  };

  return (
    <div className="sv-page">
      {/* Sub-navigation */}
      <div className="sv-seg" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={sub === 'diagnostic'}
          className={`sv-seg-btn ${sub === 'diagnostic' ? 'active' : ''}`}
          onClick={() => setSub('diagnostic')}
        >
          <Activity size={13} />
          Diagnostic
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={sub === 'import'}
          className={`sv-seg-btn ${sub === 'import' ? 'active' : ''}`}
          onClick={() => setSub('import')}
        >
          <DownloadCloud size={13} />
          Import
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={sub === 'review'}
          className={`sv-seg-btn ${sub === 'review' ? 'active' : ''}`}
          onClick={() => setSub('review')}
        >
          <Cpu size={13} />
          Review
          {analyzedGame ? ' ●' : ''}
        </button>
      </div>

      {/* 1. PRE-LOADED BLITZ DIAGNOSTIC */}
      {sub === 'diagnostic' && (
        <>
          <section className="sv-card-elevated sv-col" style={{ gap: 10 }}>
            <div className="sv-row-between">
              <span className="sv-badge sv-badge-gold">
                {s.gamesAnalyzed} Blitz Games · Zero Bullet
              </span>
              <span className="sv-mono sv-dim" style={{ fontSize: 11 }}>
                {Math.round(s.winRate)}% WR
              </span>
            </div>
            <div>
              <h1 className="sv-serif" style={{ fontSize: 22, margin: '0 0 4px' }}>
                {BHARAT_REPORT.username}&apos;s Real Leak Report
              </h1>
              <p className="sv-muted" style={{ fontSize: 12.5, lineHeight: 1.45, margin: 0 }}>
                {s.wins}W · {s.losses}L · {s.draws}D — strictly Blitz chess (bullet permanently excluded).
                Peak Tactics <strong style={{ color: '#67c491' }}>{BHARAT_REPORT.stats.tacticsHighest}</strong> proves 1500 Rapid is realistic once blunders &amp; clock habits tighten.
              </p>
            </div>
            <div className="sv-grid-2">
              <div className="sv-card-subtle" style={{ padding: 10 }}>
                <div className="sv-mono" style={{ fontSize: 22, fontWeight: 700, color: '#eb7c74' }}>
                  {cmPct}%
                </div>
                <div style={{ fontSize: 11.5, fontWeight: 600 }}>Checkmate Losses</div>
                <div className="sv-dim sv-mono" style={{ fontSize: 10.5 }}>
                  {s.checkmateLosses} / {s.losses} losses
                </div>
              </div>
              <div className="sv-card-subtle" style={{ padding: 10 }}>
                <div className="sv-mono" style={{ fontSize: 22, fontWeight: 700, color: '#f0bf5d' }}>
                  {shortPct}%
                </div>
                <div style={{ fontSize: 11.5, fontWeight: 600 }}>≤20-Move Collapse</div>
                <div className="sv-dim sv-mono" style={{ fontSize: 10.5 }}>
                  {s.shortLossesLe20} / {s.losses} losses
                </div>
              </div>
              <div className="sv-card-subtle" style={{ padding: 10 }}>
                <div className="sv-mono" style={{ fontSize: 22, fontWeight: 700, color: '#84afe6' }}>
                  {longPct}%
                </div>
                <div style={{ fontSize: 11.5, fontWeight: 600 }}>≥40-Move Endgames</div>
                <div className="sv-dim sv-mono" style={{ fontSize: 10.5 }}>
                  {s.longLossesGe40} / {s.losses} losses
                </div>
              </div>
              <div className="sv-card-subtle" style={{ padding: 10 }}>
                <div className="sv-mono" style={{ fontSize: 22, fontWeight: 700, color: '#d4ccc0' }}>
                  {timeoutPct}%
                </div>
                <div style={{ fontSize: 11.5, fontWeight: 600 }}>Timeouts</div>
                <div className="sv-dim sv-mono" style={{ fontSize: 10.5 }}>
                  {s.timeoutLosses} / {s.losses} losses
                </div>
              </div>
            </div>
          </section>

          {/* Accuracy Gap */}
          <section className="sv-card sv-col" style={{ gap: 9 }}>
            <div className="sv-row-between">
              <span className="sv-section-title">Accuracy Gap → 1500 Target</span>
              <span className="sv-badge sv-badge-emerald sv-mono">Goal 80%+</span>
            </div>
            {[
              { label: 'White Avg Accuracy', val: s.avgAccWhite ?? 66.6 },
              { label: 'Black Avg Accuracy', val: s.avgAccBlack ?? 68.7 },
            ].map((row) => (
              <div key={row.label} className="sv-col" style={{ gap: 4 }}>
                <div className="sv-row-between" style={{ fontSize: 12 }}>
                  <span>{row.label}</span>
                  <span className="sv-mono">
                    <strong style={{ color: '#d99b38' }}>{row.val.toFixed(1)}%</strong>
                    <span className="sv-dim"> → 80%+</span>
                  </span>
                </div>
                <div className="sv-progress-track" style={{ height: 8 }}>
                  <div
                    className="sv-progress-fill"
                    style={{ width: `${Math.min(100, row.val)}%`, background: '#d99b38' }}
                  />
                  <div
                    title="80% target"
                    style={{
                      position: 'absolute',
                      left: '80%',
                      top: 0,
                      bottom: 0,
                      width: 2,
                      background: '#4ea676',
                    }}
                  />
                </div>
              </div>
            ))}
          </section>

          {/* Phase Losses */}
          <section className="sv-card sv-col" style={{ gap: 8 }}>
            <div className="sv-section-title">When Games Are Lost</div>
            <div style={{ display: 'flex', height: 14, borderRadius: 999, overflow: 'hidden', gap: 2 }}>
              <div style={{ width: `${(s.phaseLosses.openingLe12 / phaseTotal) * 100}%`, background: '#d65a52' }} />
              <div style={{ width: `${(s.phaseLosses.earlyMid13to22 / phaseTotal) * 100}%`, background: '#e2a93b' }} />
              <div style={{ width: `${(s.phaseLosses.mid23to39 / phaseTotal) * 100}%`, background: '#d99b38' }} />
              <div style={{ width: `${(s.phaseLosses.endgameGe40 / phaseTotal) * 100}%`, background: '#5f8fcf' }} />
            </div>
            <div className="sv-grid-4" style={{ fontSize: 10.5, textAlign: 'center' }}>
              <div><span style={{ color: '#eb7c74' }}>●</span> ≤12: <strong>{s.phaseLosses.openingLe12}</strong></div>
              <div><span style={{ color: '#f0bf5d' }}>●</span> 13–22: <strong>{s.phaseLosses.earlyMid13to22}</strong></div>
              <div><span style={{ color: '#d99b38' }}>●</span> 23–39: <strong>{s.phaseLosses.mid23to39}</strong></div>
              <div><span style={{ color: '#84afe6' }}>●</span> 40+: <strong>{s.phaseLosses.endgameGe40}</strong></div>
            </div>
          </section>

          {/* Opening Win Rates */}
          <OpeningBars title="White Openings (Real Blitz Data)" rows={BHARAT_REPORT.openingsWhite} />
          <OpeningBars title="Black Openings (Caro-Kann Weapon vs QGD Leak)" rows={BHARAT_REPORT.openingsBlack} />

          {/* Top Leaks Action Cards */}
          <section className="sv-card sv-col" style={{ gap: 8 }}>
            <div className="sv-section-title">Top Leaks &amp; Instant Fixes</div>
            {BHARAT_REPORT.topLeaks.map((leak) => {
              const target = parseTargetRoute(leak.targetRoute);
              return (
                <div key={leak.title} className="sv-card-subtle sv-col" style={{ gap: 6 }}>
                  <div className="sv-row-between">
                    <span style={{ fontSize: 13, fontWeight: 700 }}>{leak.title}</span>
                    <span className="sv-badge sv-badge-crimson sv-mono">{leak.metric}</span>
                  </div>
                  <div className="sv-muted" style={{ fontSize: 12, lineHeight: 1.4 }}>{leak.fix}</div>
                  <button
                    type="button"
                    className="sv-btn sv-btn-ghost sv-btn-sm"
                    style={{ alignSelf: 'flex-start' }}
                    onClick={() => onNavigate(target.tab, target.sub, target.id)}
                  >
                    Fix This Now
                    <ArrowRight size={12} />
                  </button>
                </div>
              );
            })}
          </section>

          {/* Coach Diagnosis */}
          <section className="sv-card sv-col" style={{ gap: 7 }}>
            <div className="sv-section-title">Coach Diagnosis</div>
            {BHARAT_REPORT.coachDiagnosis.map((line, i) => (
              <div key={i} style={{ fontSize: 12.5, lineHeight: 1.48, color: 'var(--text-2)' }}>
                <strong style={{ color: 'var(--gold)' }}>→</strong> {line}
              </div>
            ))}
          </section>

          {/* Sample Checkmate Losses */}
          {BHARAT_REPORT.sampleCheckmateLossUrls.length > 0 && (
            <section className="sv-card sv-col" style={{ gap: 7 }}>
              <div className="sv-section-title">Sample Checkmate Losses (Review Tape)</div>
              {BHARAT_REPORT.sampleCheckmateLossUrls.slice(0, 6).map((g) => (
                <a
                  key={g.url}
                  href={g.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="sv-card-subtle sv-row-between"
                  style={{ textDecoration: 'none', color: 'var(--text-1)', padding: '8px 10px' }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 600 }}>
                      [{g.color.toUpperCase()}] {g.opening}
                    </div>
                    <div className="sv-dim sv-mono" style={{ fontSize: 10.5 }}>
                      {g.moves} moves · vs {g.opponentRating} · {g.result}
                    </div>
                  </div>
                  <ExternalLink size={13} color="#d99b38" />
                </a>
              ))}
            </section>
          )}
        </>
      )}

      {/* 2. LIVE IMPORT */}
      {sub === 'import' && (
        <div className="sv-col" style={{ gap: 10 }}>
          <section className="sv-card sv-col" style={{ gap: 10 }}>
            <div className="sv-row-between">
              <div className="sv-serif" style={{ fontSize: 19, fontWeight: 700 }}>Import Games</div>
              <span className="sv-badge sv-badge-crimson">Zero Bullet</span>
            </div>

            <div className="sv-seg">
              <button
                type="button"
                className={`sv-seg-btn ${importMode === 'blitz' ? 'active' : ''}`}
                onClick={() => setImportMode('blitz')}
              >
                Blitz Only (Default)
              </button>
              <button
                type="button"
                className={`sv-seg-btn ${importMode === 'rapid' ? 'active' : ''}`}
                onClick={() => setImportMode('rapid')}
              >
                Rapid (10+0 Climb)
              </button>
            </div>

            <div className="sv-row" style={{ gap: 8 }}>
              <input
                type="text"
                className="sv-input sv-mono"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Chess.com username"
              />
              <button
                type="button"
                className="sv-btn sv-btn-gold"
                onClick={handleFetchGames}
                disabled={fetching}
                style={{ flexShrink: 0 }}
              >
                {fetching ? 'Fetching...' : 'Fetch'}
              </button>
            </div>

            <button
              type="button"
              className="sv-btn sv-btn-ghost sv-btn-sm"
              style={{ width: '100%' }}
              onClick={() => setShowPgnModal(true)}
            >
              <FileCode2 size={15} />
              Paste Any PGN Manually
            </button>

            {fetchError && (
              <div className="sv-banner sv-banner-crimson">{fetchError}</div>
            )}
          </section>

          {fetchedGames.length > 0 && (
            <section className="sv-card sv-col" style={{ gap: 8 }}>
              <div className="sv-section-title">
                Recent {importMode === 'blitz' ? 'Blitz' : 'Rapid'} Games ({fetchedGames.length})
              </div>
              {fetchedGames.map((g) => (
                <div key={g.id} className="sv-card-subtle sv-row-between" style={{ gap: 8 }}>
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="sv-row" style={{ gap: 6, marginBottom: 2 }}>
                      <span
                        className={`sv-badge ${
                          g.result === 'win'
                            ? 'sv-badge-emerald'
                            : g.result === 'loss'
                              ? 'sv-badge-crimson'
                              : 'sv-badge-neutral'
                        }`}
                        style={{ fontSize: 10 }}
                      >
                        {g.result.toUpperCase()}
                      </span>
                      <span className="sv-dim sv-mono" style={{ fontSize: 10.5 }}>
                        {g.timeControl} · {g.date}
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: 12.5,
                        fontWeight: 600,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {g.playerColor === 'w' ? `vs ${g.blackName} (${g.blackRating})` : `vs ${g.whiteName} (${g.whiteRating})`}
                    </div>
                    <div className="sv-dim" style={{ fontSize: 11, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {g.openingName}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="sv-btn sv-btn-gold sv-btn-sm"
                    onClick={() => handleOpenRawGame(g)}
                  >
                    Analyze
                  </button>
                </div>
              ))}
            </section>
          )}

          {progress.savedAnalyses.length > 0 && (
            <section className="sv-card sv-col" style={{ gap: 8 }}>
              <div className="sv-section-title">
                Saved Offline Analyses ({progress.savedAnalyses.length})
              </div>
              {progress.savedAnalyses.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className="sv-card-subtle sv-row-between"
                  style={{ textAlign: 'left', cursor: 'pointer', width: '100%' }}
                  onClick={() => {
                    setAnalyzedGame(g);
                    setRawGame(null);
                    setReviewPly(0);
                    setFlipped(g.playerColor === 'b');
                    setSub('review');
                  }}
                >
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-1)' }}>
                      {g.openingName}
                    </div>
                    <div className="sv-dim sv-mono" style={{ fontSize: 10.5 }}>
                      {Math.round(g.accuracy)}% acc · {g.blunders}?? {g.mistakes}? · {g.date}
                    </div>
                  </div>
                  <ArrowRight size={14} color="#d99b38" />
                </button>
              ))}
            </section>
          )}
        </div>
      )}

      {/* 3. REVIEW PLAYER */}
      {sub === 'review' && (
        <div className="sv-col" style={{ gap: 10 }}>
          {!rawGame && !analyzedGame && (
            <section className="sv-card" style={{ textAlign: 'center', padding: 24 }}>
              <Cpu size={28} color="#d99b38" style={{ marginBottom: 8 }} />
              <div className="sv-serif" style={{ fontSize: 19, marginBottom: 6 }}>
                In-Browser Stockfish Review
              </div>
              <p className="sv-muted" style={{ fontSize: 13, margin: '0 auto 14px', maxWidth: 300 }}>
                Import a recent Blitz/Rapid game or paste any PGN to get move-by-move accuracy, eval swings, best-move arrows, and 1-tap blunder saving.
              </p>
              <div className="sv-row" style={{ justifyContent: 'center', gap: 8 }}>
                <button type="button" className="sv-btn sv-btn-gold sv-btn-sm" onClick={() => setSub('import')}>
                  Import Games
                </button>
                <button type="button" className="sv-btn sv-btn-ghost sv-btn-sm" onClick={() => setShowPgnModal(true)}>
                  Paste PGN
                </button>
              </div>
            </section>
          )}

          {/* Ready to Analyze Raw Game */}
          {rawGame && !analyzedGame && (
            <section className="sv-card-elevated sv-col" style={{ gap: 10 }}>
              <div className="sv-row-between">
                <span className="sv-badge sv-badge-gold">
                  {rawGame.source === 'pgn' ? 'PGN LOADED' : rawGame.source.replace('chesscom_', '').toUpperCase()}
                </span>
                <span className="sv-mono sv-dim" style={{ fontSize: 11 }}>{rawGame.date}</span>
              </div>
              <div>
                <div className="sv-serif" style={{ fontSize: 19, fontWeight: 700 }}>{rawGame.openingName}</div>
                <div className="sv-muted sv-mono" style={{ fontSize: 12, marginTop: 2 }}>
                  {rawGame.whiteName} ({rawGame.whiteRating}) vs {rawGame.blackName} ({rawGame.blackRating})
                </div>
              </div>

              <div className="sv-row" style={{ gap: 6 }}>
                <span className="sv-dim" style={{ fontSize: 11.5 }}>Depth:</span>
                {[
                  { d: 9, label: 'Fast (d9)' },
                  { d: 11, label: 'Balanced (d11)' },
                  { d: 13, label: 'Deep (d13)' },
                ].map((opt) => (
                  <button
                    key={opt.d}
                    type="button"
                    className={`sv-chip ${analyzeDepth === opt.d ? 'active' : ''}`}
                    style={{ minHeight: 30, fontSize: 11 }}
                    onClick={() => setAnalyzeDepth(opt.d)}
                    disabled={analyzing}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              {analyzing ? (
                <div className="sv-col" style={{ gap: 6 }}>
                  <div className="sv-row-between" style={{ fontSize: 12 }}>
                    <span className="sv-pulse">{progressLabel || 'Analyzing...'}</span>
                    <span className="sv-mono" style={{ fontWeight: 700, color: 'var(--gold)' }}>{progressPct}%</span>
                  </div>
                  <div className="sv-progress-track" style={{ height: 9 }}>
                    <div
                      className="sv-progress-fill"
                      style={{ width: `${Math.max(4, progressPct)}%`, background: '#d99b38' }}
                    />
                  </div>
                </div>
              ) : (
                <button type="button" className="sv-btn sv-btn-gold" onClick={handleRunStockfish}>
                  <Sparkles size={16} />
                  Run Stockfish Analysis
                </button>
              )}
            </section>
          )}

          {/* Full Analyzed Game Review Player */}
          {analyzedGame && (
            <>
              <section className="sv-card sv-col" style={{ gap: 8, padding: 12 }}>
                <div className="sv-row-between">
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 14.5, fontWeight: 700, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {analyzedGame.openingName}
                    </div>
                    <div className="sv-dim sv-mono" style={{ fontSize: 10.5 }}>
                      {analyzedGame.whiteName} ({analyzedGame.whiteRating}) vs {analyzedGame.blackName} ({analyzedGame.blackRating})
                    </div>
                  </div>
                  <div
                    className="sv-mono"
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 12,
                      background: analyzedGame.accuracy >= 80 ? 'rgba(78,166,118,0.18)' : 'rgba(217,155,56,0.18)',
                      border: `1px solid ${analyzedGame.accuracy >= 80 ? 'rgba(78,166,118,0.45)' : 'rgba(217,155,56,0.4)'}`,
                      display: 'grid',
                      placeItems: 'center',
                      fontSize: 14,
                      fontWeight: 700,
                      color: analyzedGame.accuracy >= 80 ? '#67c491' : '#f0bf5d',
                      flexShrink: 0,
                    }}
                  >
                    {Math.round(analyzedGame.accuracy)}%
                  </div>
                </div>
                <div className="sv-row sv-wrap" style={{ gap: 5 }}>
                  <span className="sv-badge sv-badge-crimson sv-mono">{analyzedGame.blunders} Blunder</span>
                  <span className="sv-badge sv-badge-amber sv-mono">{analyzedGame.mistakes} Mistake</span>
                  <span className="sv-badge sv-badge-neutral sv-mono">{analyzedGame.inaccuracies} Inacc.</span>
                  {analyzedGame.missedMates > 0 && (
                    <span className="sv-badge sv-badge-crimson sv-mono">{analyzedGame.missedMates} Mate Miss</span>
                  )}
                </div>
              </section>

              <EvalSwingChart
                moves={analyzedGame.moves}
                activePly={reviewPly}
                onSelectPly={setReviewPly}
              />

              <div className="sv-board-frame">
                <div className="sv-eval-col">
                  <EvalBar
                    evalCp={currentMove ? currentMove.evalAfterCp : analyzedGame.moves[0]?.evalBeforeCp ?? 20}
                    mate={currentMove?.mateAfter}
                    orientation="vertical"
                    flipped={flipped}
                  />
                </div>
                <div className="sv-board-wrap">
                  <ChessBoard
                    fen={currentFen}
                    orientation={flipped ? 'b' : 'w'}
                    theme={progress.settings.boardTheme}
                    lastMove={
                      currentMove
                        ? { from: currentMove.uci.slice(0, 2), to: currentMove.uci.slice(2, 4) }
                        : undefined
                    }
                    arrows={reviewArrows}
                    showCoordinates={progress.settings.showCoordinates}
                    showLegalDots={false}
                    interactive={false}
                  />
                </div>
              </div>

              {/* Active Move Coaching Strip */}
              <section className="sv-card" style={{ padding: 12 }}>
                {!currentMove ? (
                  <div className="sv-muted" style={{ fontSize: 12.5 }}>
                    Starting position — tap the eval graph or step forward to inspect key swings.
                  </div>
                ) : (
                  <div className="sv-col" style={{ gap: 7 }}>
                    <div className="sv-row-between sv-wrap">
                      <div className="sv-row" style={{ gap: 7 }}>
                        <span className="sv-mono" style={{ fontSize: 15, fontWeight: 700 }}>
                          {currentMove.moveNumber}.{currentMove.color === 'b' ? '..' : ''} {currentMove.san}
                        </span>
                        <span className={`sv-badge ${LABEL_BADGE[currentMove.label].cls}`}>
                          {LABEL_BADGE[currentMove.label].text}
                        </span>
                      </div>
                      <span className="sv-mono" style={{ fontSize: 13, fontWeight: 700 }}>
                        {fmtEval(currentMove.evalAfterCp, currentMove.mateAfter)}
                      </span>
                    </div>

                    <div className="sv-row sv-wrap" style={{ gap: 8, fontSize: 12 }}>
                      {currentMove.bestMoveSan && currentMove.bestMoveSan !== currentMove.san && (
                        <span style={{ color: '#67c491', fontWeight: 600 }}>
                          Best: <span className="sv-mono">{currentMove.bestMoveSan}</span>
                        </span>
                      )}
                      {currentMove.cpLoss > 0 && (
                        <span className="sv-dim sv-mono">
                          Loss: -{(currentMove.cpLoss / 100).toFixed(1)}
                        </span>
                      )}
                      {(typeof currentMove.clockSec === 'number' || typeof currentMove.timeSpentSec === 'number') && (
                        <span
                          className="sv-badge sv-mono"
                          style={{
                            background:
                              currentMove.moveNumber < 25 && (currentMove.timeSpentSec ?? 0) > 45
                                ? 'rgba(226,169,59,0.2)'
                                : 'var(--bg-3)',
                            color:
                              currentMove.moveNumber < 25 && (currentMove.timeSpentSec ?? 0) > 45
                                ? '#f0bf5d'
                                : 'var(--text-2)',
                          }}
                        >
                          <Clock size={11} />
                          {fmtClock(currentMove.clockSec)}
                          {typeof currentMove.timeSpentSec === 'number'
                            ? ` (${Math.round(currentMove.timeSpentSec)}s)`
                            : ''}
                        </span>
                      )}
                    </div>

                    {currentMove.moveNumber < 25 && (currentMove.timeSpentSec ?? 0) > 45 && (
                      <div className="sv-row" style={{ gap: 5, fontSize: 11.5, color: '#f0bf5d' }}>
                        <ShieldAlert size={13} />
                        Over 45s spent before move 25 — watch 10+0 clock rule!
                      </div>
                    )}

                    {(currentMove.label === 'blunder' ||
                      currentMove.label === 'mistake' ||
                      currentMove.label === 'inaccuracy' ||
                      currentMove.label === 'missed_mate') &&
                      currentMove.bestMoveUci && (
                        <button
                          type="button"
                          className={`sv-btn sv-btn-sm ${isAlreadySavedBlunder ? 'sv-btn-emerald' : 'sv-btn-gold'}`}
                          onClick={handleSaveToBlunders}
                        >
                          {isAlreadySavedBlunder ? <Check size={14} /> : <BookmarkPlus size={14} />}
                          {isAlreadySavedBlunder ? 'Saved in My Blunders' : 'Save to My Blunders'}
                        </button>
                      )}
                  </div>
                )}
              </section>

              {/* Step Controls */}
              <div className="sv-row" style={{ gap: 5 }}>
                <button
                  type="button"
                  className="sv-btn sv-btn-ghost sv-btn-sm"
                  style={{ flex: 1 }}
                  disabled={reviewPly <= 0}
                  onClick={() => setReviewPly(0)}
                >
                  <ChevronsLeft size={16} />
                </button>
                <button
                  type="button"
                  className="sv-btn sv-btn-ghost sv-btn-sm"
                  style={{ flex: 1 }}
                  disabled={reviewPly <= 0}
                  onClick={() => setReviewPly((p) => Math.max(0, p - 1))}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  className="sv-btn sv-btn-ghost sv-btn-sm"
                  style={{ flex: 1 }}
                  disabled={reviewPly >= analyzedGame.moves.length}
                  onClick={() => setReviewPly((p) => Math.min(analyzedGame.moves.length, p + 1))}
                >
                  <ChevronRight size={16} />
                </button>
                <button
                  type="button"
                  className="sv-btn sv-btn-ghost sv-btn-sm"
                  style={{ flex: 1 }}
                  disabled={reviewPly >= analyzedGame.moves.length}
                  onClick={() => setReviewPly(analyzedGame.moves.length)}
                >
                  <ChevronsRight size={16} />
                </button>
                <button
                  type="button"
                  className="sv-btn sv-btn-ghost sv-btn-sm"
                  onClick={() => setFlipped((f) => !f)}
                  aria-label="Flip board"
                >
                  <RotateCw size={15} />
                </button>
              </div>

              {/* Move List */}
              <section className="sv-card" style={{ padding: 10, maxHeight: 200, overflowY: 'auto' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                  {analyzedGame.moves.map((m) => {
                    const color =
                      m.label === 'blunder' || m.label === 'missed_mate'
                        ? '#eb7c74'
                        : m.label === 'mistake' || m.label === 'inaccuracy'
                          ? '#f0bf5d'
                          : 'var(--text-2)';
                    const suffix =
                      m.label === 'blunder'
                        ? '??'
                        : m.label === 'mistake'
                          ? '?'
                          : m.label === 'inaccuracy'
                            ? '?!'
                            : m.label === 'missed_mate'
                              ? '!!M'
                              : '';
                    return (
                      <button
                        key={m.ply}
                        type="button"
                        className={`sv-move-pill ${reviewPly === m.ply ? 'active' : ''}`}
                        style={reviewPly === m.ply ? undefined : { color }}
                        onClick={() => setReviewPly(m.ply)}
                      >
                        {m.color === 'w' ? `${m.moveNumber}. ` : ''}
                        {m.san}
                        {suffix}
                      </button>
                    );
                  })}
                </div>
              </section>
            </>
          )}
        </div>
      )}

      {/* Paste PGN Modal */}
      {showPgnModal && (
        <div className="sv-modal-backdrop" onClick={() => setShowPgnModal(false)}>
          <div className="sv-modal-sheet sv-col" style={{ gap: 10 }} onClick={(e) => e.stopPropagation()}>
            <div className="sv-row-between">
              <div className="sv-serif" style={{ fontSize: 19, fontWeight: 700 }}>Paste PGN</div>
              <button
                type="button"
                className="sv-btn sv-btn-ghost sv-btn-sm"
                style={{ width: 34, padding: 0 }}
                onClick={() => setShowPgnModal(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="sv-row" style={{ gap: 6 }}>
              <span className="sv-dim" style={{ fontSize: 12 }}>I played:</span>
              <button
                type="button"
                className={`sv-chip ${pgnColor === 'w' ? 'active' : ''}`}
                onClick={() => setPgnColor('w')}
              >
                White
              </button>
              <button
                type="button"
                className={`sv-chip ${pgnColor === 'b' ? 'active' : ''}`}
                onClick={() => setPgnColor('b')}
              >
                Black
              </button>
            </div>
            <textarea
              className="sv-textarea"
              placeholder={'[Event "Live Chess"]\n1. e4 c6 2. d4 d5 ...'}
              value={pgnText}
              onChange={(e) => setPgnText(e.target.value)}
            />
            <div className="sv-row" style={{ gap: 8 }}>
              <button
                type="button"
                className="sv-btn sv-btn-outline"
                style={{ flex: 1 }}
                onClick={() => setShowPgnModal(false)}
              >
                Cancel
              </button>
              <button type="button" className="sv-btn sv-btn-gold" style={{ flex: 1 }} onClick={handleLoadPgn}>
                Load into Review
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
