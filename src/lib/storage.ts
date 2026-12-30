import { isDue, updateSm2Item } from './sm2';
import type {
  AnalyzedGame,
  Puzzle,
  ReviewItem,
  UserProgress,
  UserSettings,
} from './types';

export const STORAGE_KEY = 'chess_1500_sprint_progress_v1';
const CURRENT_VERSION = 1;

export function todayStr(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function daysBetween(dateA: string, dateB: string): number {
  const [ay, am, ad] = dateA.split('-').map(Number);
  const [by, bm, bd] = dateB.split('-').map(Number);
  if (!ay || !am || !ad || !by || !bm || !bd) return 999;
  const aUtc = Date.UTC(ay, am - 1, ad);
  const bUtc = Date.UTC(by, bm - 1, bd);
  return Math.round((bUtc - aUtc) / (24 * 60 * 60 * 1000));
}

export function createDefaultProgress(): UserProgress {
  return {
    version: CURRENT_VERSION,
    currentDay: 1,
    streak: 0,
    lastActiveDate: null,
    xp: 0,
    completedTasks: {},
    solvedPuzzles: {},
    openingMastery: {},
    endgameMastery: {},
    sm2Queue: {},
    personalBlunders: [],
    savedAnalyses: [],
    woodpecker: {
      cycle: 1,
      startedAt: null,
      completedIds: [],
      correctIds: [],
      elapsedMs: 0,
      history: [],
    },
    rapidHistory: [
      {
        date: '2026-12-30',
        rating: 1157,
        note: 'Starting Chess.com Rapid',
      },
    ],
    clockViolations: 0,
    coachGamesPlayed: 0,
    settings: {
      username: 'bharatschess',
      boardTheme: 'emerald',
      soundEnabled: true,
      hapticsEnabled: true,
      cctGuardrail: true,
      showCoordinates: true,
      showLegalDots: true,
      autoFlipByTurn: false,
    },
  };
}

function hydrateProgress(raw: unknown): UserProgress {
  const base = createDefaultProgress();
  if (!raw || typeof raw !== 'object') return base;
  const obj = raw as Partial<UserProgress>;
  return {
    ...base,
    ...obj,
    version: CURRENT_VERSION,
    currentDay:
      typeof obj.currentDay === 'number' && obj.currentDay >= 1 && obj.currentDay <= 30
        ? Math.round(obj.currentDay)
        : base.currentDay,
    streak: typeof obj.streak === 'number' && obj.streak >= 0 ? obj.streak : 0,
    lastActiveDate: typeof obj.lastActiveDate === 'string' ? obj.lastActiveDate : null,
    xp: typeof obj.xp === 'number' && obj.xp >= 0 ? obj.xp : 0,
    completedTasks:
      obj.completedTasks && typeof obj.completedTasks === 'object' ? { ...obj.completedTasks } : {},
    solvedPuzzles:
      obj.solvedPuzzles && typeof obj.solvedPuzzles === 'object' ? { ...obj.solvedPuzzles } : {},
    openingMastery:
      obj.openingMastery && typeof obj.openingMastery === 'object' ? { ...obj.openingMastery } : {},
    endgameMastery:
      obj.endgameMastery && typeof obj.endgameMastery === 'object' ? { ...obj.endgameMastery } : {},
    sm2Queue: obj.sm2Queue && typeof obj.sm2Queue === 'object' ? { ...obj.sm2Queue } : {},
    personalBlunders: Array.isArray(obj.personalBlunders) ? obj.personalBlunders : [],
    savedAnalyses: Array.isArray(obj.savedAnalyses) ? obj.savedAnalyses : [],
    woodpecker: {
      ...base.woodpecker,
      ...(obj.woodpecker && typeof obj.woodpecker === 'object' ? obj.woodpecker : {}),
      completedIds: Array.isArray(obj.woodpecker?.completedIds) ? obj.woodpecker.completedIds : [],
      correctIds: Array.isArray(obj.woodpecker?.correctIds) ? obj.woodpecker.correctIds : [],
      history: Array.isArray(obj.woodpecker?.history) ? obj.woodpecker.history : [],
    },
    rapidHistory:
      Array.isArray(obj.rapidHistory) && obj.rapidHistory.length > 0
        ? obj.rapidHistory
        : base.rapidHistory,
    clockViolations: typeof obj.clockViolations === 'number' ? obj.clockViolations : 0,
    coachGamesPlayed: typeof obj.coachGamesPlayed === 'number' ? obj.coachGamesPlayed : 0,
    settings: {
      ...base.settings,
      ...(obj.settings && typeof obj.settings === 'object' ? obj.settings : {}),
      username:
        typeof obj.settings?.username === 'string' && obj.settings.username.trim()
          ? obj.settings.username.trim()
          : 'bharatschess',
    },
  };
}

export function loadProgress(): UserProgress {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createDefaultProgress();
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultProgress();
    return hydrateProgress(JSON.parse(raw));
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(p: UserProgress): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(p));
  } catch {
    // Handle storage quota overflow gracefully by trimming older analyses
    try {
      const trimmed: UserProgress = {
        ...p,
        savedAnalyses: p.savedAnalyses.slice(0, 8),
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(trimmed));
    } catch {
      // Private browsing or blocked storage — keep running in memory
    }
  }
}

export function resetProgress(): UserProgress {
  const fresh = createDefaultProgress();
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage error
  }
  saveProgress(fresh);
  return fresh;
}

export function exportProgressJson(p: UserProgress): string {
  return JSON.stringify(p, null, 2);
}

export function importProgressJson(raw: string): UserProgress {
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid progress JSON backup.');
  }
  const hydrated = hydrateProgress(parsed);
  saveProgress(hydrated);
  return hydrated;
}

function touchActivity(p: UserProgress): { streak: number; lastActiveDate: string } {
  const today = todayStr();
  if (!p.lastActiveDate) {
    return { streak: 1, lastActiveDate: today };
  }
  const diff = daysBetween(p.lastActiveDate, today);
  if (diff <= 0) {
    return { streak: Math.max(1, p.streak), lastActiveDate: today };
  }
  if (diff === 1) {
    return { streak: p.streak + 1, lastActiveDate: today };
  }
  return { streak: 1, lastActiveDate: today };
}

export function getStreakAdjusted(p: UserProgress): number {
  if (!p.lastActiveDate || p.streak <= 0) return 0;
  const diff = daysBetween(p.lastActiveDate, todayStr());
  return diff <= 1 ? p.streak : 0;
}

export function recordTaskToggle(p: UserProgress, day: number, taskId: string): UserProgress {
  const key = `${day}:${taskId}`;
  const wasDone = Boolean(p.completedTasks[key]);
  const nextDone = !wasDone;
  const completedTasks = { ...p.completedTasks };
  if (nextDone) {
    completedTasks[key] = true;
  } else {
    delete completedTasks[key];
  }
  const xpDelta = nextDone ? 25 : -25;
  const activity = nextDone ? touchActivity(p) : { streak: p.streak, lastActiveDate: p.lastActiveDate };
  const next: UserProgress = {
    ...p,
    ...activity,
    xp: Math.max(0, p.xp + xpDelta),
    completedTasks,
  };
  saveProgress(next);
  return next;
}

export function recordPuzzleResult(
  p: UserProgress,
  puzzle: Puzzle,
  solved: boolean,
  isBlunderDeck = false
): UserProgress {
  const now = Date.now();
  const prev = p.solvedPuzzles[puzzle.id];
  const solvedPuzzles = {
    ...p.solvedPuzzles,
    [puzzle.id]: {
      attempts: (prev?.attempts ?? 0) + 1,
      solved: solved || Boolean(prev?.solved),
      lastAt: now,
    },
  };

  const kind: ReviewItem['kind'] = isBlunderDeck ? 'blunder' : 'puzzle';
  const sm2Key = `${kind}:${puzzle.id}`;
  const quality = solved ? (prev && prev.attempts > 0 ? 4 : 5) : 1;
  const sm2Queue = {
    ...p.sm2Queue,
    [sm2Key]: updateSm2Item(p.sm2Queue[sm2Key], sm2Key, kind, puzzle.id, quality),
  };

  const xpGain = solved ? (prev?.solved ? 5 : isBlunderDeck ? 20 : 15) : 0;
  const activity = solved ? touchActivity(p) : { streak: p.streak, lastActiveDate: p.lastActiveDate };

  const next: UserProgress = {
    ...p,
    ...activity,
    xp: p.xp + xpGain,
    solvedPuzzles,
    sm2Queue,
  };
  saveProgress(next);
  return next;
}

export function recordOpeningResult(p: UserProgress, lineId: string, clean: boolean): UserProgress {
  const now = Date.now();
  const prev = p.openingMastery[lineId] ?? { reps: 0, cleanStreak: 0, mastered: false, lastAt: 0 };
  const cleanStreak = clean ? prev.cleanStreak + 1 : 0;
  const mastered = prev.mastered || cleanStreak >= 2;
  const openingMastery = {
    ...p.openingMastery,
    [lineId]: {
      reps: prev.reps + 1,
      cleanStreak,
      mastered,
      lastAt: now,
    },
  };

  const sm2Key = `opening:${lineId}`;
  const sm2Queue = {
    ...p.sm2Queue,
    [sm2Key]: updateSm2Item(p.sm2Queue[sm2Key], sm2Key, 'opening', lineId, clean ? 4 : 1),
  };

  const xpGain = clean ? (mastered && !prev.mastered ? 40 : 20) : 5;
  const activity = touchActivity(p);

  const next: UserProgress = {
    ...p,
    ...activity,
    xp: p.xp + xpGain,
    openingMastery,
    sm2Queue,
  };
  saveProgress(next);
  return next;
}

export function recordEndgameResult(
  p: UserProgress,
  endgameId: string,
  won: boolean,
  moves: number
): UserProgress {
  const prev = p.endgameMastery[endgameId];
  const bestMoves =
    won && moves > 0
      ? prev && prev.won && prev.bestMoves > 0
        ? Math.min(prev.bestMoves, moves)
        : moves
      : prev?.bestMoves ?? 0;

  const endgameMastery = {
    ...p.endgameMastery,
    [endgameId]: {
      won: won || Boolean(prev?.won),
      attempts: (prev?.attempts ?? 0) + 1,
      bestMoves,
    },
  };

  const sm2Key = `endgame:${endgameId}`;
  const sm2Queue = {
    ...p.sm2Queue,
    [sm2Key]: updateSm2Item(p.sm2Queue[sm2Key], sm2Key, 'endgame', endgameId, won ? 4 : 1),
  };

  const xpGain = won ? (prev?.won ? 10 : 35) : 5;
  const activity = touchActivity(p);

  const next: UserProgress = {
    ...p,
    ...activity,
    xp: p.xp + xpGain,
    endgameMastery,
    sm2Queue,
  };
  saveProgress(next);
  return next;
}

export function addPersonalBlunder(p: UserProgress, puzzle: Puzzle): UserProgress {
  const exists = p.personalBlunders.some(
    (b) => b.id === puzzle.id || (b.fen === puzzle.fen && b.solution[0] === puzzle.solution[0])
  );
  if (exists) return p;

  const enriched: Puzzle = {
    ...puzzle,
    themes: puzzle.themes.includes('personal') ? puzzle.themes : ['personal', ...puzzle.themes],
    source: puzzle.source ?? 'user_game',
  };
  const sm2Key = `blunder:${enriched.id}`;
  const sm2Queue = {
    ...p.sm2Queue,
    [sm2Key]: {
      key: sm2Key,
      kind: 'blunder' as const,
      refId: enriched.id,
      ease: 2.5,
      interval: 0,
      reps: 0,
      lapses: 0,
      dueAt: Date.now(),
    },
  };

  const next: UserProgress = {
    ...p,
    personalBlunders: [enriched, ...p.personalBlunders],
    sm2Queue,
  };
  saveProgress(next);
  return next;
}

export function removePersonalBlunder(p: UserProgress, id: string): UserProgress {
  const sm2Queue = { ...p.sm2Queue };
  delete sm2Queue[`blunder:${id}`];
  const next: UserProgress = {
    ...p,
    personalBlunders: p.personalBlunders.filter((b) => b.id !== id),
    sm2Queue,
  };
  saveProgress(next);
  return next;
}

export function saveGameAnalysis(p: UserProgress, game: AnalyzedGame): UserProgress {
  const filtered = p.savedAnalyses.filter((g) => g.id !== game.id);
  const next: UserProgress = {
    ...p,
    ...touchActivity(p),
    xp: p.xp + 20,
    savedAnalyses: [game, ...filtered].slice(0, 20),
  };
  saveProgress(next);
  return next;
}

export function addRapidCheckIn(p: UserProgress, rating: number, note?: string): UserProgress {
  const cleanRating = Math.round(rating);
  if (!Number.isFinite(cleanRating) || cleanRating < 100 || cleanRating > 3500) return p;
  const date = todayStr();
  const entry = { date, rating: cleanRating, note: note?.trim() || undefined };
  const others = p.rapidHistory.filter((r) => !(r.date === date && r.note === entry.note));
  const rapidHistory = [...others, entry].sort((a, b) => a.date.localeCompare(b.date));
  const next: UserProgress = {
    ...p,
    ...touchActivity(p),
    rapidHistory,
  };
  saveProgress(next);
  return next;
}

export function updateSettings(p: UserProgress, partial: Partial<UserSettings>): UserProgress {
  const next: UserProgress = {
    ...p,
    settings: {
      ...p.settings,
      ...partial,
      username:
        partial.username !== undefined
          ? partial.username.trim() || 'bharatschess'
          : p.settings.username,
    },
  };
  saveProgress(next);
  return next;
}

export function getDueReviews(p: UserProgress, now: number = Date.now()): ReviewItem[] {
  return Object.values(p.sm2Queue)
    .filter((item) => isDue(item, now))
    .sort((a, b) => a.dueAt - b.dueAt);
}

export function getTotalDueCount(p: UserProgress, now: number = Date.now()): number {
  return getDueReviews(p, now).length;
}
