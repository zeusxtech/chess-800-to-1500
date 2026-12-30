export type AppTab = 'today' | 'train' | 'openings' | 'analyze' | 'book';

export type BoardTheme = 'emerald' | 'walnut' | 'slate';

export type PieceColor = 'w' | 'b';

export type PuzzleTheme =
  | 'hanging'
  | 'mate1'
  | 'mate2'
  | 'backrank'
  | 'fork'
  | 'pin'
  | 'skewer'
  | 'discovered'
  | 'deflection'
  | 'trapped'
  | 'zwischenzug'
  | 'defense'
  | 'blunderspot'
  | 'endgame'
  | 'personal';

export type CctCue = 'Check' | 'Capture' | 'Threat' | 'Safety';

export interface SquareArrow {
  from: string;
  to: string;
  color?: 'gold' | 'green' | 'red' | 'blue';
}

export interface Puzzle {
  id: string;
  title: string;
  fen: string; // Exact FEN where player moves first
  solution: string[]; // Alternating UCI moves: [playerMove, oppReply, playerMove, ...]
  lastMove?: { from: string; to: string };
  rating: number;
  themes: PuzzleTheme[];
  cctCue: CctCue;
  explanation: string;
  hint: string;
  dayRef?: number;
  source?: 'curated' | 'lichess' | 'bharat_blitz' | 'user_game';
  gameUrl?: string;
  moveNumber?: number;
  evalSwing?: number; // Centipawns
  blunderMoveSan?: string;
  playedOn?: string;
}

export interface OpeningLine {
  id: string;
  name: string;
  description: string;
  moves: string[]; // SAN moves from start position
  notes: Record<number, string>; // 0-indexed ply explanation
  isTrap?: boolean;
  trapWarnPly?: number;
  keyPlan: string;
  goalPositionNote: string;
}

export interface OpeningModule {
  id: string;
  side: 'white' | 'black';
  slot: number; // 1..6
  name: string;
  shortName: string;
  eco: string;
  badge: string;
  bharatStats?: {
    games: number;
    wins: number;
    losses: number;
    draws: number;
    winRate: number;
    verdict: 'weapon' | 'keep' | 'fix' | 'replace';
    note: string;
  };
  whyItWorks: string;
  goldenRules: string[];
  coreIdeas: string[];
  avoidMoves: string[];
  dayRef: number;
  pdfChapter: string;
  freeResourceIds: string[];
  lines: OpeningLine[];
}

export interface EndgameDrill {
  id: string;
  title: string;
  category: 'mate' | 'pawn' | 'rook' | 'minor' | 'defense';
  difficulty: 1 | 2 | 3;
  fen: string;
  playerColor: PieceColor;
  goal: 'win' | 'draw';
  goalText: string;
  keyRule: string;
  firstBestUci: string;
  hints: string[];
  arrows?: SquareArrow[];
  dayRef: number;
  maxMoves?: number;
}

export interface OpeningStatRow {
  name: string;
  games: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
}

export interface BharatBlitzReport {
  username: string;
  generatedAt: string;
  filterRule: 'strictly-blitz-no-bullet';
  stats: {
    rapidRating: number;
    rapidBest: number;
    rapidRd: number;
    rapidRecord: { win: number; loss: number; draw: number };
    blitzRating: number;
    blitzBest: number;
    blitzRecord: { win: number; loss: number; draw: number };
    tacticsHighest: number;
    tacticsLowest: number;
    puzzleRushBest: number;
  };
  blitzSummary: {
    gamesAnalyzed: number;
    wins: number;
    losses: number;
    draws: number;
    winRate: number;
    avgLossMoves: number;
    avgWinMoves: number;
    shortLossesLe20: number;
    longLossesGe40: number;
    checkmateLosses: number;
    timeoutLosses: number;
    resignLosses: number;
    abandonedLosses: number;
    avgAccWhite: number | null;
    avgAccBlack: number | null;
    timeControls: Record<string, number>;
    phaseLosses: {
      openingLe12: number;
      earlyMid13to22: number;
      mid23to39: number;
      endgameGe40: number;
    };
  };
  openingsWhite: OpeningStatRow[];
  openingsBlack: OpeningStatRow[];
  coachDiagnosis: string[];
  topLeaks: Array<{ title: string; metric: string; fix: string; targetRoute: string }>;
  targetMilestones: Array<{ day: number; label: string; rapidTarget: number; accuracyTarget: number }>;
  sampleCheckmateLossUrls: Array<{
    url: string;
    color: 'w' | 'b';
    opening: string;
    moves: number;
    result: string;
    opponentRating: number;
  }>;
}

export interface DailyTask {
  id: string;
  label: string;
  minutes: number;
  blockType: 'warmup' | 'blunder' | 'opening' | 'tactics' | 'games' | 'review' | 'endgame' | 'read';
  route: { tab: AppTab; sub?: string; id?: string };
  targetCount?: number;
}

export interface CurriculumDay {
  day: number;
  week: 1 | 2 | 3 | 4;
  weekTitle: string;
  title: string;
  theme: string;
  targetElo: number;
  pdfSection: string;
  summary: string;
  keyConcept: string;
  lessonPoints: string[];
  goldenRules: string[];
  clockFocus: string;
  commonMistake: string;
  tasks: DailyTask[];
  resourceIds: string[];
  focusOpeningIds: string[];
  focusThemes: PuzzleTheme[];
  focusEndgameIds: string[];
}

export interface FreeResource {
  id: string;
  title: string;
  creator: string;
  platform: 'lichess' | 'youtube' | 'chesscom' | 'article';
  category: 'tactics' | 'openings' | 'middlegame' | 'endgame' | 'habits' | 'review' | 'tool';
  level: string;
  url: string;
  description: string;
  whyFree: string;
  dayRefs: number[];
}

export interface ReviewItem {
  key: string; // e.g. 'puzzle:p001' | 'opening:w1:l1' | 'blunder:b01' | 'endgame:e01'
  kind: 'puzzle' | 'opening' | 'endgame' | 'blunder';
  refId: string;
  ease: number;
  interval: number; // days
  reps: number;
  lapses: number;
  dueAt: number; // epoch ms
  lastResult?: 'pass' | 'fail';
}

export type MoveLabel = 'best' | 'excellent' | 'good' | 'inaccuracy' | 'mistake' | 'blunder' | 'missed_mate';

export interface MoveAnalysis {
  ply: number;
  moveNumber: number;
  color: PieceColor;
  san: string;
  uci: string;
  fenBefore: string;
  fenAfter: string;
  evalBeforeCp: number; // From White's perspective, clamped [-1500, 1500]
  evalAfterCp: number;
  mateBefore?: number | null;
  mateAfter?: number | null;
  bestMoveUci: string;
  bestMoveSan: string;
  cpLoss: number; // From mover's perspective (>= 0)
  label: MoveLabel;
  clockSec?: number | null;
  timeSpentSec?: number | null;
}

export interface AnalyzedGame {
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
  accuracy: number;
  blunders: number;
  mistakes: number;
  inaccuracies: number;
  missedMates: number;
  moves: MoveAnalysis[];
}

export interface WoodpeckerState {
  cycle: number;
  startedAt: number | null;
  completedIds: string[];
  correctIds: string[];
  elapsedMs: number;
  history: Array<{ cycle: number; accuracy: number; elapsedMs: number; completedAt: number }>;
}

export interface UserSettings {
  username: string;
  boardTheme: BoardTheme;
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  cctGuardrail: boolean;
  showCoordinates: boolean;
  showLegalDots: boolean;
  autoFlipByTurn: boolean;
}

export interface RapidCheckIn {
  date: string; // YYYY-MM-DD
  rating: number;
  note?: string;
}

export interface DailyActivity {
  tacticsIds: string[];
  blunderIds: string[];
  openingLineIds: string[];
  endgameIds: string[];
  coachGamesFinished: number;
  gamesAnalyzed: number;
  readSections: string[];
}

export interface LastPositions {
  tacticByFilter: Record<string, string>;
  blunderByFilter: Record<string, string>;
  wpPuzzleId?: string;
  endgameId?: string;
  openingId?: string;
  openingLineId?: string;
}

export interface UserProgress {
  version: number;
  currentDay: number;
  streak: number;
  lastActiveDate: string | null;
  xp: number;
  completedTasks: Record<string, boolean>; // `${day}:${taskId}`
  dailyLog: Record<string, DailyActivity>; // `${day}` -> auto-tracked activity
  lastPositions: LastPositions;
  solvedPuzzles: Record<string, { attempts: number; solved: boolean; lastAt: number }>;
  openingMastery: Record<string, { reps: number; cleanStreak: number; mastered: boolean; lastAt: number }>; // lineId
  endgameMastery: Record<string, { won: boolean; attempts: number; bestMoves: number }>;
  sm2Queue: Record<string, ReviewItem>;
  personalBlunders: Puzzle[];
  savedAnalyses: AnalyzedGame[];
  woodpecker: WoodpeckerState;
  rapidHistory: RapidCheckIn[];
  clockViolations: number;
  coachGamesPlayed: number;
  settings: UserSettings;
}

export interface RouteIntent {
  tab: AppTab;
  sub?: string;
  id?: string;
  nonce: number;
}
