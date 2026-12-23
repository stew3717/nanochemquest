export type GameMode = 'classify' | 'triad' | 'detective';
export type Difficulty = 'novice' | 'standard' | 'honors';
export type StepId = 'guide' | 'sandbox' | 'classify' | 'triad' | 'detective' | 'reflection';

export const LEARNING_STEPS: Array<{
  id: StepId;
  stepNumber: number;
  title: string;
  shortLabel: string;
  timeHint: string;
  summary: string;
}> = [
  {
    id: 'guide',
    stepNumber: 1,
    title: 'Learn the Rules',
    shortLabel: 'Field Guide',
    timeHint: '2 min read',
    summary: 'See how physical and chemical changes differ across observations, particle models, and formulas.',
  },
  {
    id: 'sandbox',
    stepNumber: 2,
    title: 'Explore the Models',
    shortLabel: 'Sandbox',
    timeHint: 'Self-paced',
    summary: 'Compare real examples side by side and watch molecules move in solid, liquid, gas, and aqueous states.',
  },
  {
    id: 'classify',
    stepNumber: 3,
    title: 'Quick Sort',
    shortLabel: 'Practice 1',
    timeHint: '4 Qs (+ optional extra)',
    summary: 'Identify physical or chemical changes using descriptions with formulas and particle views.',
  },
  {
    id: 'triad',
    stepNumber: 4,
    title: 'Triad Match',
    shortLabel: 'Practice 2',
    timeHint: '4 Qs (+ optional extra)',
    summary: 'Link animated particle chambers to matching descriptions and symbolic equations.',
  },
  {
    id: 'detective',
    stepNumber: 5,
    title: 'Spot the Trick',
    shortLabel: 'Challenge',
    timeHint: '4 Qs (+ optional extra)',
    summary: 'Compare symbolic equations against nano diagrams to catch bond or molecule mismatches.',
  },
  {
    id: 'reflection',
    stepNumber: 6,
    title: 'Reflect & Review',
    shortLabel: 'Wrap-up',
    timeHint: '3 questions',
    summary: 'Review how you did across all practice questions and write three short takeaways.',
  },
];

export interface RoundHistoryEntry {
  id: string;
  date: string;
  mode: GameMode;
  difficulty: Difficulty;
  score: number;
  correct: number;
  total: number;
  bestStreak: number;
}

export interface ScenarioMastery {
  attempts: number;
  correct: number;
}

export interface ReflectionAnswers {
  studentName: string;
  q1Nano: string;
  q2Symbolic: string;
  q3Tricky: string;
  savedAt: string | null;
}

export interface ProgressState {
  totalXp: number;
  bestScore: number;
  bestStreak: number;
  roundsPlayed: number;
  history: RoundHistoryEntry[];
  mastery: Record<string, ScenarioMastery>;
  completedSteps: StepId[];
  reflection: ReflectionAnswers;
  soundEnabled: boolean;
}

const STORAGE_KEY = 'mattershift_progress_v1';

export const DEFAULT_REFLECTION: ReflectionAnswers = {
  studentName: '',
  q1Nano: '',
  q2Symbolic: '',
  q3Tricky: '',
  savedAt: null,
};

export const DEFAULT_PROGRESS: ProgressState = {
  totalXp: 0,
  bestScore: 0,
  bestStreak: 0,
  roundsPlayed: 0,
  history: [],
  mastery: {},
  completedSteps: [],
  reflection: DEFAULT_REFLECTION,
  soundEnabled: true,
};

const VALID_STEPS: StepId[] = ['guide', 'sandbox', 'classify', 'triad', 'detective', 'reflection'];

export function loadProgress(): ProgressState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<ProgressState>;
    const completedSteps = Array.isArray(parsed.completedSteps)
      ? parsed.completedSteps.filter((s): s is StepId => VALID_STEPS.includes(s as StepId))
      : [];
    const reflection: ReflectionAnswers =
      parsed.reflection && typeof parsed.reflection === 'object'
        ? {
            studentName:
              typeof parsed.reflection.studentName === 'string'
                ? parsed.reflection.studentName
                : '',
            q1Nano: typeof parsed.reflection.q1Nano === 'string' ? parsed.reflection.q1Nano : '',
            q2Symbolic:
              typeof parsed.reflection.q2Symbolic === 'string' ? parsed.reflection.q2Symbolic : '',
            q3Tricky:
              typeof parsed.reflection.q3Tricky === 'string' ? parsed.reflection.q3Tricky : '',
            savedAt:
              typeof parsed.reflection.savedAt === 'string' ? parsed.reflection.savedAt : null,
          }
        : DEFAULT_REFLECTION;
    return {
      totalXp: typeof parsed.totalXp === 'number' ? parsed.totalXp : 0,
      bestScore: typeof parsed.bestScore === 'number' ? parsed.bestScore : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      roundsPlayed: typeof parsed.roundsPlayed === 'number' ? parsed.roundsPlayed : 0,
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 30) : [],
      mastery: parsed.mastery && typeof parsed.mastery === 'object' ? parsed.mastery : {},
      completedSteps,
      reflection,
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(state: ProgressState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota issues
  }
}

export function getNextStepId(completed: StepId[]): StepId {
  for (const step of LEARNING_STEPS) {
    if (!completed.includes(step.id)) return step.id;
  }
  return 'reflection';
}

export function isStepUnlocked(stepId: StepId, completed: StepId[]): boolean {
  const idx = LEARNING_STEPS.findIndex((s) => s.id === stepId);
  if (idx <= 0) return true;
  for (let i = 0; i < idx; i++) {
    if (!completed.includes(LEARNING_STEPS[i].id)) return false;
  }
  return true;
}

export function getRank(xp: number): { title: string; level: number; nextXp: number; pct: number } {
  const ranks = [
    { min: 0, title: 'Lab Observer' },
    { min: 500, title: 'Bench Apprentice' },
    { min: 1400, title: 'Particle Tracker' },
    { min: 2800, title: 'Equation Analyst' },
    { min: 4800, title: 'Reaction Specialist' },
    { min: 7500, title: 'Chief Chemist' },
  ];

  let idx = 0;
  for (let i = 0; i < ranks.length; i++) {
    if (xp >= ranks[i].min) idx = i;
  }
  const current = ranks[idx];
  const next = ranks[idx + 1];
  if (!next) {
    return { title: current.title, level: idx + 1, nextXp: current.min, pct: 100 };
  }
  const pct = Math.min(100, Math.round(((xp - current.min) / (next.min - current.min)) * 100));
  return { title: current.title, level: idx + 1, nextXp: next.min, pct };
}
