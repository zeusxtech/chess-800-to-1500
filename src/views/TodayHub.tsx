import React, { useMemo, useRef, useState } from 'react';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Plus,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Swords,
  Target,
  Trophy,
  Zap,
} from 'lucide-react';
import type { ViewCommonProps } from '../App';
import type { DailyTask } from '../lib/types';
import { BHARAT_REPORT } from '../data/bharatReport';
import { CURRICULUM } from '../data/curriculum';
import {
  addRapidCheckIn,
  getDueReviews,
  getStreakAdjusted,
  getTaskProgress,
  recordTaskToggle,
} from '../lib/storage';
import { fetchChessComStats } from '../lib/chesscom';
import { playSuccessSound, triggerHaptic } from '../lib/audio';

const BLOCK_META: Record<
  DailyTask['blockType'],
  { label: string; color: string; bg: string }
> = {
  warmup: { label: 'Warmup', color: '#f0bf5d', bg: 'rgba(226,169,59,0.14)' },
  blunder: { label: 'Blunder', color: '#eb7c74', bg: 'rgba(214,90,82,0.14)' },
  opening: { label: 'Opening', color: '#84afe6', bg: 'rgba(95,143,207,0.14)' },
  tactics: { label: 'Tactics', color: '#d99b38', bg: 'rgba(217,155,56,0.15)' },
  games: { label: '10+0 Play', color: '#67c491', bg: 'rgba(78,166,118,0.14)' },
  review: { label: 'Review', color: '#c4a8e8', bg: 'rgba(180,145,220,0.14)' },
  endgame: { label: 'Endgame', color: '#78c9c2', bg: 'rgba(92,186,178,0.14)' },
  read: { label: 'Read', color: '#d4ccc0', bg: 'rgba(255,244,224,0.08)' },
};

const BASELINE_RAPID = 1157;
const GOAL_RAPID = 1500;

export default function TodayHub({
  progress,
  onUpdateProgress,
  onNavigate,
  onToast,
}: ViewCommonProps) {
  const [showLogForm, setShowLogForm] = useState(false);
  const [ratingInput, setRatingInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [checkingLive, setCheckingLive] = useState(false);
  const [showDayPicker, setShowDayPicker] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const dayNum = Math.min(30, Math.max(1, progress.currentDay || 1));
  const dayData = useMemo(
    () => CURRICULUM.find((d) => d.day === dayNum) || CURRICULUM[0],
    [dayNum]
  );

  const streak = useMemo(() => getStreakAdjusted(progress), [progress]);
  const dueItems = useMemo(() => getDueReviews(progress), [progress]);

  const dueCounts = useMemo(() => {
    const counts = { puzzle: 0, blunder: 0, opening: 0, endgame: 0 };
    for (const item of dueItems) {
      counts[item.kind] = (counts[item.kind] || 0) + 1;
    }
    return counts;
  }, [dueItems]);

  const latestRapid = useMemo(() => {
    if (!progress.rapidHistory.length) return BHARAT_REPORT.stats.rapidRating;
    return progress.rapidHistory[progress.rapidHistory.length - 1].rating;
  }, [progress.rapidHistory]);

  const rapidDelta = latestRapid - BASELINE_RAPID;
  const rapidPct = Math.max(
    0,
    Math.min(100, ((latestRapid - BASELINE_RAPID) / (GOAL_RAPID - BASELINE_RAPID)) * 100)
  );

  const dayMilestone = useMemo(() => {
    const exact = BHARAT_REPORT.targetMilestones.find((m) => m.day >= dayNum);
    return exact || BHARAT_REPORT.targetMilestones[BHARAT_REPORT.targetMilestones.length - 1];
  }, [dayNum]);

  const taskStats = useMemo(() => {
    const tasks = dayData?.tasks || [];
    let doneCount = 0;
    let doneMin = 0;
    let totalMin = 0;
    for (const t of tasks) {
      totalMin += t.minutes;
      if (progress.completedTasks[`${dayNum}:${t.id}`]) {
        doneCount += 1;
        doneMin += t.minutes;
      }
    }
    return {
      doneCount,
      totalCount: tasks.length,
      doneMin,
      totalMin,
      pct: tasks.length ? Math.round((doneCount / tasks.length) * 100) : 0,
    };
  }, [dayData, dayNum, progress.completedTasks]);

  const setDay = (next: number) => {
    const clamped = Math.min(30, Math.max(1, next));
    if (clamped === dayNum) return;
    triggerHaptic('light');
    onUpdateProgress((prev) => ({ ...prev, currentDay: clamped }));
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 56) {
      setDay(dx < 0 ? dayNum + 1 : dayNum - 1);
    }
  };

  const handleToggleTask = (task: DailyTask) => {
    const key = `${dayNum}:${task.id}`;
    const wasDone = Boolean(progress.completedTasks[key]);
    onUpdateProgress((prev) => recordTaskToggle(prev, dayNum, task.id));
    if (!wasDone) {
      playSuccessSound();
      triggerHaptic('medium');
      onToast(`+${Math.max(15, Math.round(task.minutes * 0.8))} XP · ${task.label}`, 'success');
    } else {
      triggerHaptic('light');
    }
  };

  const handleSaveRating = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = Math.round(Number(ratingInput));
    if (!Number.isFinite(parsed) || parsed < 200 || parsed > 3200) {
      onToast('Enter a valid Rapid rating (200–3200)', 'warning');
      return;
    }
    onUpdateProgress((prev) =>
      addRapidCheckIn(prev, parsed, noteInput.trim() || `Day ${dayNum} check-in`)
    );
    playSuccessSound();
    triggerHaptic('medium');
    onToast(`Logged ${parsed} Rapid!`, 'success');
    setRatingInput('');
    setNoteInput('');
    setShowLogForm(false);
  };

  const handleLiveCheckIn = async () => {
    const username = progress.settings.username || 'bharatschess';
    setCheckingLive(true);
    try {
      const stats = await fetchChessComStats(username);
      const liveRapid = stats.rapidRating;
      if (typeof liveRapid === 'number' && liveRapid > 0) {
        onUpdateProgress((prev) =>
          addRapidCheckIn(prev, liveRapid, `Live Chess.com check-in (${username})`)
        );
        playSuccessSound();
        onToast(`Synced ${username}: ${liveRapid} Rapid`, 'success');
      } else {
        onToast('No Rapid rating found for this account yet', 'warning');
      }
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Live check-in failed (offline?)', 'error');
    } finally {
      setCheckingLive(false);
    }
  };

  const handleStartWarmup = () => {
    if (dueCounts.blunder > 0) {
      onNavigate('train', 'blunders', 'due');
    } else if (dueCounts.puzzle > 0) {
      onNavigate('train', 'tactics', 'due');
    } else if (dueCounts.opening > 0) {
      onNavigate('openings', 'drill');
    } else if (dueCounts.endgame > 0) {
      onNavigate('train', 'endgames');
    } else {
      onNavigate('train', 'tactics');
    }
  };

  const lastCheckIn = progress.rapidHistory[progress.rapidHistory.length - 1];

  return (
    <div className="sv-page">
      {/* Top Studio Header */}
      <header className="sv-row-between" style={{ padding: '2px 2px 0' }}>
        <div className="sv-row" style={{ gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 11,
              background: 'linear-gradient(145deg, rgba(217,155,56,0.28), rgba(217,155,56,0.08))',
              border: '1px solid rgba(217,155,56,0.38)',
              display: 'grid',
              placeItems: 'center',
              fontSize: 19,
              color: 'var(--gold, #d99b38)',
            }}
          >
            &#9816;
          </div>
          <div>
            <div className="sv-serif" style={{ fontSize: 19, fontWeight: 700, lineHeight: 1.05 }}>
              1500 Sprint
            </div>
            <div className="sv-dim sv-mono" style={{ fontSize: 11 }}>
              @{progress.settings.username || 'bharatschess'}
            </div>
          </div>
        </div>
        <div className="sv-row" style={{ gap: 6 }}>
          <span className="sv-badge sv-badge-amber" title="Active daily streak">
            <Flame size={12} />
            {streak}d
          </span>
          <span className="sv-badge sv-badge-gold sv-mono" title="Total XP earned">
            <Zap size={12} />
            {progress.xp}
          </span>
        </div>
      </header>

      {/* Hero Day Card + 1157 → 1500 Rapid Bar */}
      <section
        className="sv-card-elevated"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
      >
        <div className="sv-row-between">
          <div className="sv-row" style={{ gap: 6 }}>
            <span className="sv-badge sv-badge-gold">
              WEEK {dayData?.week || 1}
            </span>
            <span className="sv-dim" style={{ fontSize: 12, fontWeight: 600 }}>
              {dayData?.weekTitle}
            </span>
          </div>
          <div className="sv-row" style={{ gap: 4 }}>
            <button
              type="button"
              className="sv-btn sv-btn-ghost sv-btn-sm"
              style={{ width: 34, padding: 0 }}
              onClick={() => setDay(dayNum - 1)}
              disabled={dayNum <= 1}
              aria-label="Previous day"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="sv-btn sv-btn-ghost sv-btn-sm sv-mono"
              onClick={() => setShowDayPicker((v) => !v)}
              style={{ minWidth: 74, fontWeight: 700, color: 'var(--gold, #d99b38)' }}
            >
              Day {dayNum}/30
            </button>
            <button
              type="button"
              className="sv-btn sv-btn-ghost sv-btn-sm"
              style={{ width: 34, padding: 0 }}
              onClick={() => setDay(dayNum + 1)}
              disabled={dayNum >= 30}
              aria-label="Next day"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {showDayPicker && (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(6, 1fr)',
              gap: 5,
              padding: 8,
              borderRadius: 12,
              background: 'rgba(14,16,18,0.65)',
              border: '1px solid var(--border)',
            }}
          >
            {CURRICULUM.map((d) => {
              const allDone =
                d.tasks.length > 0 &&
                d.tasks.every((t) => progress.completedTasks[`${d.day}:${t.id}`]);
              const isCurrent = d.day === dayNum;
              return (
                <button
                  key={d.day}
                  type="button"
                  onClick={() => {
                    setDay(d.day);
                    setShowDayPicker(false);
                  }}
                  className="sv-mono"
                  style={{
                    minHeight: 34,
                    borderRadius: 8,
                    border: isCurrent
                      ? '1px solid var(--gold, #d99b38)'
                      : allDone
                        ? '1px solid rgba(78,166,118,0.45)'
                        : '1px solid var(--border)',
                    background: isCurrent
                      ? 'var(--gold, #d99b38)'
                      : allDone
                        ? 'rgba(78,166,118,0.18)'
                        : 'var(--bg-2)',
                    color: isCurrent ? '#14110a' : allDone ? '#80d8a7' : 'var(--text-1)',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {d.day}
                </button>
              );
            })}
          </div>
        )}

        <div>
          <h1 className="sv-serif" style={{ fontSize: 23, lineHeight: 1.15, margin: '0 0 6px' }}>
            {dayData?.title}
          </h1>
          <p className="sv-muted" style={{ fontSize: 13, lineHeight: 1.45, margin: 0 }}>
            {dayData?.summary}
          </p>
        </div>

        {/* Rapid Rating Progress Bar */}
        <div
          style={{
            background: 'rgba(14,16,18,0.58)',
            border: '1px solid var(--border)',
            borderRadius: 13,
            padding: 12,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div className="sv-row-between">
            <div className="sv-row" style={{ gap: 6 }}>
              <Trophy size={14} color="#d99b38" />
              <span style={{ fontSize: 12, fontWeight: 700 }}>Rapid Climb</span>
              <span className="sv-dim sv-mono" style={{ fontSize: 11 }}>
                {BASELINE_RAPID} → {GOAL_RAPID}
              </span>
            </div>
            <div className="sv-row" style={{ gap: 6 }}>
              <span className="sv-mono" style={{ fontSize: 16, fontWeight: 700, color: '#f5f1e8' }}>
                {latestRapid}
              </span>
              <span
                className={`sv-badge sv-mono ${rapidDelta >= 0 ? 'sv-badge-emerald' : 'sv-badge-crimson'}`}
              >
                {rapidDelta >= 0 ? `+${rapidDelta}` : rapidDelta}
              </span>
            </div>
          </div>

          <div className="sv-progress-track" style={{ height: 9 }}>
            <div
              className="sv-progress-fill"
              style={{
                width: `${Math.max(3, rapidPct)}%`,
                background: 'linear-gradient(90deg, #d99b38 0%, #4ea676 100%)',
              }}
            />
          </div>

          <div className="sv-row-between" style={{ fontSize: 11 }}>
            <span className="sv-dim">
              Target D{dayMilestone?.day}:{' '}
              <strong style={{ color: 'var(--text-1)' }}>{dayMilestone?.rapidTarget}</strong> ·{' '}
              Acc <strong style={{ color: 'var(--text-1)' }}>{dayMilestone?.accuracyTarget}%+</strong>
            </span>
            <span className="sv-dim">
              {Math.max(0, GOAL_RAPID - latestRapid)} pts left
            </span>
          </div>

          <div className="sv-row" style={{ gap: 6, marginTop: 2 }}>
            <button
              type="button"
              className="sv-btn sv-btn-gold sv-btn-sm"
              style={{ flex: 1 }}
              onClick={() => setShowLogForm((v) => !v)}
            >
              <Plus size={14} />
              Log Rapid Rating
            </button>
            <button
              type="button"
              className="sv-btn sv-btn-ghost sv-btn-sm"
              style={{ flex: 1 }}
              onClick={handleLiveCheckIn}
              disabled={checkingLive}
            >
              <RefreshCw size={13} className={checkingLive ? 'sv-pulse' : ''} />
              {checkingLive ? 'Syncing...' : 'Live Check-in'}
            </button>
          </div>

          {showLogForm && (
            <form
              onSubmit={handleSaveRating}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                paddingTop: 6,
                borderTop: '1px solid var(--border)',
              }}
            >
              <div className="sv-row" style={{ gap: 8 }}>
                <input
                  type="number"
                  inputMode="numeric"
                  className="sv-input sv-mono"
                  placeholder={String(latestRapid)}
                  value={ratingInput}
                  onChange={(e) => setRatingInput(e.target.value)}
                  style={{ width: 110, flexShrink: 0 }}
                  min={200}
                  max={3200}
                  required
                />
                <input
                  type="text"
                  className="sv-input"
                  placeholder="Optional note (e.g. +2W calm play)"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                />
              </div>
              <div className="sv-row" style={{ gap: 6, justifyContent: 'flex-end' }}>
                <button
                  type="button"
                  className="sv-btn sv-btn-outline sv-btn-sm"
                  onClick={() => setShowLogForm(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="sv-btn sv-btn-emerald sv-btn-sm">
                  Save Rating
                </button>
              </div>
              {lastCheckIn && (
                <div className="sv-dim" style={{ fontSize: 11 }}>
                  Last logged: {lastCheckIn.rating} on {lastCheckIn.date}
                  {lastCheckIn.note ? ` · ${lastCheckIn.note}` : ''}
                </div>
              )}
            </form>
          )}
        </div>
      </section>

      {/* Real bharatschess Baseline Strip */}
      <section className="sv-card" style={{ padding: 12 }}>
        <div className="sv-row-between" style={{ marginBottom: 8 }}>
          <span className="sv-section-title">bharatschess Baseline</span>
          <span className="sv-badge sv-badge-neutral">No Bullet</span>
        </div>
        <div className="sv-grid-3" style={{ marginBottom: 10 }}>
          <div className="sv-card-subtle" style={{ textAlign: 'center', padding: '9px 6px' }}>
            <div className="sv-mono" style={{ fontSize: 19, fontWeight: 700, color: '#f5f1e8' }}>
              {BHARAT_REPORT.stats.rapidRating}
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--gold)' }}>Rapid</div>
            <div className="sv-dim" style={{ fontSize: 10 }}>RD {BHARAT_REPORT.stats.rapidRd}</div>
          </div>
          <div className="sv-card-subtle" style={{ textAlign: 'center', padding: '9px 6px' }}>
            <div className="sv-mono" style={{ fontSize: 19, fontWeight: 700, color: '#eb7c74' }}>
              {BHARAT_REPORT.stats.blitzRating}
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-2)' }}>Blitz</div>
            <div className="sv-dim" style={{ fontSize: 10 }}>
              {BHARAT_REPORT.blitzSummary.gamesAnalyzed} games
            </div>
          </div>
          <div className="sv-card-subtle" style={{ textAlign: 'center', padding: '9px 6px' }}>
            <div className="sv-mono" style={{ fontSize: 19, fontWeight: 700, color: '#67c491' }}>
              {BHARAT_REPORT.stats.tacticsHighest}
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--text-2)' }}>Tactics</div>
            <div className="sv-dim" style={{ fontSize: 10 }}>Peak Proof</div>
          </div>
        </div>
        <button
          type="button"
          className="sv-btn sv-btn-ghost sv-btn-sm"
          style={{ width: '100%', justifyContent: 'space-between' }}
          onClick={() => onNavigate('analyze', 'diagnostic')}
        >
          <span className="sv-row" style={{ gap: 6 }}>
            <Activity size={14} color="#d99b38" />
            Blitz Diagnostic ({BHARAT_REPORT.blitzSummary.gamesAnalyzed} games · zero bullet)
          </span>
          <ArrowRight size={14} />
        </button>
      </section>

      {/* SM-2 Due Queue Banner */}
      {dueItems.length > 0 ? (
        <section
          className="sv-card"
          style={{
            background: 'linear-gradient(135deg, rgba(214,90,82,0.16), rgba(217,155,56,0.10))',
            borderColor: 'rgba(217,155,56,0.34)',
            padding: 13,
          }}
        >
          <div className="sv-row-between" style={{ gap: 10 }}>
            <div style={{ minWidth: 0 }}>
              <div className="sv-row" style={{ gap: 6, marginBottom: 3 }}>
                <Sparkles size={14} color="#f0bf5d" />
                <span style={{ fontSize: 14, fontWeight: 700 }}>
                  {dueItems.length} review{dueItems.length === 1 ? '' : 's'} due from yesterday
                </span>
              </div>
              <div className="sv-muted" style={{ fontSize: 12 }}>
                {[
                  dueCounts.blunder > 0 ? `${dueCounts.blunder} blunders` : null,
                  dueCounts.puzzle > 0 ? `${dueCounts.puzzle} tactics` : null,
                  dueCounts.opening > 0 ? `${dueCounts.opening} openings` : null,
                  dueCounts.endgame > 0 ? `${dueCounts.endgame} endgames` : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </div>
            </div>
            <button
              type="button"
              className="sv-btn sv-btn-gold sv-btn-sm"
              onClick={handleStartWarmup}
              style={{ flexShrink: 0 }}
            >
              Start
              <ArrowRight size={14} />
            </button>
          </div>
        </section>
      ) : (
        <section
          className="sv-card"
          style={{
            background: 'rgba(78,166,118,0.1)',
            borderColor: 'rgba(78,166,118,0.28)',
            padding: '10px 13px',
          }}
        >
          <div className="sv-row-between">
            <span className="sv-row" style={{ fontSize: 13, color: '#9ee0ba', fontWeight: 600 }}>
              <Check size={15} />
              Review queue cleared — ready for today&apos;s sprint
            </span>
            <button
              type="button"
              className="sv-btn sv-btn-outline sv-btn-sm"
              onClick={() => onNavigate('train', 'tactics')}
            >
              Train
            </button>
          </div>
        </section>
      )}

      {/* Daily 3.5h Sprint Checklist */}
      <section className="sv-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        <div className="sv-row-between">
          <div>
            <div className="sv-section-title">Day {dayNum} Sprint Plan</div>
            <div style={{ fontSize: 15, fontWeight: 700, marginTop: 2 }}>
              {taskStats.doneCount}/{taskStats.totalCount} blocks ·{' '}
              <span className="sv-mono" style={{ color: 'var(--gold)' }}>
                {taskStats.doneMin}/{taskStats.totalMin}m
              </span>
            </div>
          </div>
          <span className="sv-badge sv-badge-gold sv-mono">{taskStats.pct}%</span>
        </div>

        <div className="sv-progress-track">
          <div
            className="sv-progress-fill"
            style={{
              width: `${taskStats.pct}%`,
              background: taskStats.pct === 100 ? '#4ea676' : '#d99b38',
            }}
          />
        </div>

        <div className="sv-col" style={{ gap: 7 }}>
          {(dayData?.tasks || []).map((task) => {
            const done = Boolean(progress.completedTasks[`${dayNum}:${task.id}`]);
            const tp = getTaskProgress(progress, dayNum, task);
            const meta = BLOCK_META[task.blockType] || BLOCK_META.tactics;
            const pct = tp.target > 0 ? Math.round((tp.current / tp.target) * 100) : 0;
            const showBar = tp.target > 1 || tp.current > 0;
            return (
              <div
                key={task.id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 10px',
                  borderRadius: 12,
                  background: done ? 'rgba(78,166,118,0.08)' : 'var(--bg-2)',
                  border: done
                    ? '1px solid rgba(78,166,118,0.28)'
                    : '1px solid var(--border)',
                  transition: 'all 0.16s ease',
                }}
              >
                <button
                  type="button"
                  className={`sv-check-btn ${done ? 'done' : ''}`}
                  onClick={() => handleToggleTask(task)}
                  aria-label={done ? `Uncheck ${task.label}` : `Complete ${task.label}`}
                >
                  {done && <Check size={15} strokeWidth={3} />}
                </button>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div className="sv-row" style={{ gap: 6, marginBottom: 2, flexWrap: 'wrap' }}>
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.04em',
                        color: meta.color,
                        background: meta.bg,
                        padding: '2px 6px',
                        borderRadius: 5,
                      }}
                    >
                      {meta.label}
                    </span>
                    <span className="sv-dim sv-mono" style={{ fontSize: 11 }}>
                      {task.minutes}m
                    </span>
                    <span
                      className="sv-mono"
                      style={{
                        fontSize: 10.5,
                        fontWeight: 700,
                        color: done || tp.autoDone ? '#67c491' : tp.current > 0 ? '#f0bf5d' : 'var(--text-3)',
                      }}
                    >
                      {done && tp.current < tp.target
                        ? 'Done ✓'
                        : `${tp.current}/${tp.target} ${tp.unitLabel}`}
                    </span>
                  </div>
                  <div
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      lineHeight: 1.3,
                      color: done ? 'var(--text-2)' : 'var(--text-1)',
                      textDecoration: done ? 'line-through' : 'none',
                    }}
                  >
                    {task.label}
                  </div>
                  {showBar && !done && (
                    <div
                      className="sv-progress-track"
                      style={{ height: 4, marginTop: 6, background: 'rgba(255,244,224,0.08)' }}
                    >
                      <div
                        className="sv-progress-fill"
                        style={{
                          width: `${Math.max(4, pct)}%`,
                          background: tp.autoDone ? '#4ea676' : '#d99b38',
                        }}
                      />
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  className="sv-btn sv-btn-ghost sv-btn-sm"
                  style={{ flexShrink: 0, padding: '0 10px' }}
                  onClick={() => onNavigate(task.route.tab, task.route.sub, task.route.id)}
                >
                  {done ? 'Review' : tp.current > 0 ? 'Resume' : 'Start'}
                  <ArrowRight size={13} />
                </button>
              </div>
            );
          })}
        </div>

        {taskStats.totalCount > 0 && taskStats.doneCount === taskStats.totalCount && dayNum < 30 && (
          <button
            type="button"
            className="sv-btn sv-btn-emerald"
            style={{ width: '100%', marginTop: 4 }}
            onClick={() => {
              setDay(dayNum + 1);
              playSuccessSound();
              onToast(`Starting Day ${dayNum + 1}!`, 'success');
            }}
          >
            <Trophy size={16} />
            Day {dayNum} Complete — Start Day {dayNum + 1}
            <ArrowRight size={15} />
          </button>
        )}
      </section>

      {/* Compact 10+0 Clock Rules Card */}
      <section className="sv-card" style={{ padding: 13 }}>
        <div className="sv-row-between" style={{ marginBottom: 9 }}>
          <span className="sv-row" style={{ gap: 6, fontSize: 13, fontWeight: 700 }}>
            <Clock size={14} color="#d99b38" />
            10+0 Rapid Clock Rules
          </span>
          <span className="sv-badge sv-badge-blue">CCT First</span>
        </div>
        <div className="sv-grid-4" style={{ marginBottom: 8 }}>
          {[
            { m: 'M10', t: '≥ 9:00' },
            { m: 'M20', t: '≥ 5:30' },
            { m: 'M30', t: '≥ 2:30' },
            { m: '<M25', t: '≤ 45s' },
          ].map((cp) => (
            <div
              key={cp.m}
              className="sv-card-subtle"
              style={{ textAlign: 'center', padding: '7px 4px' }}
            >
              <div className="sv-dim" style={{ fontSize: 10, fontWeight: 700 }}>
                {cp.m}
              </div>
              <div className="sv-mono" style={{ fontSize: 12.5, fontWeight: 700, color: '#f5f1e8' }}>
                {cp.t}
              </div>
            </div>
          ))}
        </div>
        <div className="sv-row" style={{ gap: 6, fontSize: 11.5, color: 'var(--text-2)' }}>
          <ShieldAlert size={13} color="#e2a93b" style={{ flexShrink: 0 }} />
          <span>{dayData?.clockFocus || 'Check, Capture, Threat, Safety before every move.'}</span>
        </div>
      </section>

      {/* Quick Action Shortcuts */}
      <section className="sv-grid-3">
        <button
          type="button"
          className="sv-card"
          style={{
            cursor: 'pointer',
            textAlign: 'left',
            padding: 11,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
          onClick={() => onNavigate('train', 'coach')}
        >
          <Swords size={17} color="#67c491" />
          <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-1)' }}>Coach Bot</span>
          <span className="sv-dim" style={{ fontSize: 10.5 }}>10+0 + CCT</span>
        </button>
        <button
          type="button"
          className="sv-card"
          style={{
            cursor: 'pointer',
            textAlign: 'left',
            padding: 11,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
          onClick={() => onNavigate('book', 'reader', String(dayNum))}
        >
          <BookOpen size={17} color="#d99b38" />
          <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-1)' }}>
            Day {dayNum} Notes
          </span>
          <span className="sv-dim" style={{ fontSize: 10.5 }}>Reader</span>
        </button>
        <button
          type="button"
          className="sv-card"
          style={{
            cursor: 'pointer',
            textAlign: 'left',
            padding: 11,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
          onClick={() => onNavigate('train', 'woodpecker')}
        >
          <Target size={17} color="#84afe6" />
          <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--text-1)' }}>Woodpecker</span>
          <span className="sv-dim" style={{ fontSize: 10.5 }}>
            Cycle {progress.woodpecker.cycle}
          </span>
        </button>
      </section>
    </div>
  );
}
