import React, { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AppTab, RouteIntent, UserProgress } from './lib/types';
import {
  getTotalDueCount,
  loadProgress,
  resetProgress,
  saveProgress,
} from './lib/storage';
import { CURRICULUM } from './data/curriculum';
import { setAudioConfig } from './lib/audio';
import BottomNav from './components/BottomNav';
import Toast from './components/Toast';
import TodayHub from './views/TodayHub';
import TrainView from './views/TrainView';
import OpeningsView from './views/OpeningsView';
import AnalyzeView from './views/AnalyzeView';
import BookView from './views/BookView';

export type ToastTone = 'info' | 'success' | 'warning' | 'error';

export interface ViewCommonProps {
  progress: UserProgress;
  onUpdateProgress: (updater: (prev: UserProgress) => UserProgress) => void;
  onNavigate: (tab: AppTab, sub?: string, id?: string) => void;
  onToast: (message: string, tone?: ToastTone) => void;
  intent: RouteIntent | null;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

class AppErrorBoundary extends Component<{ children: React.ReactNode }, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  componentDidCatch(error: Error) {
    console.error('1500 Sprint ErrorBoundary:', error);
  }

  handleReload = () => {
    window.location.reload();
  };

  handleReset = () => {
    resetProgress();
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div
        style={{
          minHeight: '100dvh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 20,
          background: 'var(--bg-0, #0e1012)',
          color: 'var(--text-1, #f5f1e8)',
        }}
      >
        <div
          style={{
            width: '100%',
            maxWidth: 420,
            background: 'var(--bg-1, #15181c)',
            border: '1px solid var(--border, rgba(255,244,224,0.1))',
            borderRadius: 18,
            padding: 24,
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: 32, marginBottom: 8 }}>&#9812;</div>
          <h1 style={{ fontFamily: 'Fraunces, serif', fontSize: 22, marginBottom: 8 }}>
            Board hiccup detected
          </h1>
          <p style={{ fontSize: 13, color: 'var(--text-2, #b5afa3)', marginBottom: 16 }}>
            {this.state.message}
          </p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
            <button type="button" className="sv-btn sv-btn-gold" onClick={this.handleReload}>
              Reload App
            </button>
            <button type="button" className="sv-btn sv-btn-ghost" onClick={this.handleReset}>
              Reset Saved Data
            </button>
          </div>
        </div>
      </div>
    );
  }
}

const VIEW_STYLES = `
/* Shared view primitives scoped under .sv-* */
.sv-page {
  display: flex;
  flex-direction: column;
  gap: 12px;
  animation: svFadeIn 0.2s ease-out;
}

@keyframes svFadeIn {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes svShake {
  0%, 100% { transform: translateX(0); }
  20% { transform: translateX(-6px); }
  40% { transform: translateX(6px); }
  60% { transform: translateX(-4px); }
  80% { transform: translateX(4px); }
}

@keyframes svPulseSoft {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.65; }
}

.sv-shake {
  animation: svShake 0.34s ease-in-out;
}

.sv-pulse {
  animation: svPulseSoft 1.2s ease-in-out infinite;
}

.sv-card {
  background: var(--bg-1, #15181c);
  border: 1px solid var(--border, rgba(255, 244, 224, 0.08));
  border-radius: 16px;
  padding: 14px;
}

.sv-card-elevated {
  background: linear-gradient(155deg, rgba(217, 155, 56, 0.09) 0%, var(--bg-2, #1d2127) 38%, var(--bg-1, #15181c) 100%);
  border: 1px solid rgba(217, 155, 56, 0.22);
  border-radius: 18px;
  padding: 16px;
}

.sv-card-subtle {
  background: var(--bg-2, #1d2127);
  border: 1px solid var(--border, rgba(255, 244, 224, 0.08));
  border-radius: 12px;
  padding: 10px 12px;
}

.sv-serif {
  font-family: 'Fraunces', Georgia, serif;
  letter-spacing: -0.015em;
}

.sv-mono {
  font-family: 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace;
}

.sv-muted {
  color: var(--text-2, #b5afa3);
}

.sv-dim {
  color: var(--text-3, #7d786e);
}

.sv-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.sv-row-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.sv-wrap {
  flex-wrap: wrap;
}

.sv-col {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.sv-seg {
  display: flex;
  gap: 4px;
  background: var(--bg-1, #15181c);
  border: 1px solid var(--border, rgba(255, 244, 224, 0.08));
  border-radius: 13px;
  padding: 4px;
  overflow-x: auto;
  scrollbar-width: none;
}
.sv-seg::-webkit-scrollbar { display: none; }

.sv-seg-btn {
  flex: 1 0 auto;
  min-height: 38px;
  padding: 6px 10px;
  border: 0;
  border-radius: 9px;
  background: transparent;
  color: var(--text-2, #b5afa3);
  font-family: 'Inter', sans-serif;
  font-size: 12.5px;
  font-weight: 600;
  cursor: pointer;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  transition: background 0.16s ease, color 0.16s ease, transform 0.1s ease;
}
.sv-seg-btn:active { transform: scale(0.97); }
.sv-seg-btn.active {
  background: var(--gold-soft, rgba(217, 155, 56, 0.16));
  color: var(--gold, #d99b38);
  box-shadow: inset 0 0 0 1px rgba(217, 155, 56, 0.34);
}
.sv-seg-5 {
  gap: 3px;
  overflow-x: hidden;
}
.sv-seg-5 .sv-seg-btn {
  flex: 1 1 0;
  min-width: 0;
  padding: 6px 2px;
  font-size: 11px;
  letter-spacing: -0.015em;
  text-align: center;
}

.sv-chip-row {
  display: flex;
  gap: 6px;
  overflow-x: auto;
  padding-bottom: 2px;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}
.sv-chip-row::-webkit-scrollbar { display: none; }

.sv-chip {
  flex: 0 0 auto;
  min-height: 34px;
  padding: 5px 11px;
  border-radius: 999px;
  border: 1px solid var(--border, rgba(255, 244, 224, 0.1));
  background: var(--bg-1, #15181c);
  color: var(--text-2, #b5afa3);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 4px;
  transition: all 0.15s ease;
}
.sv-chip:active { transform: scale(0.96); }
.sv-chip.active {
  background: var(--gold, #d99b38);
  border-color: var(--gold, #d99b38);
  color: #14110a;
}

.sv-badge {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 3px 8px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.02em;
  white-space: nowrap;
}
.sv-badge-gold { background: rgba(217, 155, 56, 0.16); color: var(--gold, #d99b38); border: 1px solid rgba(217, 155, 56, 0.28); }
.sv-badge-emerald { background: rgba(78, 166, 118, 0.16); color: #67c491; border: 1px solid rgba(78, 166, 118, 0.3); }
.sv-badge-crimson { background: rgba(214, 90, 82, 0.16); color: #eb7c74; border: 1px solid rgba(214, 90, 82, 0.3); }
.sv-badge-amber { background: rgba(226, 169, 59, 0.16); color: #f0bf5d; border: 1px solid rgba(226, 169, 59, 0.3); }
.sv-badge-blue { background: rgba(95, 143, 207, 0.16); color: #84afe6; border: 1px solid rgba(95, 143, 207, 0.3); }
.sv-badge-neutral { background: var(--bg-3, #262b33); color: var(--text-2, #b5afa3); border: 1px solid var(--border, rgba(255, 244, 224, 0.08)); }

.sv-btn {
  min-height: 44px;
  padding: 0 14px;
  border-radius: 12px;
  border: 1px solid transparent;
  font-family: 'Inter', sans-serif;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  text-decoration: none;
  transition: transform 0.1s ease, background 0.16s ease, border-color 0.16s ease, opacity 0.16s ease;
}
.sv-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.sv-btn:not(:disabled):active { transform: scale(0.97); }
.sv-btn-sm { min-height: 36px; padding: 0 10px; font-size: 12px; border-radius: 10px; }
.sv-btn-icon { width: 42px; min-height: 42px; padding: 0; border-radius: 11px; }

.sv-btn-gold {
  background: var(--gold, #d99b38);
  color: #14110a;
}
.sv-btn-gold:not(:disabled):hover { filter: brightness(1.06); }

.sv-btn-emerald {
  background: var(--emerald, #4ea676);
  color: #0b1610;
}

.sv-btn-crimson {
  background: rgba(214, 90, 82, 0.18);
  border-color: rgba(214, 90, 82, 0.4);
  color: #f08e87;
}

.sv-btn-ghost {
  background: var(--bg-2, #1d2127);
  border-color: var(--border, rgba(255, 244, 224, 0.1));
  color: var(--text-1, #f5f1e8);
}

.sv-btn-outline {
  background: transparent;
  border-color: var(--border, rgba(255, 244, 224, 0.16));
  color: var(--text-2, #b5afa3);
}

.sv-input, .sv-textarea {
  width: 100%;
  background: var(--bg-0, #0e1012);
  border: 1px solid var(--border, rgba(255, 244, 224, 0.14));
  border-radius: 11px;
  padding: 10px 12px;
  color: var(--text-1, #f5f1e8);
  font-family: 'Inter', sans-serif;
  font-size: 14px;
  outline: none;
  box-sizing: border-box;
}
.sv-input:focus, .sv-textarea:focus {
  border-color: var(--gold, #d99b38);
  box-shadow: 0 0 0 3px rgba(217, 155, 56, 0.14);
}
.sv-textarea {
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  min-height: 140px;
  resize: vertical;
}

.sv-progress-track {
  width: 100%;
  height: 8px;
  border-radius: 999px;
  background: var(--bg-3, #262b33);
  overflow: hidden;
  position: relative;
}
.sv-progress-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.3s ease;
}

.sv-board-frame {
  width: 100%;
  display: flex;
  gap: 6px;
  align-items: stretch;
}
.sv-board-wrap {
  flex: 1;
  min-width: 0;
  border-radius: 12px;
  overflow: hidden;
}
.sv-eval-col {
  width: 24px;
  flex: 0 0 24px;
  display: flex;
  align-items: stretch;
}

.sv-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
}
.sv-grid-3 {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
.sv-grid-4 {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
}

.sv-section-title {
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-3, #7d786e);
}

.sv-divider {
  height: 1px;
  background: var(--border, rgba(255, 244, 224, 0.08));
  border: 0;
  margin: 4px 0;
}

.sv-banner {
  border-radius: 12px;
  padding: 10px 12px;
  font-size: 13px;
  line-height: 1.42;
}
.sv-banner-gold { background: rgba(217, 155, 56, 0.12); border: 1px solid rgba(217, 155, 56, 0.28); color: var(--text-1, #f5f1e8); }
.sv-banner-emerald { background: rgba(78, 166, 118, 0.13); border: 1px solid rgba(78, 166, 118, 0.3); color: #d8f5e5; }
.sv-banner-crimson { background: rgba(214, 90, 82, 0.14); border: 1px solid rgba(214, 90, 82, 0.34); color: #f8d7d5; }
.sv-banner-amber { background: rgba(226, 169, 59, 0.14); border: 1px solid rgba(226, 169, 59, 0.34); color: #fceac2; }

.sv-move-strip {
  display: flex;
  gap: 4px;
  overflow-x: auto;
  padding: 6px;
  border-radius: 11px;
  background: var(--bg-1, #15181c);
  border: 1px solid var(--border, rgba(255, 244, 224, 0.08));
  scrollbar-width: none;
}
.sv-move-strip::-webkit-scrollbar { display: none; }

.sv-move-pill {
  flex: 0 0 auto;
  padding: 4px 8px;
  border-radius: 7px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 12px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-2, #b5afa3);
  cursor: pointer;
}
.sv-move-pill.active {
  background: var(--gold-soft, rgba(217, 155, 56, 0.18));
  color: var(--gold, #d99b38);
  border-color: rgba(217, 155, 56, 0.35);
}

.sv-switch {
  position: relative;
  width: 46px;
  height: 26px;
  border-radius: 999px;
  background: var(--bg-3, #262b33);
  border: 1px solid var(--border, rgba(255, 244, 224, 0.12));
  cursor: pointer;
  transition: background 0.18s ease;
  flex-shrink: 0;
  padding: 0;
}
.sv-switch.on {
  background: var(--emerald, #4ea676);
  border-color: var(--emerald, #4ea676);
}
.sv-switch-knob {
  position: absolute;
  top: 2px;
  left: 2px;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background: #f5f1e8;
  transition: transform 0.18s ease;
}
.sv-switch.on .sv-switch-knob {
  transform: translateX(20px);
}

.sv-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 60;
  background: rgba(8, 10, 12, 0.78);
  backdrop-filter: blur(4px);
  display: flex;
  align-items: flex-end;
  justify-content: center;
  padding: 12px;
}
.sv-modal-sheet {
  width: 100%;
  max-width: 500px;
  max-height: 88dvh;
  overflow-y: auto;
  background: var(--bg-1, #15181c);
  border: 1px solid var(--border, rgba(255, 244, 224, 0.12));
  border-radius: 20px;
  padding: 16px;
  box-shadow: 0 24px 60px rgba(0, 0, 0, 0.55);
}

.sv-check-btn {
  width: 26px;
  height: 26px;
  border-radius: 8px;
  border: 1.5px solid var(--text-3, #7d786e);
  background: transparent;
  color: #101612;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  cursor: pointer;
  transition: all 0.15s ease;
}
.sv-check-btn.done {
  background: var(--emerald, #4ea676);
  border-color: var(--emerald, #4ea676);
}

.sv-pdf-cover {
  background: linear-gradient(155deg, #1d2026 0%, #121418 58%, #1c1811 100%);
  border: 1px solid rgba(217, 155, 56, 0.36);
  border-radius: 20px;
  padding: 24px 18px;
  position: relative;
  overflow: hidden;
  text-align: center;
}

@media print {
  .sv-no-print { display: none !important; }
  .app-shell { max-width: none !important; background: #ffffff !important; color: #111 !important; box-shadow: none !important; }
  .app-main { padding: 0 !important; }
  .sv-card, .sv-card-subtle { background: #fff !important; border-color: #ccc !important; color: #111 !important; }
  .sv-muted, .sv-dim { color: #444 !important; }
}
`;

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgress());
  const [activeTab, setActiveTab] = useState<AppTab>('today');
  const [intent, setIntent] = useState<RouteIntent | null>(null);
  const [pendingPgn, setPendingPgn] = useState<{ pgn: string; color: 'w' | 'b'; title?: string } | null>(null);
  const [toast, setToast] = useState<{ message: string; tone: ToastTone; id: number } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    setAudioConfig({
      soundEnabled: progress.settings.soundEnabled,
      hapticsEnabled: progress.settings.hapticsEnabled,
    });
  }, [progress.settings.soundEnabled, progress.settings.hapticsEnabled]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const onToast = useCallback((message: string, tone: ToastTone = 'info') => {
    const id = Date.now() + Math.random();
    setToast({ message, tone, id });
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast((curr) => (curr && curr.id === id ? null : curr));
    }, 3200);
  }, []);

  const onUpdateProgress = useCallback(
    (updater: (prev: UserProgress) => UserProgress) => {
      setProgress((prev) => {
        const next = updater(prev);
        if (next === prev) return prev;
        // Detect any auto-completed tasks on the current day and celebrate!
        if (activeTab !== 'today') {
          const dayData = CURRICULUM.find((d) => d.day === next.currentDay);
          if (dayData) {
            const newlyDone = dayData.tasks.filter(
              (t) =>
                next.completedTasks[`${next.currentDay}:${t.id}`] &&
                !prev.completedTasks[`${next.currentDay}:${t.id}`]
            );
            if (newlyDone.length > 0) {
              window.setTimeout(() => {
                onToast(
                  newlyDone.length === 1
                    ? `Day ${next.currentDay} Task Done: ${newlyDone[0].label}`
                    : `${newlyDone.length} Day ${next.currentDay} tasks auto-completed!`,
                  'success'
                );
              }, 80);
            }
          }
        }
        return next;
      });
    },
    [activeTab, onToast]
  );

  const onNavigate = useCallback((tab: AppTab, sub?: string, id?: string) => {
    setActiveTab(tab);
    setIntent({ tab, sub, id, nonce: Date.now() + Math.floor(Math.random() * 1000) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleAnalyzePgn = useCallback(
    (pgn: string, color: 'w' | 'b', title?: string) => {
      setPendingPgn({ pgn, color, title });
      onNavigate('analyze', 'review', 'pending_pgn');
    },
    [onNavigate]
  );

  const dueCount = useMemo(() => getTotalDueCount(progress), [progress]);
  const toastKind = toast?.tone === 'warning' ? 'gold' : toast?.tone ?? 'info';

  return (
    <AppErrorBoundary>
      <style>{VIEW_STYLES}</style>
      <div className="app-shell" data-board-theme={progress.settings.boardTheme}>
        <main className="app-main">
          {activeTab === 'today' && (
            <TodayHub
              progress={progress}
              onUpdateProgress={onUpdateProgress}
              onNavigate={onNavigate}
              onToast={onToast}
              intent={intent?.tab === 'today' ? intent : null}
            />
          )}
          {activeTab === 'train' && (
            <TrainView
              progress={progress}
              onUpdateProgress={onUpdateProgress}
              onNavigate={onNavigate}
              onToast={onToast}
              intent={intent?.tab === 'train' ? intent : null}
              onAnalyzePgn={handleAnalyzePgn}
            />
          )}
          {activeTab === 'openings' && (
            <OpeningsView
              progress={progress}
              onUpdateProgress={onUpdateProgress}
              onNavigate={onNavigate}
              onToast={onToast}
              intent={intent?.tab === 'openings' ? intent : null}
              onAnalyzePgn={handleAnalyzePgn}
            />
          )}
          {activeTab === 'analyze' && (
            <AnalyzeView
              progress={progress}
              onUpdateProgress={onUpdateProgress}
              onNavigate={onNavigate}
              onToast={onToast}
              intent={intent?.tab === 'analyze' ? intent : null}
              pendingPgn={pendingPgn}
              onClearPendingPgn={() => setPendingPgn(null)}
            />
          )}
          {activeTab === 'book' && (
            <BookView
              progress={progress}
              onUpdateProgress={onUpdateProgress}
              onNavigate={onNavigate}
              onToast={onToast}
              intent={intent?.tab === 'book' ? intent : null}
            />
          )}
        </main>

        <div className="sv-no-print">
          <BottomNav
            activeTab={activeTab}
            onSelect={(tab: AppTab) => {
              setActiveTab(tab);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            dueCount={dueCount}
          />
          {toast && (
            <Toast
              message={toast.message}
              kind={toastKind}
              onDismiss={() => setToast(null)}
            />
          )}
        </div>
      </div>
    </AppErrorBoundary>
  );
}
