import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  FileText,
  Printer,
  RotateCcw,
  Search,
  Settings as SettingsIcon,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { ViewCommonProps } from '../App';
import type { BoardTheme, FreeResource } from '../lib/types';
import { CURRICULUM } from '../data/curriculum';
import { OPENINGS } from '../data/openings';
import { FREE_RESOURCES } from '../data/resources';
import { BHARAT_REPORT } from '../data/bharatReport';
import {
  exportProgressJson,
  importProgressJson,
  recordReadSection,
  resetProgress,
  updateSettings,
} from '../lib/storage';
import { playSuccessSound, triggerHaptic } from '../lib/audio';

type BookSub = 'pdf' | 'reader' | 'resources' | 'cheatsheet' | 'settings';

const BOARD_THEMES: Array<{
  id: BoardTheme;
  label: string;
  light: string;
  dark: string;
}> = [
  { id: 'emerald', label: 'Emerald', light: '#ebe4d1', dark: '#5f855c' },
  { id: 'walnut', label: 'Walnut', light: '#e8d8be', dark: '#9e734e' },
  { id: 'slate', label: 'Slate', light: '#dce2e8', dark: '#596878' },
];

const RESOURCE_CATS: Array<{ id: 'all' | FreeResource['category']; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'tactics', label: 'Tactics' },
  { id: 'openings', label: 'Openings' },
  { id: 'middlegame', label: 'Middlegame' },
  { id: 'endgame', label: 'Endgame' },
  { id: 'habits', label: 'Habits' },
  { id: 'review', label: 'Review' },
  { id: 'tool', label: 'Tools' },
];

const PLATFORMS: Array<{ id: 'all' | FreeResource['platform']; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'lichess', label: 'Lichess' },
  { id: 'youtube', label: 'YouTube' },
  { id: 'chesscom', label: 'Chess.com' },
  { id: 'article', label: 'Articles' },
];

const TOC_ITEMS = [
  { section: 'Diagnostic', title: 'bharatschess Blitz Report (348 Games)', range: 'Zero Bullet', day: 1 },
  { section: 'Week 1', title: 'Stop Bleeding & Anti-Blunder CCT', range: 'Days 1–7', day: 1 },
  { section: 'Week 2', title: 'Tactical Vision & 6+6 Opening Repertoire', range: 'Days 8–14', day: 8 },
  { section: 'Week 3', title: 'Positional Plans & 22+ Essential Endgames', range: 'Days 15–21', day: 15 },
  { section: 'Week 4', title: '1500 Execution, Clock Scrambles & Workbook', range: 'Days 22–30', day: 22 },
];

export default function BookView({
  progress,
  onUpdateProgress,
  onNavigate,
  onToast,
  intent,
}: ViewCommonProps) {
  const [sub, setSub] = useState<BookSub>('pdf');
  const [readerDay, setReaderDay] = useState<number>(progress.currentDay || 1);
  const [showDayGrid, setShowDayGrid] = useState(false);

  // Resources filters
  const [resCat, setResCat] = useState<'all' | FreeResource['category']>('all');
  const [resPlatform, setResPlatform] = useState<'all' | FreeResource['platform']>('all');
  const [resQuery, setResQuery] = useState('');

  // Settings local state
  const [usernameDraft, setUsernameDraft] = useState(progress.settings.username || 'bharatschess');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lastIntentNonce = useRef<number | null>(null);

  const pdfUrl = `${import.meta.env.BASE_URL}downloads/the-30-day-800-to-1500-chess-bible.pdf`;

  useEffect(() => {
    setUsernameDraft(progress.settings.username || 'bharatschess');
  }, [progress.settings.username]);

  useEffect(() => {
    if (!intent || intent.nonce === lastIntentNonce.current) return;
    lastIntentNonce.current = intent.nonce;
    if (
      intent.sub === 'pdf' ||
      intent.sub === 'reader' ||
      intent.sub === 'resources' ||
      intent.sub === 'cheatsheet' ||
      intent.sub === 'settings'
    ) {
      setSub(intent.sub);
    }
    if (intent.id) {
      const parsed = Number(intent.id);
      if (Number.isInteger(parsed) && parsed >= 1 && parsed <= 30) {
        setReaderDay(parsed);
        setSub('reader');
      }
    }
  }, [intent]);

  useEffect(() => {
    if (sub === 'reader' || sub === 'resources' || sub === 'cheatsheet' || sub === 'pdf') {
      const t = window.setTimeout(() => {
        onUpdateProgress((prev) => recordReadSection(prev, sub, prev.currentDay));
      }, 1500);
      return () => window.clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sub]);

  const activeDay = useMemo(
    () => CURRICULUM.find((d) => d.day === readerDay) || CURRICULUM[0],
    [readerDay]
  );

  const dayResources = useMemo(() => {
    if (!activeDay) return [];
    return FREE_RESOURCES.filter((r) => activeDay.resourceIds.includes(r.id));
  }, [activeDay]);

  const filteredResources = useMemo(() => {
    const q = resQuery.trim().toLowerCase();
    return FREE_RESOURCES.filter((r) => {
      if (resCat !== 'all' && r.category !== resCat) return false;
      if (resPlatform !== 'all' && r.platform !== resPlatform) return false;
      if (q) {
        const hay = `${r.title} ${r.creator} ${r.description} ${r.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [resCat, resPlatform, resQuery]);

  const whiteOpenings = useMemo(() => OPENINGS.filter((o) => o.side === 'white'), []);
  const blackOpenings = useMemo(() => OPENINGS.filter((o) => o.side === 'black'), []);

  const topTraps = useMemo(() => {
    const list: Array<{ opening: string; side: string; lineName: string; moves: string; plan: string }> = [];
    for (const op of OPENINGS) {
      for (const l of op.lines) {
        if (l.isTrap) {
          list.push({
            opening: op.shortName,
            side: op.side === 'white' ? 'W' : 'B',
            lineName: l.name,
            moves: l.moves.slice(0, 8).join(' '),
            plan: l.keyPlan,
          });
        }
      }
    }
    return list.slice(0, 10);
  }, []);

  const handleSaveUsername = () => {
    const clean = usernameDraft.trim().toLowerCase();
    if (!clean) {
      onToast('Username cannot be empty', 'warning');
      return;
    }
    onUpdateProgress((prev) => updateSettings(prev, { username: clean }));
    playSuccessSound();
    onToast(`Username set to ${clean}`, 'success');
  };

  const handleExport = () => {
    try {
      const json = exportProgressJson(progress);
      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chess-1500-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      onToast('Backup JSON downloaded', 'success');
    } catch {
      onToast('Could not export backup', 'error');
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const raw = await file.text();
      const parsed = importProgressJson(raw);
      onUpdateProgress(() => parsed);
      playSuccessSound();
      onToast('Progress restored from backup!', 'success');
    } catch {
      onToast('Invalid backup JSON file', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleConfirmReset = () => {
    const fresh = resetProgress();
    onUpdateProgress(() => fresh);
    setConfirmReset(false);
    triggerHaptic('medium');
    onToast('All local progress reset', 'info');
  };

  const toggleSetting = (key: keyof typeof progress.settings) => {
    const curr = progress.settings[key];
    if (typeof curr !== 'boolean') return;
    triggerHaptic('light');
    onUpdateProgress((prev) => updateSettings(prev, { [key]: !curr }));
  };

  const solvedCount = Object.values(progress.solvedPuzzles).filter((p) => p.solved).length;
  const masteredOpenings = Object.values(progress.openingMastery).filter((o) => o.mastered).length;
  const wonEndgames = Object.values(progress.endgameMastery).filter((e) => e.won).length;

  return (
    <div className="sv-page">
      {/* Sub-navigation */}
      <div className="sv-seg sv-seg-5 sv-no-print" role="tablist" aria-label="Book sections">
        {(
          [
            { id: 'pdf', label: 'PDF', aria: 'Master PDF' },
            { id: 'reader', label: 'Reader', aria: 'Reader' },
            { id: 'resources', label: 'Links', aria: 'Free Resources' },
            { id: 'cheatsheet', label: 'Cheat', aria: 'Cheat Sheet' },
            { id: 'settings', label: 'Settings', aria: 'Settings' },
          ] as Array<{ id: BookSub; label: string; aria: string }>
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

      {/* 1. MASTER PDF */}
      {sub === 'pdf' && (
        <>
          <section className="sv-pdf-cover">
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 10px',
                borderRadius: 999,
                background: 'rgba(217,155,56,0.16)',
                border: '1px solid rgba(217,155,56,0.34)',
                color: '#f0bf5d',
                fontSize: 11,
                fontWeight: 700,
                letterSpacing: '0.06em',
                marginBottom: 14,
              }}
            >
              MASTER PLAYBOOK · 100% FREE
            </div>

            <div
              aria-hidden="true"
              style={{
                fontSize: 44,
                lineHeight: 1,
                marginBottom: 12,
                color: '#d99b38',
                filter: 'drop-shadow(0 6px 18px rgba(217,155,56,0.28))',
              }}
            >
              &#9812;
            </div>

            <h1 className="sv-serif" style={{ fontSize: 27, lineHeight: 1.12, margin: '0 0 8px' }}>
              The 30-Day
              <br />
              800 → 1500 Chess Bible
            </h1>
            <p className="sv-muted" style={{ fontSize: 13, lineHeight: 1.45, margin: '0 auto 14px', maxWidth: 320 }}>
              Personalized Rapid Sprint Playbook for <strong style={{ color: '#f5f1e8' }}>bharatschess</strong> —
              strictly Blitz-analyzed, vector SVG boards, zero fluff.
            </p>

            <div className="sv-row" style={{ justifyContent: 'center', gap: 6, flexWrap: 'wrap', marginBottom: 16 }}>
              <span className="sv-badge sv-badge-gold sv-mono">1157 → 1500</span>
              <span className="sv-badge sv-badge-neutral">30 Days</span>
              <span className="sv-badge sv-badge-neutral">6W + 6B Openings</span>
              <span className="sv-badge sv-badge-neutral">22+ Endgames</span>
            </div>

            <div className="sv-col" style={{ gap: 8 }}>
              <a
                href={pdfUrl}
                download="the-30-day-800-to-1500-chess-bible.pdf"
                className="sv-btn sv-btn-gold"
                style={{ width: '100%' }}
                onClick={() => onToast('Downloading Master Chess Bible PDF...', 'success')}
              >
                <Download size={17} />
                Download Master PDF
              </a>
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="sv-btn sv-btn-ghost"
                style={{ width: '100%' }}
              >
                <FileText size={16} />
                Open PDF in Browser
                <ExternalLink size={13} />
              </a>
            </div>
          </section>

          <section className="sv-card sv-col" style={{ gap: 8 }}>
            <div className="sv-section-title">Inside This Edition</div>
            {TOC_ITEMS.map((item) => (
              <button
                key={item.title}
                type="button"
                className="sv-card-subtle"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  textAlign: 'left',
                  cursor: 'pointer',
                  gap: 10,
                }}
                onClick={() => {
                  setReaderDay(item.day);
                  setSub('reader');
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div className="sv-row" style={{ gap: 6, marginBottom: 2 }}>
                    <span className="sv-badge sv-badge-gold" style={{ fontSize: 10 }}>
                      {item.section}
                    </span>
                    <span className="sv-dim sv-mono" style={{ fontSize: 11 }}>
                      {item.range}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-1)' }}>
                    {item.title}
                  </div>
                </div>
                <ArrowRight size={15} color="#b5afa3" style={{ flexShrink: 0 }} />
              </button>
            ))}
          </section>

          <section className="sv-card">
            <div className="sv-section-title" style={{ marginBottom: 8 }}>Phone &amp; Print Tips</div>
            <div className="sv-col" style={{ gap: 7, fontSize: 12.5, color: 'var(--text-2)', lineHeight: 1.45 }}>
              <div>• <strong style={{ color: 'var(--text-1)' }}>On Phone:</strong> Save to Apple Books, Google Drive PDF viewer, or Files for crisp offline pinch-zoom over vector diagrams.</div>
              <div>• <strong style={{ color: 'var(--text-1)' }}>To Print:</strong> Final 2 pages are a standalone pull-out <em>Pre-Game Cheat Sheet</em> — print them for beside your desk!</div>
              <div>• <strong style={{ color: 'var(--text-1)' }}>Workbook:</strong> Cover the answer key appendix while solving the 30 graduated paper diagrams before checking.</div>
            </div>
          </section>
        </>
      )}

      {/* 2. INTERACTIVE DAY 1–30 READER */}
      {sub === 'reader' && activeDay && (
        <>
          <section className="sv-card" style={{ padding: 12 }}>
            <div className="sv-row-between">
              <button
                type="button"
                className="sv-btn sv-btn-ghost sv-btn-sm"
                style={{ width: 38, padding: 0 }}
                disabled={readerDay <= 1}
                onClick={() => setReaderDay((d) => Math.max(1, d - 1))}
              >
                <ChevronLeft size={16} />
              </button>
              <button
                type="button"
                className="sv-btn sv-btn-ghost sv-btn-sm sv-mono"
                onClick={() => setShowDayGrid((v) => !v)}
                style={{ color: 'var(--gold)', fontWeight: 700 }}
              >
                Day {activeDay.day} of 30 · Week {activeDay.week}
              </button>
              <button
                type="button"
                className="sv-btn sv-btn-ghost sv-btn-sm"
                style={{ width: 38, padding: 0 }}
                disabled={readerDay >= 30}
                onClick={() => setReaderDay((d) => Math.min(30, d + 1))}
              >
                <ChevronRight size={16} />
              </button>
            </div>
            {showDayGrid && (
              <div
                style={{
                  marginTop: 10,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(6, 1fr)',
                  gap: 5,
                }}
              >
                {CURRICULUM.map((d) => (
                  <button
                    key={d.day}
                    type="button"
                    className="sv-mono"
                    onClick={() => {
                      setReaderDay(d.day);
                      setShowDayGrid(false);
                    }}
                    style={{
                      minHeight: 34,
                      borderRadius: 8,
                      border: d.day === readerDay ? '1px solid var(--gold)' : '1px solid var(--border)',
                      background: d.day === readerDay ? 'var(--gold)' : 'var(--bg-2)',
                      color: d.day === readerDay ? '#14110a' : 'var(--text-1)',
                      fontWeight: 700,
                      fontSize: 12,
                      cursor: 'pointer',
                    }}
                  >
                    {d.day}
                  </button>
                ))}
              </div>
            )}
          </section>

          <article className="sv-card-elevated sv-col" style={{ gap: 14 }}>
            <div className="sv-row sv-wrap" style={{ gap: 6 }}>
              <span className="sv-badge sv-badge-gold">{activeDay.weekTitle}</span>
              <span className="sv-badge sv-badge-emerald sv-mono">Target {activeDay.targetElo}</span>
              <span className="sv-badge sv-badge-neutral">{activeDay.pdfSection}</span>
            </div>

            <div>
              <h2 className="sv-serif" style={{ fontSize: 24, lineHeight: 1.15, margin: '0 0 8px' }}>
                Day {activeDay.day}: {activeDay.title}
              </h2>
              <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--text-2)', margin: 0 }}>
                {activeDay.summary}
              </p>
            </div>

            <div className="sv-banner sv-banner-gold">
              <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.06em', color: '#d99b38', marginBottom: 3 }}>
                KEY CONCEPT
              </div>
              <div style={{ fontSize: 13.5, fontWeight: 600 }}>{activeDay.keyConcept}</div>
            </div>

            <div>
              <div className="sv-section-title" style={{ marginBottom: 8 }}>Core Lesson</div>
              <div className="sv-col" style={{ gap: 8 }}>
                {activeDay.lessonPoints.map((pt, idx) => (
                  <div key={idx} style={{ display: 'flex', gap: 10, fontSize: 13.5, lineHeight: 1.55 }}>
                    <span
                      className="sv-mono"
                      style={{
                        width: 22,
                        height: 22,
                        borderRadius: 6,
                        background: 'var(--gold-soft)',
                        color: 'var(--gold)',
                        display: 'grid',
                        placeItems: 'center',
                        fontSize: 11,
                        fontWeight: 700,
                        flexShrink: 0,
                        marginTop: 2,
                      }}
                    >
                      {idx + 1}
                    </span>
                    <span style={{ color: 'var(--text-1)' }}>{pt}</span>
                  </div>
                ))}
              </div>
            </div>

            <div
              style={{
                borderLeft: '3px solid #d99b38',
                paddingLeft: 12,
                background: 'rgba(217,155,56,0.06)',
                borderRadius: '0 10px 10px 0',
                padding: '10px 12px',
              }}
            >
              <div className="sv-section-title" style={{ color: '#d99b38', marginBottom: 6 }}>
                Golden Rules
              </div>
              <div className="sv-col" style={{ gap: 5, fontSize: 13, lineHeight: 1.45 }}>
                {activeDay.goldenRules.map((rule, idx) => (
                  <div key={idx}>&#9733; {rule}</div>
                ))}
              </div>
            </div>

            <div className="sv-banner sv-banner-amber sv-row" style={{ alignItems: 'flex-start', gap: 8 }}>
              <Clock size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 2 }}>10+0 CLOCK FOCUS</div>
                <div style={{ fontSize: 13 }}>{activeDay.clockFocus}</div>
              </div>
            </div>

            <div className="sv-banner sv-banner-crimson sv-row" style={{ alignItems: 'flex-start', gap: 8 }}>
              <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontSize: 11, fontWeight: 700, marginBottom: 2 }}>COMMON MISTAKE TO AVOID</div>
                <div style={{ fontSize: 13 }}>{activeDay.commonMistake}</div>
              </div>
            </div>

            {/* Live Drill Deep Links */}
            <div className="sv-col" style={{ gap: 8 }}>
              <div className="sv-section-title">Jump to Today&apos;s Live Drills</div>
              <div className="sv-row sv-wrap" style={{ gap: 6 }}>
                {activeDay.focusOpeningIds.map((oid) => {
                  const op = OPENINGS.find((o) => o.id === oid);
                  return (
                    <button
                      key={oid}
                      type="button"
                      className="sv-btn sv-btn-ghost sv-btn-sm"
                      onClick={() => onNavigate('openings', 'learn', oid)}
                    >
                      <BookOpen size={13} color="#84afe6" />
                      {op ? op.shortName : oid}
                    </button>
                  );
                })}
                {activeDay.focusThemes.slice(0, 3).map((th) => (
                  <button
                    key={th}
                    type="button"
                    className="sv-btn sv-btn-ghost sv-btn-sm"
                    onClick={() => onNavigate('train', 'tactics', th)}
                  >
                    <Sparkles size={13} color="#d99b38" />
                    {th}
                  </button>
                ))}
                {activeDay.focusEndgameIds.slice(0, 2).map((eid) => (
                  <button
                    key={eid}
                    type="button"
                    className="sv-btn sv-btn-ghost sv-btn-sm"
                    onClick={() => onNavigate('train', 'endgames', eid)}
                  >
                    Endgame: {eid}
                  </button>
                ))}
              </div>
            </div>

            {dayResources.length > 0 && (
              <div className="sv-col" style={{ gap: 6 }}>
                <div className="sv-section-title">Recommended Free Study</div>
                {dayResources.map((r) => (
                  <a
                    key={r.id}
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sv-card-subtle sv-row-between"
                    style={{ textDecoration: 'none', color: 'var(--text-1)' }}
                  >
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>{r.title}</div>
                      <div className="sv-dim" style={{ fontSize: 11 }}>{r.creator} · {r.platform}</div>
                    </div>
                    <ExternalLink size={14} color="#d99b38" />
                  </a>
                ))}
              </div>
            )}

            <div className="sv-row" style={{ gap: 8, paddingTop: 4 }}>
              <button
                type="button"
                className="sv-btn sv-btn-ghost"
                style={{ flex: 1 }}
                onClick={() => {
                  onUpdateProgress((prev) => ({ ...prev, currentDay: activeDay.day }));
                  onNavigate('today');
                  onToast(`Today set to Day ${activeDay.day}`, 'success');
                }}
              >
                Open in Today Hub
              </button>
              <button
                type="button"
                className="sv-btn sv-btn-gold"
                style={{ flex: 1 }}
                disabled={readerDay >= 30}
                onClick={() => {
                  setReaderDay((d) => Math.min(30, d + 1));
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                Next Day
                <ArrowRight size={14} />
              </button>
            </div>
          </article>
        </>
      )}

      {/* 3. FREE RESOURCES DIRECTORY */}
      {sub === 'resources' && (
        <>
          <section className="sv-card sv-col" style={{ gap: 9 }}>
            <div className="sv-row-between">
              <div className="sv-serif" style={{ fontSize: 19, fontWeight: 700 }}>
                100% Free Resources
              </div>
              <span className="sv-badge sv-badge-emerald">{filteredResources.length} links</span>
            </div>
            <div style={{ position: 'relative' }}>
              <Search
                size={15}
                color="#7d786e"
                style={{ position: 'absolute', left: 11, top: 13 }}
              />
              <input
                type="search"
                className="sv-input"
                style={{ paddingLeft: 34 }}
                placeholder="Search Lichess, Naroditsky, endgames..."
                value={resQuery}
                onChange={(e) => setResQuery(e.target.value)}
              />
            </div>
            <div className="sv-chip-row">
              {RESOURCE_CATS.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className={`sv-chip ${resCat === c.id ? 'active' : ''}`}
                  onClick={() => setResCat(c.id)}
                >
                  {c.label}
                </button>
              ))}
            </div>
            <div className="sv-chip-row">
              {PLATFORMS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  className={`sv-chip ${resPlatform === p.id ? 'active' : ''}`}
                  onClick={() => setResPlatform(p.id)}
                  style={{ minHeight: 30, fontSize: 11 }}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </section>

          <div className="sv-col" style={{ gap: 8 }}>
            {filteredResources.map((r) => (
              <div key={r.id} className="sv-card sv-col" style={{ gap: 7 }}>
                <div className="sv-row-between" style={{ alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ fontSize: 14.5, fontWeight: 700, lineHeight: 1.25 }}>
                      {r.title}
                    </div>
                    <div className="sv-dim" style={{ fontSize: 11.5, marginTop: 2 }}>
                      {r.creator} · {r.level}
                    </div>
                  </div>
                  <span className="sv-badge sv-badge-blue" style={{ textTransform: 'capitalize' }}>
                    {r.platform}
                  </span>
                </div>
                <p className="sv-muted" style={{ fontSize: 12.5, lineHeight: 1.45, margin: 0 }}>
                  {r.description}
                </p>
                <div className="sv-row-between sv-wrap" style={{ gap: 6 }}>
                  <span className="sv-badge sv-badge-emerald" style={{ fontSize: 10.5 }}>
                    {r.whyFree}
                  </span>
                  <a
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="sv-btn sv-btn-gold sv-btn-sm"
                  >
                    Open Free
                    <ExternalLink size={12} />
                  </a>
                </div>
              </div>
            ))}
            {filteredResources.length === 0 && (
              <div className="sv-card" style={{ textAlign: 'center', padding: 24 }}>
                <div className="sv-muted" style={{ fontSize: 13 }}>
                  No resources match that filter.
                </div>
                <button
                  type="button"
                  className="sv-btn sv-btn-ghost sv-btn-sm"
                  style={{ marginTop: 10 }}
                  onClick={() => {
                    setResCat('all');
                    setResPlatform('all');
                    setResQuery('');
                  }}
                >
                  Clear Filters
                </button>
              </div>
            )}
          </div>
        </>
      )}

      {/* 4. 1-PAGE PRE-GAME CHEAT SHEET */}
      {sub === 'cheatsheet' && (
        <div className="sv-col" style={{ gap: 10 }}>
          <section className="sv-card-elevated">
            <div className="sv-row-between">
              <div>
                <div className="sv-section-title" style={{ color: 'var(--gold)' }}>
                  Pre-Game Glance Card
                </div>
                <h2 className="sv-serif" style={{ fontSize: 21, margin: '2px 0 0' }}>
                  1500 Rapid Cheat Sheet
                </h2>
              </div>
              <button
                type="button"
                className="sv-btn sv-btn-ghost sv-btn-sm sv-no-print"
                onClick={() => window.print()}
              >
                <Printer size={14} />
                Print
              </button>
            </div>
          </section>

          <section className="sv-card sv-col" style={{ gap: 8 }}>
            <div className="sv-section-title">1. CCT Anti-Blunder Checklist (Every Move)</div>
            <div className="sv-grid-2">
              {[
                { k: 'C — Checks', d: 'Check opponent & your forcing checks first.' },
                { k: 'C — Captures', d: 'Scan all hanging pieces & exchanges.' },
                { k: 'T — Threats', d: 'What is my opponent threatening next move?' },
                { k: 'S — Safety', d: 'Does my move leave King/piece undefended?' },
              ].map((c) => (
                <div key={c.k} className="sv-card-subtle">
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--gold)' }}>{c.k}</div>
                  <div className="sv-muted" style={{ fontSize: 11.5, marginTop: 2 }}>{c.d}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="sv-card sv-col" style={{ gap: 8 }}>
            <div className="sv-section-title">2. 10+0 Rapid Clock Checkpoints</div>
            <div className="sv-grid-4">
              {[
                { m: 'Move 10', v: '≥ 9:00' },
                { m: 'Move 20', v: '≥ 5:30' },
                { m: 'Move 30', v: '≥ 2:30' },
                { m: 'Max <M25', v: '45 sec' },
              ].map((cp) => (
                <div key={cp.m} className="sv-card-subtle" style={{ textAlign: 'center', padding: 8 }}>
                  <div className="sv-dim" style={{ fontSize: 10 }}>{cp.m}</div>
                  <div className="sv-mono" style={{ fontSize: 13, fontWeight: 700 }}>{cp.v}</div>
                </div>
              ))}
            </div>
            <div className="sv-dim" style={{ fontSize: 11.5 }}>
              Rule: Never blitz a tactic in 2 seconds. Stop playing for the day after 2 losses in a row.
            </div>
          </section>

          <section className="sv-card sv-col" style={{ gap: 8 }}>
            <div className="sv-section-title">3. Your 6 White + 6 Black Openings</div>
            <div className="sv-grid-2">
              <div className="sv-col" style={{ gap: 5 }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#f5f1e8' }}>WHITE (6)</div>
                {whiteOpenings.map((o) => (
                  <div key={o.id} className="sv-card-subtle" style={{ padding: '7px 8px' }}>
                    <div className="sv-row-between" style={{ gap: 4 }}>
                      <span style={{ fontSize: 11.5, fontWeight: 700 }}>{o.shortName}</span>
                      <span className="sv-mono sv-dim" style={{ fontSize: 10 }}>
                        {o.bharatStats ? `${Math.round(o.bharatStats.winRate)}%` : o.eco}
                      </span>
                    </div>
                    <div className="sv-dim" style={{ fontSize: 10.5, marginTop: 2 }}>
                      {o.goldenRules[0]}
                    </div>
                  </div>
                ))}
              </div>
              <div className="sv-col" style={{ gap: 5 }}>
                <div style={{ fontSize: 11.5, fontWeight: 700, color: '#f5f1e8' }}>BLACK (6)</div>
                {blackOpenings.map((o) => (
                  <div key={o.id} className="sv-card-subtle" style={{ padding: '7px 8px' }}>
                    <div className="sv-row-between" style={{ gap: 4 }}>
                      <span style={{ fontSize: 11.5, fontWeight: 700 }}>{o.shortName}</span>
                      <span className="sv-mono sv-dim" style={{ fontSize: 10 }}>
                        {o.bharatStats ? `${Math.round(o.bharatStats.winRate)}%` : o.eco}
                      </span>
                    </div>
                    <div className="sv-dim" style={{ fontSize: 10.5, marginTop: 2 }}>
                      {o.goldenRules[0]}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="sv-card sv-col" style={{ gap: 6 }}>
            <div className="sv-section-title">4. Top 10 Traps to Know</div>
            {topTraps.map((t, i) => (
              <div
                key={`${t.opening}-${i}`}
                style={{
                  display: 'flex',
                  gap: 8,
                  padding: '6px 0',
                  borderBottom: i === topTraps.length - 1 ? 0 : '1px solid var(--border)',
                }}
              >
                <span className="sv-mono sv-dim" style={{ fontSize: 11, width: 20, flexShrink: 0 }}>
                  {i + 1}.
                </span>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 700 }}>
                    [{t.side}] {t.opening}: {t.lineName}
                  </div>
                  <div className="sv-mono" style={{ fontSize: 10.5, color: 'var(--gold)' }}>
                    {t.moves}
                  </div>
                </div>
              </div>
            ))}
          </section>

          <section className="sv-card sv-col" style={{ gap: 5 }}>
            <div className="sv-section-title">5. Endgame Golden Rules</div>
            {[
              'Activate your King the instant Queens leave the board.',
              'Rooks belong behind passed pawns — yours OR your opponent’s.',
              'Rule of the Square: can the defending King catch a lone pawn?',
              '6th-rank key squares: reach them ahead of your pawn to force promotion.',
              'Philidor (Draw): keep Rook on 3rd rank until pawn advances, then check from behind.',
              'Lucena (Win): build the bridge on the 4th rank with your Rook.',
              'Before resigning or flagging: check stalemate & perpetual checks!',
            ].map((rule, idx) => (
              <div key={idx} style={{ fontSize: 12, lineHeight: 1.4, color: 'var(--text-2)' }}>
                <strong style={{ color: '#67c491' }}>✓</strong> {rule}
              </div>
            ))}
          </section>
        </div>
      )}

      {/* 5. SETTINGS */}
      {sub === 'settings' && (
        <div className="sv-col" style={{ gap: 10 }}>
          <section className="sv-card sv-col" style={{ gap: 10 }}>
            <div className="sv-row" style={{ gap: 6 }}>
              <SettingsIcon size={15} color="#d99b38" />
              <span style={{ fontSize: 14, fontWeight: 700 }}>Profile</span>
            </div>
            <div className="sv-row" style={{ gap: 8 }}>
              <input
                type="text"
                className="sv-input sv-mono"
                value={usernameDraft}
                onChange={(e) => setUsernameDraft(e.target.value)}
                placeholder="Chess.com username"
              />
              <button type="button" className="sv-btn sv-btn-gold sv-btn-sm" onClick={handleSaveUsername}>
                Save
              </button>
            </div>
            <div className="sv-dim" style={{ fontSize: 11 }}>
              Baseline snapshot loaded from <strong style={{ color: 'var(--text-2)' }}>{BHARAT_REPORT.username}</strong> ({BHARAT_REPORT.blitzSummary.gamesAnalyzed} Blitz games, zero bullet).
            </div>
          </section>

          <section className="sv-card sv-col" style={{ gap: 10 }}>
            <div className="sv-section-title">Board Theme</div>
            <div className="sv-grid-3">
              {BOARD_THEMES.map((t) => {
                const active = progress.settings.boardTheme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      triggerHaptic('light');
                      onUpdateProgress((prev) => updateSettings(prev, { boardTheme: t.id }));
                    }}
                    style={{
                      padding: 10,
                      borderRadius: 12,
                      background: active ? 'var(--gold-soft)' : 'var(--bg-2)',
                      border: active ? '1.5px solid var(--gold)' : '1px solid var(--border)',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 7,
                    }}
                  >
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 7,
                        overflow: 'hidden',
                        display: 'grid',
                        gridTemplateColumns: '1fr 1fr',
                        gridTemplateRows: '1fr 1fr',
                        border: '1px solid rgba(0,0,0,0.35)',
                      }}
                    >
                      <span style={{ background: t.light }} />
                      <span style={{ background: t.dark }} />
                      <span style={{ background: t.dark }} />
                      <span style={{ background: t.light }} />
                    </div>
                    <span style={{ fontSize: 12, fontWeight: 700, color: active ? 'var(--gold)' : 'var(--text-1)' }}>
                      {t.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="sv-card sv-col" style={{ gap: 2 }}>
            <div className="sv-section-title" style={{ marginBottom: 6 }}>Board &amp; Trainer Preferences</div>
            {(
              [
                { key: 'soundEnabled', label: 'Sound Effects', desc: 'Crisp wood move, capture, check & solve cues' },
                { key: 'hapticsEnabled', label: 'Haptic Feedback', desc: 'Subtle vibration on mobile taps & errors' },
                { key: 'cctGuardrail', label: 'CCT Anti-Blunder Guardrail', desc: 'Coach Bot checks hanging pieces before committing' },
                { key: 'showCoordinates', label: 'Board Coordinates', desc: 'Show a–h and 1–8 along edge squares' },
                { key: 'showLegalDots', label: 'Legal Move Dots', desc: 'Display valid target squares when selecting a piece' },
                { key: 'autoFlipByTurn', label: 'Auto-Flip by Turn', desc: 'Optional perspective flip in free study' },
              ] as const
            ).map((item, idx, arr) => {
              const on = Boolean(progress.settings[item.key]);
              return (
                <div
                  key={item.key}
                  className="sv-row-between"
                  style={{
                    padding: '10px 0',
                    borderBottom: idx === arr.length - 1 ? 0 : '1px solid var(--border)',
                  }}
                >
                  <div style={{ paddingRight: 10 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 600 }}>{item.label}</div>
                    <div className="sv-dim" style={{ fontSize: 11.5 }}>{item.desc}</div>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={on}
                    className={`sv-switch ${on ? 'on' : ''}`}
                    onClick={() => toggleSetting(item.key)}
                  >
                    <span className="sv-switch-knob" />
                  </button>
                </div>
              );
            })}
          </section>

          <section className="sv-card sv-col" style={{ gap: 10 }}>
            <div className="sv-row" style={{ gap: 6 }}>
              <ShieldCheck size={15} color="#67c491" />
              <span style={{ fontSize: 14, fontWeight: 700 }}>Progress Snapshot</span>
            </div>
            <div className="sv-grid-3">
              <div className="sv-card-subtle" style={{ textAlign: 'center', padding: 8 }}>
                <div className="sv-mono" style={{ fontSize: 17, fontWeight: 700 }}>{solvedCount}</div>
                <div className="sv-dim" style={{ fontSize: 10.5 }}>Puzzles</div>
              </div>
              <div className="sv-card-subtle" style={{ textAlign: 'center', padding: 8 }}>
                <div className="sv-mono" style={{ fontSize: 17, fontWeight: 700 }}>{masteredOpenings}</div>
                <div className="sv-dim" style={{ fontSize: 10.5 }}>Lines</div>
              </div>
              <div className="sv-card-subtle" style={{ textAlign: 'center', padding: 8 }}>
                <div className="sv-mono" style={{ fontSize: 17, fontWeight: 700 }}>{wonEndgames}</div>
                <div className="sv-dim" style={{ fontSize: 10.5 }}>Endgames</div>
              </div>
            </div>
            <div className="sv-grid-2">
              <button type="button" className="sv-btn sv-btn-ghost sv-btn-sm" onClick={handleExport}>
                <Download size={14} />
                Export JSON
              </button>
              <button
                type="button"
                className="sv-btn sv-btn-ghost sv-btn-sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={14} />
                Import JSON
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={handleImportFile}
            />
          </section>

          <section className="sv-card" style={{ borderColor: 'rgba(214,90,82,0.28)' }}>
            {!confirmReset ? (
              <div className="sv-row-between">
                <div>
                  <div style={{ fontSize: 13.5, fontWeight: 700, color: '#eb7c74' }}>Reset Progress</div>
                  <div className="sv-dim" style={{ fontSize: 11.5 }}>
                    Clears local XP, streaks, queue, and saved games.
                  </div>
                </div>
                <button
                  type="button"
                  className="sv-btn sv-btn-crimson sv-btn-sm"
                  onClick={() => setConfirmReset(true)}
                >
                  <RotateCcw size={13} />
                  Reset
                </button>
              </div>
            ) : (
              <div className="sv-col" style={{ gap: 8 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#f08e87' }}>
                  Are you sure? Export a JSON backup first if you want to keep your history.
                </div>
                <div className="sv-row" style={{ gap: 8 }}>
                  <button
                    type="button"
                    className="sv-btn sv-btn-ghost sv-btn-sm"
                    style={{ flex: 1 }}
                    onClick={() => setConfirmReset(false)}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="sv-btn sv-btn-crimson sv-btn-sm"
                    style={{ flex: 1 }}
                    onClick={handleConfirmReset}
                  >
                    Yes, Reset Everything
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      )}
    </div>
  );
}
