import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Lightbulb,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Shield,
  Sparkles,
  Swords,
  Undo2,
} from 'lucide-react';
import type { ViewCommonProps } from '../App';
import type { OpeningLine, OpeningModule, SquareArrow } from '../lib/types';
import { OPENINGS } from '../data/openings';
import { FREE_RESOURCES } from '../data/resources';
import { recordOpeningResult } from '../lib/storage';
import { stockfishEngine } from '../lib/stockfish';
import {
  playCaptureSound,
  playCheckSound,
  playErrorSound,
  playMoveSound,
  playSuccessSound,
  triggerHaptic,
} from '../lib/audio';
import ChessBoard, { type BoardMovePayload } from '../components/ChessBoard';
import EvalBar from '../components/EvalBar';

type OpeningMode = 'learn' | 'drill' | 'traps' | 'spar';

interface OpeningsViewProps extends ViewCommonProps {
  onAnalyzePgn?: (pgn: string, color: 'w' | 'b', title?: string) => void;
}

const VERDICT_STYLE: Record<
  'weapon' | 'keep' | 'fix' | 'replace',
  { label: string; cls: string }
> = {
  weapon: { label: 'WEAPON', cls: 'sv-badge-emerald' },
  keep: { label: 'KEEP', cls: 'sv-badge-blue' },
  fix: { label: 'FIX', cls: 'sv-badge-amber' },
  replace: { label: 'REPLACE', cls: 'sv-badge-crimson' },
};

function buildPositionsFromLine(moves: string[]) {
  const chess = new Chess();
  const fens: string[] = [chess.fen()];
  const lastMoves: Array<{ from: string; to: string } | undefined> = [undefined];
  const ucis: string[] = [];
  for (const san of moves) {
    try {
      const m = chess.move(san);
      if (!m) break;
      fens.push(chess.fen());
      lastMoves.push({ from: m.from, to: m.to });
      ucis.push(`${m.from}${m.to}${m.promotion || ''}`);
    } catch {
      break;
    }
  }
  return { fens, lastMoves, ucis };
}

function playSoundForSan(san: string, isCapture: boolean) {
  if (san.includes('+') || san.includes('#')) {
    playCheckSound();
  } else if (isCapture) {
    playCaptureSound();
  } else {
    playMoveSound();
  }
}

export default function OpeningsView({
  progress,
  onUpdateProgress,
  onNavigate,
  onToast,
  intent,
  onAnalyzePgn,
}: OpeningsViewProps) {
  const [side, setSide] = useState<'white' | 'black'>('white');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [mode, setMode] = useState<OpeningMode>('learn');
  const [lineId, setLineId] = useState<string>('');
  const [flipped, setFlipped] = useState(false);

  // Learn state
  const [learnPly, setLearnPly] = useState(0);
  const [autoPlaying, setAutoPlaying] = useState(false);

  // Drill state
  const [drillPly, setDrillPly] = useState(0);
  const [drillShake, setDrillShake] = useState(false);
  const [drillHadMistake, setDrillHadMistake] = useState(false);
  const [drillDone, setDrillDone] = useState(false);
  const [drillFeedback, setDrillFeedback] = useState<{ text: string; tone: 'gold' | 'emerald' | 'crimson' } | null>(null);
  const [drillArrow, setDrillArrow] = useState<SquareArrow[]>([]);

  // Spar state
  const [sparElo, setSparElo] = useState(1300);
  const [sparFen, setSparFen] = useState('');
  const [sparLastMove, setSparLastMove] = useState<{ from: string; to: string } | undefined>(undefined);
  const [sparEval, setSparEval] = useState(0);
  const [sparThinking, setSparThinking] = useState(false);
  const [sparHintArrow, setSparHintArrow] = useState<SquareArrow[]>([]);
  const [sparStatus, setSparStatus] = useState<string | null>(null);
  const sparChessRef = useRef<Chess | null>(null);

  const [showInfoDrawer, setShowInfoDrawer] = useState(false);
  const lastIntentNonce = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);

  const sideModules = useMemo(
    () => OPENINGS.filter((o) => o.side === side).sort((a, b) => a.slot - b.slot),
    [side]
  );

  const activeModule: OpeningModule | null = useMemo(
    () => OPENINGS.find((o) => o.id === selectedId) || null,
    [selectedId]
  );

  const visibleLines: OpeningLine[] = useMemo(() => {
    if (!activeModule) return [];
    if (mode === 'traps') {
      return activeModule.lines.filter((l) => l.isTrap);
    }
    return activeModule.lines;
  }, [activeModule, mode]);

  const activeLine: OpeningLine | null = useMemo(() => {
    if (!activeModule) return null;
    const pool = visibleLines.length ? visibleLines : activeModule.lines;
    return pool.find((l) => l.id === lineId) || pool[0] || null;
  }, [activeModule, visibleLines, lineId]);

  const lineData = useMemo(
    () => (activeLine ? buildPositionsFromLine(activeLine.moves) : { fens: [new Chess().fen()], lastMoves: [undefined], ucis: [] }),
    [activeLine]
  );

  const moduleResources = useMemo(() => {
    if (!activeModule) return [];
    return FREE_RESOURCES.filter((r) => activeModule.freeResourceIds.includes(r.id));
  }, [activeModule]);

  const sideMastery = useMemo(() => {
    let mastered = 0;
    let total = 0;
    for (const mod of sideModules) {
      for (const l of mod.lines) {
        total += 1;
        if (progress.openingMastery[l.id]?.mastered) mastered += 1;
      }
    }
    return { mastered, total };
  }, [sideModules, progress.openingMastery]);

  // Clear pending timers on unmount
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  // Consume deep-link intent
  useEffect(() => {
    if (!intent || intent.nonce === lastIntentNonce.current) return;
    lastIntentNonce.current = intent.nonce;
    if (intent.sub === 'learn' || intent.sub === 'drill' || intent.sub === 'traps' || intent.sub === 'spar') {
      setMode(intent.sub);
    }
    if (intent.id) {
      const mod = OPENINGS.find((o) => o.id === intent.id);
      if (mod) {
        setSide(mod.side);
        setSelectedId(mod.id);
        setFlipped(mod.side === 'black');
        setLineId(mod.lines[0]?.id || '');
      }
    } else if (intent.sub === 'drill') {
      const firstDue = Object.values(progress.sm2Queue).find((i) => i.kind === 'opening');
      if (firstDue) {
        const mod = OPENINGS.find((o) => o.lines.some((l) => l.id === firstDue.refId));
        if (mod) {
          setSide(mod.side);
          setSelectedId(mod.id);
          setFlipped(mod.side === 'black');
          setLineId(firstDue.refId);
        }
      }
    }
  }, [intent, progress.sm2Queue]);

  // Reset learn/drill/spar state whenever activeLine or mode changes
  useEffect(() => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setAutoPlaying(false);
    setLearnPly(0);
    setDrillPly(0);
    setDrillDone(false);
    setDrillHadMistake(false);
    setDrillFeedback(null);
    setDrillArrow([]);
    setSparHintArrow([]);
    setSparStatus(null);

    if (!activeModule || !activeLine) return;
    const playerColor = activeModule.side === 'white' ? 'w' : 'b';

    if (mode === 'spar') {
      const finalFen = lineData.fens[lineData.fens.length - 1];
      const chess = new Chess(finalFen);
      sparChessRef.current = chess;
      setSparFen(chess.fen());
      setSparLastMove(lineData.lastMoves[lineData.lastMoves.length - 1]);
      setSparEval(0);
      stockfishEngine.init().then(() => {
        stockfishEngine
          .analyzePosition(chess.fen(), 10, 1)
          .then((res) => {
            if (typeof res.scoreCp === 'number') {
              setSparEval(res.scoreCp);
            }
          })
          .catch(() => {});
        if (chess.turn() !== playerColor && !chess.isGameOver()) {
          triggerSparBotReply(chess);
        }
      }).catch(() => {});
    }

    if (mode === 'drill' && playerColor === 'b' && activeLine.moves.length > 0) {
      // Auto-play White's first move in Black drills
      timerRef.current = window.setTimeout(() => {
        setDrillPly(1);
        playMoveSound();
      }, 420);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeLine?.id, mode, activeModule?.id]);

  // Auto-play stepper for Learn mode
  useEffect(() => {
    if (mode !== 'learn' || !autoPlaying || !activeLine) return;
    if (learnPly >= lineData.fens.length - 1) {
      setAutoPlaying(false);
      return;
    }
    const id = window.setTimeout(() => {
      setLearnPly((p) => {
        const next = Math.min(lineData.fens.length - 1, p + 1);
        if (next > p) playMoveSound();
        return next;
      });
    }, 950);
    return () => window.clearTimeout(id);
  }, [autoPlaying, learnPly, mode, activeLine, lineData.fens.length]);

  const openModule = (mod: OpeningModule) => {
    triggerHaptic('light');
    setSelectedId(mod.id);
    setFlipped(mod.side === 'black');
    setMode('learn');
    setLineId(mod.lines[0]?.id || '');
    setShowInfoDrawer(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDrillMove = (move: BoardMovePayload): boolean => {
    const { from, to, promotion } = move;
    if (!activeModule || !activeLine || drillDone) return false;
    const expectedUci = lineData.ucis[drillPly];
    if (!expectedUci) return false;

    const chess = new Chess(lineData.fens[drillPly]);
    const playerColor = activeModule.side === 'white' ? 'w' : 'b';
    if (chess.turn() !== playerColor) return false;

    let played;
    try {
      played = chess.move({ from, to, promotion: promotion || 'q' });
    } catch {
      return false;
    }
    if (!played) return false;

    const uciPlayed = `${from}${to}${played.promotion || ''}`;
    if (uciPlayed !== expectedUci && `${from}${to}` !== expectedUci.slice(0, 4)) {
      // Wrong move!
      playErrorSound();
      triggerHaptic('heavy');
      setDrillShake(true);
      window.setTimeout(() => setDrillShake(false), 380);
      setDrillHadMistake(true);
      const expectedSan = activeLine.moves[drillPly];
      const expectedNote = activeLine.notes[drillPly] || activeLine.keyPlan;
      setDrillFeedback({
        text: `Not quite — play ${expectedSan}. ${expectedNote}`,
        tone: 'crimson',
      });
      setDrillArrow([{ from: expectedUci.slice(0, 2), to: expectedUci.slice(2, 4), color: 'gold' }]);
      onUpdateProgress((prev) => recordOpeningResult(prev, activeLine.id, false));
      return false;
    }

    // Correct!
    setDrillArrow([]);
    playSoundForSan(played.san, Boolean(played.captured));
    triggerHaptic('light');
    const nextPly = drillPly + 1;
    setDrillPly(nextPly);

    const note = activeLine.notes[drillPly];
    if (note) {
      setDrillFeedback({ text: `${played.san}: ${note}`, tone: 'gold' });
    } else {
      setDrillFeedback(null);
    }

    if (nextPly >= lineData.ucis.length) {
      const clean = !drillHadMistake;
      setDrillDone(true);
      playSuccessSound();
      triggerHaptic('medium');
      onUpdateProgress((prev) => recordOpeningResult(prev, activeLine.id, clean));
      setDrillFeedback({
        text: clean
          ? `Clean run! Line mastered (+20 XP). ${activeLine.goalPositionNote}`
          : `Line completed! Replay cleanly once to master it. ${activeLine.goalPositionNote}`,
        tone: clean ? 'emerald' : 'gold',
      });
      if (clean) onToast(`Mastered ${activeLine.name}!`, 'success');
      return true;
    }

    // Auto-play opponent reply
    timerRef.current = window.setTimeout(() => {
      const oppSan = activeLine.moves[nextPly];
      const oppNote = activeLine.notes[nextPly];
      playSoundForSan(oppSan || '', oppSan?.includes('x') || false);
      const afterOpp = nextPly + 1;
      setDrillPly(afterOpp);
      if (oppNote) {
        setDrillFeedback({ text: `${oppSan}: ${oppNote}`, tone: 'gold' });
      }
      if (afterOpp >= lineData.ucis.length) {
        const clean = !drillHadMistake;
        setDrillDone(true);
        playSuccessSound();
        onUpdateProgress((prev) => recordOpeningResult(prev, activeLine.id, clean));
        setDrillFeedback({
          text: clean
            ? `Clean run! Line mastered (+20 XP). ${activeLine.goalPositionNote}`
            : `Completed with review queued. ${activeLine.goalPositionNote}`,
          tone: clean ? 'emerald' : 'gold',
        });
      }
    }, 420);

    return true;
  };

  const triggerSparBotReply = async (chess: Chess) => {
    if (chess.isGameOver()) return;
    setSparThinking(true);
    try {
      await stockfishEngine.init();
      const botUci = await stockfishEngine.pickBotMove(chess.fen(), sparElo);
      if (botUci && botUci.length >= 4 && !chess.isGameOver()) {
        const m = chess.move({
          from: botUci.slice(0, 2),
          to: botUci.slice(2, 4),
          promotion: botUci[4] || undefined,
        });
        if (m) {
          playSoundForSan(m.san, Boolean(m.captured));
          setSparFen(chess.fen());
          setSparLastMove({ from: m.from, to: m.to });
          const analysis = await stockfishEngine.analyzePosition(chess.fen(), 10, 1);
          if (typeof analysis.scoreCp === 'number') setSparEval(analysis.scoreCp);
          if (chess.isGameOver()) {
            setSparStatus(
              chess.isCheckmate() ? 'Checkmate — sparring finished!' : 'Draw reached!'
            );
          }
        }
      }
    } catch {
      // ignore cancelled worker errors
    } finally {
      setSparThinking(false);
    }
  };

  const handleSparMove = (move: BoardMovePayload): boolean => {
    const { from, to, promotion } = move;
    const chess = sparChessRef.current;
    if (!chess || sparThinking || chess.isGameOver() || !activeModule) return false;
    const playerColor = activeModule.side === 'white' ? 'w' : 'b';
    if (chess.turn() !== playerColor) return false;

    let m;
    try {
      m = chess.move({ from, to, promotion: promotion || 'q' });
    } catch {
      return false;
    }
    if (!m) return false;

    setSparHintArrow([]);
    playSoundForSan(m.san, Boolean(m.captured));
    setSparFen(chess.fen());
    setSparLastMove({ from: m.from, to: m.to });

    if (chess.isGameOver()) {
      setSparStatus(chess.isCheckmate() ? 'Checkmate! Great sparring!' : 'Draw reached!');
      playSuccessSound();
      return true;
    }

    timerRef.current = window.setTimeout(() => {
      triggerSparBotReply(chess);
    }, 300);
    return true;
  };

  const handleSparHint = async () => {
    const chess = sparChessRef.current;
    if (!chess || sparThinking) return;
    try {
      await stockfishEngine.init();
      const res = await stockfishEngine.analyzePosition(chess.fen(), 11, 1);
      const best = res.bestMoveUci || res.lines?.[0]?.bestMoveUci;
      if (best && best.length >= 4) {
        setSparHintArrow([{ from: best.slice(0, 2), to: best.slice(2, 4), color: 'green' }]);
        onToast(`Engine suggests ${res.bestMoveSan || `${best.slice(0, 2)}→${best.slice(2, 4)}`}`, 'info');
      }
    } catch {
      onToast('Hint unavailable right now', 'warning');
    }
  };

  const handleSparUndo = () => {
    const chess = sparChessRef.current;
    if (!chess || sparThinking || !activeLine) return;
    if (chess.history().length <= 0) return;
    chess.undo();
    if (activeModule && chess.turn() !== (activeModule.side === 'white' ? 'w' : 'b') && chess.history().length > 0) {
      chess.undo();
    }
    setSparFen(chess.fen());
    setSparHintArrow([]);
    setSparStatus(null);
  };

  const handleSparReset = () => {
    if (!activeLine || !activeModule) return;
    const finalFen = lineData.fens[lineData.fens.length - 1];
    const chess = new Chess(finalFen);
    sparChessRef.current = chess;
    setSparFen(chess.fen());
    setSparLastMove(lineData.lastMoves[lineData.lastMoves.length - 1]);
    setSparHintArrow([]);
    setSparStatus(null);
    setSparEval(0);
    if (chess.turn() !== (activeModule.side === 'white' ? 'w' : 'b')) {
      triggerSparBotReply(chess);
    }
  };

  const handleJumpNextLine = () => {
    if (!activeModule || !activeLine) return;
    const pool = visibleLines.length ? visibleLines : activeModule.lines;
    const idx = pool.findIndex((l) => l.id === activeLine.id);
    const next = pool[(idx + 1) % pool.length];
    if (next) setLineId(next.id);
  };

  // Module List View
  if (!activeModule) {
    return (
      <div className="sv-page">
        <header className="sv-row-between">
          <div>
            <h1 className="sv-serif" style={{ fontSize: 23, margin: 0 }}>Opening Repertoire</h1>
            <div className="sv-dim" style={{ fontSize: 12 }}>
              6 White + 6 Black · Personalized for bharatschess
            </div>
          </div>
          <span className="sv-badge sv-badge-gold sv-mono">
            {sideMastery.mastered}/{sideMastery.total}
          </span>
        </header>

        <div className="sv-seg" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={side === 'white'}
            className={`sv-seg-btn ${side === 'white' ? 'active' : ''}`}
            onClick={() => setSide('white')}
          >
            &#9812; White (6)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={side === 'black'}
            className={`sv-seg-btn ${side === 'black' ? 'active' : ''}`}
            onClick={() => setSide('black')}
          >
            &#9818; Black (6)
          </button>
        </div>

        <div className="sv-card-subtle sv-row-between" style={{ fontSize: 12 }}>
          <span className="sv-muted">Lines mastered ({side === 'white' ? 'White' : 'Black'})</span>
          <div className="sv-row" style={{ gap: 8, width: 130 }}>
            <div className="sv-progress-track" style={{ height: 6 }}>
              <div
                className="sv-progress-fill"
                style={{
                  width: `${sideMastery.total ? (sideMastery.mastered / sideMastery.total) * 100 : 0}%`,
                  background: '#4ea676',
                }}
              />
            </div>
            <span className="sv-mono" style={{ fontSize: 11, fontWeight: 700 }}>
              {sideMastery.total ? Math.round((sideMastery.mastered / sideMastery.total) * 100) : 0}%
            </span>
          </div>
        </div>

        <div className="sv-col" style={{ gap: 9 }}>
          {sideModules.map((mod) => {
            const mastered = mod.lines.filter((l) => progress.openingMastery[l.id]?.mastered).length;
            const trapCount = mod.lines.filter((l) => l.isTrap).length;
            const verdict = mod.bharatStats ? VERDICT_STYLE[mod.bharatStats.verdict] : null;
            return (
              <button
                key={mod.id}
                type="button"
                className="sv-card"
                onClick={() => openModule(mod)}
                style={{
                  textAlign: 'left',
                  cursor: 'pointer',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 8,
                  padding: 13,
                }}
              >
                <div className="sv-row-between" style={{ alignItems: 'flex-start' }}>
                  <div className="sv-row" style={{ gap: 9 }}>
                    <div
                      className="sv-mono"
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 9,
                        background: side === 'white' ? 'rgba(245,241,232,0.12)' : 'rgba(14,16,18,0.85)',
                        border: '1px solid var(--border)',
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: 12,
                        fontWeight: 700,
                        color: side === 'white' ? '#f5f1e8' : '#d99b38',
                        flexShrink: 0,
                      }}
                    >
                      {side === 'white' ? 'W' : 'B'}{mod.slot}
                    </div>
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text-1)', lineHeight: 1.2 }}>
                        {mod.name}
                      </div>
                      <div className="sv-dim sv-mono" style={{ fontSize: 11, marginTop: 2 }}>
                        {mod.eco} · {mod.lines.length} lines{trapCount > 0 ? ` · ${trapCount} traps` : ''}
                      </div>
                    </div>
                  </div>
                  {verdict && mod.bharatStats && (
                    <span className={`sv-badge sv-mono ${verdict.cls}`}>
                      {verdict.label} {Math.round(mod.bharatStats.winRate)}%
                    </span>
                  )}
                </div>

                <div className="sv-muted" style={{ fontSize: 12, lineHeight: 1.4 }}>
                  {mod.whyItWorks}
                </div>

                <div className="sv-row-between" style={{ gap: 10 }}>
                  <div className="sv-progress-track" style={{ height: 6 }}>
                    <div
                      className="sv-progress-fill"
                      style={{
                        width: `${mod.lines.length ? (mastered / mod.lines.length) * 100 : 0}%`,
                        background: mastered === mod.lines.length ? '#4ea676' : '#d99b38',
                      }}
                    />
                  </div>
                  <span className="sv-mono sv-dim" style={{ fontSize: 11, flexShrink: 0 }}>
                    {mastered}/{mod.lines.length} mastered
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // Active Module Sheet
  const verdict = activeModule.bharatStats ? VERDICT_STYLE[activeModule.bharatStats.verdict] : null;
  const activeNote = learnPly > 0 && activeLine ? activeLine.notes[learnPly - 1] : null;
  const isTrapWarning =
    activeLine?.isTrap &&
    typeof activeLine.trapWarnPly === 'number' &&
    learnPly - 1 === activeLine.trapWarnPly;

  return (
    <div className="sv-page">
      {/* Header */}
      <div className="sv-row-between">
        <button
          type="button"
          className="sv-btn sv-btn-ghost sv-btn-sm"
          onClick={() => {
            setSelectedId(null);
            setAutoPlaying(false);
          }}
        >
          <ArrowLeft size={14} />
          All Openings
        </button>
        <div className="sv-row" style={{ gap: 6 }}>
          {verdict && activeModule.bharatStats && (
            <span className={`sv-badge sv-mono ${verdict.cls}`}>
              {verdict.label} {Math.round(activeModule.bharatStats.winRate)}%
            </span>
          )}
          <span className="sv-badge sv-badge-neutral sv-mono">{activeModule.eco}</span>
        </div>
      </div>

      {/* Module Summary Card */}
      <section className="sv-card sv-col" style={{ gap: 8, padding: 12 }}>
        <div className="sv-row-between" style={{ alignItems: 'flex-start' }}>
          <div>
            <h1 className="sv-serif" style={{ fontSize: 21, margin: 0, lineHeight: 1.15 }}>
              {activeModule.name}
            </h1>
            {activeModule.bharatStats && (
              <div className="sv-muted" style={{ fontSize: 12, marginTop: 3 }}>
                {activeModule.bharatStats.note} ({activeModule.bharatStats.wins}W-
                {activeModule.bharatStats.losses}L-{activeModule.bharatStats.draws}D)
              </div>
            )}
          </div>
          <button
            type="button"
            className="sv-btn sv-btn-outline sv-btn-sm"
            onClick={() => setShowInfoDrawer((v) => !v)}
          >
            {showInfoDrawer ? 'Hide Guide' : 'Guide'}
          </button>
        </div>

        {showInfoDrawer && (
          <div className="sv-col" style={{ gap: 8, paddingTop: 6, borderTop: '1px solid var(--border)' }}>
            <div>
              <div className="sv-section-title" style={{ color: '#d99b38', marginBottom: 4 }}>Golden Rules</div>
              {activeModule.goldenRules.map((g, i) => (
                <div key={i} style={{ fontSize: 12, lineHeight: 1.45, color: 'var(--text-1)' }}>• {g}</div>
              ))}
            </div>
            <div>
              <div className="sv-section-title" style={{ color: '#eb7c74', marginBottom: 4 }}>Avoid</div>
              {activeModule.avoidMoves.map((a, i) => (
                <div key={i} style={{ fontSize: 12, lineHeight: 1.4, color: 'var(--text-2)' }}>× {a}</div>
              ))}
            </div>
          </div>
        )}

        <div className="sv-chip-row">
          <button
            type="button"
            className="sv-chip"
            onClick={() => onNavigate('book', 'reader', String(activeModule.dayRef))}
          >
            <BookOpen size={12} color="#d99b38" />
            Day {activeModule.dayRef} Chapter
          </button>
          {moduleResources.map((r) => (
            <a
              key={r.id}
              href={r.url}
              target="_blank"
              rel="noopener noreferrer"
              className="sv-chip"
              style={{ textDecoration: 'none' }}
            >
              {r.creator.split(' ')[0]}
              <ExternalLink size={11} />
            </a>
          ))}
        </div>
      </section>

      {/* 4-Mode Segmented Bar */}
      <div className="sv-seg" role="tablist">
        {(
          [
            { id: 'learn', label: 'Learn', icon: BookOpen },
            { id: 'drill', label: 'Drill', icon: Sparkles },
            { id: 'traps', label: 'Traps', icon: AlertTriangle },
            { id: 'spar', label: 'Spar', icon: Swords },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              className={`sv-seg-btn ${mode === tab.id ? 'active' : ''}`}
              onClick={() => setMode(tab.id)}
            >
              <Icon size={13} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Line Selector */}
      {mode === 'traps' && visibleLines.length === 0 ? (
        <section className="sv-card" style={{ textAlign: 'center', padding: 20 }}>
          <Shield size={24} color="#67c491" style={{ marginBottom: 6 }} />
          <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>No specific trap lines here</div>
          <div className="sv-muted" style={{ fontSize: 12.5, marginBottom: 12 }}>
            This module focuses on solid positional structures. Try drilling the main lines!
          </div>
          <button type="button" className="sv-btn sv-btn-gold sv-btn-sm" onClick={() => setMode('drill')}>
            Open Drill Mode
          </button>
        </section>
      ) : (
        <>
          <div className="sv-chip-row">
            {visibleLines.map((l) => {
              const mastered = progress.openingMastery[l.id]?.mastered;
              const isSelected = activeLine?.id === l.id;
              return (
                <button
                  key={l.id}
                  type="button"
                  className={`sv-chip ${isSelected ? 'active' : ''}`}
                  onClick={() => setLineId(l.id)}
                >
                  {mastered && <Check size={12} />}
                  {l.isTrap && <AlertTriangle size={11} />}
                  {l.name}
                </button>
              );
            })}
          </div>

          {activeLine && (
            <>
              {/* LEARN / TRAPS VIEW */}
              {(mode === 'learn' || mode === 'traps') && (
                <div className="sv-col" style={{ gap: 10 }}>
                  <div className="sv-board-wrap">
                    <ChessBoard
                      fen={lineData.fens[learnPly] || lineData.fens[0]}
                      orientation={flipped ? 'b' : 'w'}
                      theme={progress.settings.boardTheme}
                      lastMove={lineData.lastMoves[learnPly]}
                      showCoordinates={progress.settings.showCoordinates}
                      showLegalDots={false}
                      interactive={false}
                    />
                  </div>

                  {/* Move Chips */}
                  <div className="sv-move-strip">
                    <button
                      type="button"
                      className={`sv-move-pill ${learnPly === 0 ? 'active' : ''}`}
                      onClick={() => {
                        setAutoPlaying(false);
                        setLearnPly(0);
                      }}
                    >
                      Start
                    </button>
                    {activeLine.moves.map((san, idx) => {
                      const ply = idx + 1;
                      const isTrapPly = activeLine.isTrap && activeLine.trapWarnPly === idx;
                      return (
                        <button
                          key={ply}
                          type="button"
                          className={`sv-move-pill ${learnPly === ply ? 'active' : ''}`}
                          style={isTrapPly ? { color: '#f0bf5d', borderColor: 'rgba(226,169,59,0.45)' } : undefined}
                          onClick={() => {
                            setAutoPlaying(false);
                            setLearnPly(ply);
                            playMoveSound();
                          }}
                        >
                          {idx % 2 === 0 ? `${Math.floor(idx / 2) + 1}.` : ''}
                          {san}
                          {isTrapPly ? '!' : ''}
                        </button>
                      );
                    })}
                  </div>

                  {/* Step Controls */}
                  <div className="sv-row" style={{ gap: 6 }}>
                    <button
                      type="button"
                      className="sv-btn sv-btn-ghost sv-btn-sm"
                      onClick={() => {
                        setAutoPlaying(false);
                        setLearnPly((p) => Math.max(0, p - 1));
                      }}
                      disabled={learnPly <= 0}
                      aria-label="Previous move"
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      type="button"
                      className="sv-btn sv-btn-gold sv-btn-sm"
                      style={{ flex: 1 }}
                      onClick={() => {
                        if (learnPly >= lineData.fens.length - 1) setLearnPly(0);
                        setAutoPlaying((v) => !v);
                      }}
                    >
                      {autoPlaying ? <Pause size={14} /> : <Play size={14} />}
                      {autoPlaying ? 'Pause' : 'Auto Play'}
                    </button>
                    <button
                      type="button"
                      className="sv-btn sv-btn-ghost sv-btn-sm"
                      onClick={() => {
                        setAutoPlaying(false);
                        setLearnPly((p) => Math.min(lineData.fens.length - 1, p + 1));
                        playMoveSound();
                      }}
                      disabled={learnPly >= lineData.fens.length - 1}
                      aria-label="Next move"
                    >
                      <ChevronRight size={16} />
                    </button>
                    <button
                      type="button"
                      className="sv-btn sv-btn-ghost sv-btn-sm"
                      onClick={() => setFlipped((f) => !f)}
                      aria-label="Flip board"
                    >
                      <RotateCw size={14} />
                    </button>
                  </div>

                  {/* Coaching Note Card */}
                  <div
                    className={`sv-banner ${isTrapWarning ? 'sv-banner-amber' : 'sv-banner-gold'}`}
                  >
                    <div className="sv-row-between" style={{ marginBottom: 4 }}>
                      <span style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.05em', color: isTrapWarning ? '#f0bf5d' : 'var(--gold)' }}>
                        {isTrapWarning
                          ? 'TRAP ALERT · KEY REFUTATION'
                          : learnPly === 0
                            ? activeLine.name.toUpperCase()
                            : `MOVE ${Math.ceil(learnPly / 2)} · ${activeLine.moves[learnPly - 1]}`}
                      </span>
                      {activeLine.isTrap && typeof activeLine.trapWarnPly === 'number' && !isTrapWarning && (
                        <button
                          type="button"
                          className="sv-btn sv-btn-outline sv-btn-sm"
                          style={{ minHeight: 26, fontSize: 11, padding: '0 8px' }}
                          onClick={() => {
                            setAutoPlaying(false);
                            setLearnPly((activeLine.trapWarnPly ?? 0) + 1);
                          }}
                        >
                          Jump to Trap
                        </button>
                      )}
                    </div>
                    <div style={{ fontSize: 13.5, lineHeight: 1.48 }}>
                      {learnPly === 0
                        ? `${activeLine.description} Key plan: ${activeLine.keyPlan}`
                        : activeNote || activeLine.keyPlan}
                    </div>
                    {learnPly >= lineData.fens.length - 1 && (
                      <div className="sv-row" style={{ marginTop: 10, gap: 6 }}>
                        <button
                          type="button"
                          className="sv-btn sv-btn-emerald sv-btn-sm"
                          style={{ flex: 1 }}
                          onClick={() => setMode('drill')}
                        >
                          Drill This Line
                          <ArrowRight size={13} />
                        </button>
                        <button
                          type="button"
                          className="sv-btn sv-btn-ghost sv-btn-sm"
                          onClick={() => setMode('spar')}
                        >
                          Spar vs SF
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* DRILL MODE */}
              {mode === 'drill' && (
                <div className="sv-col" style={{ gap: 10 }}>
                  <div className="sv-row-between">
                    <span className="sv-badge sv-badge-gold">
                      Play {activeModule.side === 'white' ? 'White' : 'Black'} · Move {Math.floor(drillPly / 2) + 1}
                    </span>
                    <span className="sv-mono sv-dim" style={{ fontSize: 11.5 }}>
                      {Math.min(drillPly, activeLine.moves.length)}/{activeLine.moves.length} plies
                    </span>
                  </div>

                  <div className={`sv-board-wrap ${drillShake ? 'sv-shake' : ''}`}>
                    <ChessBoard
                      fen={lineData.fens[drillPly] || lineData.fens[0]}
                      orientation={flipped ? 'b' : 'w'}
                      theme={progress.settings.boardTheme}
                      lastMove={lineData.lastMoves[drillPly]}
                      arrows={drillArrow}
                      onMove={handleDrillMove}
                      showCoordinates={progress.settings.showCoordinates}
                      showLegalDots={progress.settings.showLegalDots}
                      interactive={!drillDone}
                    />
                  </div>

                  {drillFeedback && (
                    <div className={`sv-banner sv-banner-${drillFeedback.tone}`}>
                      {drillFeedback.text}
                    </div>
                  )}

                  <div className="sv-row" style={{ gap: 6 }}>
                    <button
                      type="button"
                      className="sv-btn sv-btn-ghost sv-btn-sm"
                      onClick={() => {
                        const uci = lineData.ucis[drillPly];
                        if (uci) {
                          setDrillArrow([{ from: uci.slice(0, 2), to: uci.slice(2, 4), color: 'gold' }]);
                          onToast(`Try moving from ${uci.slice(0, 2)}`, 'info');
                        }
                      }}
                      disabled={drillDone}
                    >
                      <Lightbulb size={14} />
                      Hint
                    </button>
                    <button
                      type="button"
                      className="sv-btn sv-btn-ghost sv-btn-sm"
                      onClick={() => {
                        setDrillPly(0);
                        setDrillDone(false);
                        setDrillHadMistake(false);
                        setDrillFeedback(null);
                        setDrillArrow([]);
                        if (activeModule.side === 'black' && activeLine.moves.length > 0) {
                          timerRef.current = window.setTimeout(() => setDrillPly(1), 360);
                        }
                      }}
                    >
                      <RotateCcw size={14} />
                      Retry
                    </button>
                    <button
                      type="button"
                      className="sv-btn sv-btn-gold sv-btn-sm"
                      style={{ flex: 1 }}
                      onClick={handleJumpNextLine}
                    >
                      Next Line
                      <ArrowRight size={13} />
                    </button>
                  </div>
                </div>
              )}

              {/* SPAR MODE */}
              {mode === 'spar' && (
                <div className="sv-col" style={{ gap: 10 }}>
                  <div className="sv-row-between">
                    <span className="sv-dim" style={{ fontSize: 12 }}>
                      {sparThinking ? 'Stockfish thinking...' : `Sparring from ${activeLine.name}`}
                    </span>
                    <div className="sv-row" style={{ gap: 4 }}>
                      {[1100, 1300, 1500].map((elo) => (
                        <button
                          key={elo}
                          type="button"
                          className={`sv-chip sv-mono ${sparElo === elo ? 'active' : ''}`}
                          style={{ minHeight: 28, fontSize: 11, padding: '2px 8px' }}
                          onClick={() => setSparElo(elo)}
                        >
                          {elo}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="sv-board-frame">
                    <div className="sv-eval-col">
                      <EvalBar evalCp={sparEval} orientation="vertical" flipped={flipped} />
                    </div>
                    <div className="sv-board-wrap">
                      <ChessBoard
                        fen={sparFen || lineData.fens[lineData.fens.length - 1]}
                        orientation={flipped ? 'b' : 'w'}
                        theme={progress.settings.boardTheme}
                        lastMove={sparLastMove}
                        arrows={sparHintArrow}
                        onMove={handleSparMove}
                        showCoordinates={progress.settings.showCoordinates}
                        showLegalDots={progress.settings.showLegalDots}
                        interactive={!sparThinking && !sparStatus}
                      />
                    </div>
                  </div>

                  {sparStatus && (
                    <div className="sv-banner sv-banner-emerald">{sparStatus}</div>
                  )}

                  <div className="sv-banner sv-banner-gold" style={{ fontSize: 12.5 }}>
                    <strong>Goal:</strong> {activeLine.goalPositionNote}
                  </div>

                  <div className="sv-row" style={{ gap: 6 }}>
                    <button type="button" className="sv-btn sv-btn-ghost sv-btn-sm" onClick={handleSparUndo}>
                      <Undo2 size={14} />
                      Undo
                    </button>
                    <button type="button" className="sv-btn sv-btn-ghost sv-btn-sm" onClick={handleSparHint}>
                      <Lightbulb size={14} />
                      Hint
                    </button>
                    <button type="button" className="sv-btn sv-btn-ghost sv-btn-sm" onClick={handleSparReset}>
                      <RotateCcw size={14} />
                      Reset
                    </button>
                    {onAnalyzePgn && sparChessRef.current && sparChessRef.current.history().length > 0 && (
                      <button
                        type="button"
                        className="sv-btn sv-btn-gold sv-btn-sm"
                        style={{ flex: 1 }}
                        onClick={() =>
                          onAnalyzePgn(
                            sparChessRef.current!.pgn(),
                            activeModule.side === 'white' ? 'w' : 'b',
                            `Spar: ${activeLine.name}`
                          )
                        }
                      >
                        Analyze
                      </button>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}
