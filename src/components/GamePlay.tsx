import { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flame,
  Pause,
  Play,
  Snowflake,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import {
  SCENARIOS,
  getScenarioById,
  type ChangeType,
  type ChemistryScenario,
  type FlawCase,
  type NanoConfig,
} from '../data/chemistryData';
import type { Difficulty, GameMode } from '../utils/storage';
import { playTone } from '../utils/sound';
import { NanoChamber } from './NanoChamber';
import { ChemEquation } from './ChemEquation';
import { AtomKey } from './AtomKey';

export interface QuestionResult {
  scenarioId: string;
  correct: boolean;
  pointsEarned: number;
}

export interface RoundCompletePayload {
  mode: GameMode;
  difficulty: Difficulty;
  score: number;
  correct: number;
  total: number;
  bestStreak: number;
  results: QuestionResult[];
}

interface GamePlayProps {
  mode: GameMode;
  difficulty: Difficulty;
  roundLength: number;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onExit: () => void;
  onComplete: (payload: RoundCompletePayload) => void;
}

type ClueView = 'macro' | 'nano' | 'symbolic' | 'macro-symbolic' | 'macro-nano';

interface GameQuestion {
  index: number;
  scenario: ChemistryScenario;
  clueView: ClueView;
  // For Triad Match:
  triadPrompt?: 'nano' | 'symbolic' | 'macro';
  triadAnswerKind?: 'symbolic' | 'macro' | 'nano';
  options?: ChemistryScenario[];
  // For Detective / Spot the Trick:
  isFlawed?: boolean;
  shownBefore?: NanoConfig;
  shownAfter?: NanoConfig;
  shownEquation?: string;
  flawOptions?: Array<{ id: FlawCase['flawType']; label: string }>;
}

const ALL_FLAW_OPTIONS: Array<{ id: FlawCase['flawType']; label: string }> = [
  { id: 'bonds-broken', label: 'Nano breaks bonds that the formula keeps intact' },
  { id: 'wrong-identity', label: 'Nano shows different molecules than the equation' },
  { id: 'wrong-formula', label: 'Equation writes different products than the nano view' },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getMultiplier(streak: number): number {
  if (streak >= 5) return 2.5;
  if (streak >= 3) return 2.0;
  if (streak >= 2) return 1.5;
  return 1.0;
}

function buildQuestions(mode: GameMode, difficulty: Difficulty, count: number): GameQuestion[] {
  let pool =
    difficulty === 'novice'
      ? SCENARIOS.filter((s) => s.difficulty !== 'honors')
      : [...SCENARIOS];

  if (mode === 'detective') {
    const withFlaws = pool.filter((s) => Boolean(s.flawCase));
    const withoutFlaws = pool.filter((s) => !s.flawCase);
    pool = [...shuffle(withFlaws), ...shuffle(withoutFlaws)];
  } else {
    pool = shuffle(pool);
  }

  const chosen = pool.slice(0, Math.min(count, pool.length));
  // Ensure balanced mix of flawed/accurate in detective mode
  const shuffledChosen = shuffle(chosen);

  return shuffledChosen.map((scenario, idx) => {
    if (mode === 'classify') {
      const views: ClueView[] =
        difficulty === 'novice'
          ? ['macro-symbolic', 'macro-nano', 'macro-symbolic', 'nano']
          : difficulty === 'standard'
          ? ['macro-symbolic', 'nano', 'macro-symbolic', 'symbolic']
          : ['nano', 'macro-symbolic', 'symbolic', 'macro-symbolic'];
      return {
        index: idx,
        scenario,
        clueView: views[idx % views.length],
      };
    }

    if (mode === 'triad') {
      const patterns: Array<{ prompt: 'nano' | 'symbolic' | 'macro'; answer: 'symbolic' | 'macro' | 'nano' }> = [
        { prompt: 'nano', answer: 'macro' },
        { prompt: 'macro', answer: 'nano' },
        { prompt: 'nano', answer: 'symbolic' },
        { prompt: 'symbolic', answer: 'nano' },
      ];
      const pat = patterns[idx % patterns.length];
      const distractorPool = scenario.distractorIds
        .map((id) => getScenarioById(id))
        .filter((s) => s.id !== scenario.id);
      const extras = shuffle(
        SCENARIOS.filter((s) => s.id !== scenario.id && !distractorPool.some((d) => d.id === s.id))
      );
      const picked = [scenario, ...distractorPool, ...extras].slice(0, 4);
      return {
        index: idx,
        scenario,
        clueView: 'nano',
        triadPrompt: pat.prompt,
        triadAnswerKind: pat.answer,
        options: shuffle(picked),
      };
    }

    // Detective mode
    const canBeFlawed = Boolean(scenario.flawCase);
    const isFlawed = canBeFlawed && idx % 2 === 0;
    const fc = scenario.flawCase;
    return {
      index: idx,
      scenario,
      clueView: 'nano',
      isFlawed,
      shownBefore: isFlawed && fc?.wrongBefore ? fc.wrongBefore : scenario.before,
      shownAfter: isFlawed && fc?.wrongAfter ? fc.wrongAfter : scenario.after,
      shownEquation: isFlawed && fc?.wrongEquation ? fc.wrongEquation : scenario.equation,
      flawOptions: ALL_FLAW_OPTIONS,
    };
  });
}

function getModeTitle(mode: GameMode): string {
  if (mode === 'classify') return 'Step 3 · Quick Sort';
  if (mode === 'triad') return 'Step 4 · Triad Match';
  return 'Step 5 · Spot the Trick';
}

export function GamePlay({
  mode,
  difficulty,
  roundLength,
  soundEnabled,
  onToggleSound,
  onExit,
  onComplete,
}: GamePlayProps) {
  const questions = useMemo(
    () => buildQuestions(mode, difficulty, roundLength),
    [mode, difficulty, roundLength]
  );

  const [currentIdx, setCurrentIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [results, setResults] = useState<QuestionResult[]>([]);
  const [playingMotion, setPlayingMotion] = useState(true);

  // Per-question answer state
  const [answered, setAnswered] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [detectiveStep, setDetectiveStep] = useState<'verdict' | 'reason'>('verdict');
  const [lastPoints, setLastPoints] = useState(0);

  const q = questions[currentIdx];
  const scenario = q.scenario;

  const recordOutcome = (correct: boolean, choiceKey: string, bonus = 0) => {
    const newStreak = correct ? streak + 1 : 0;
    const mult = correct ? getMultiplier(newStreak) : 1;
    const pts = correct ? Math.round((100 + bonus) * mult) : 0;

    setSelectedChoice(choiceKey);
    setAnswered(true);
    setIsCorrect(correct);
    setLastPoints(pts);
    setStreak(newStreak);
    setBestStreak((prev) => Math.max(prev, newStreak));
    setScore((prev) => prev + pts);
    setResults((prev) => [...prev, { scenarioId: scenario.id, correct, pointsEarned: pts }]);

    if (correct) {
      playTone(newStreak >= 3 ? 'streak' : 'correct', soundEnabled);
    } else {
      playTone('wrong', soundEnabled);
    }
  };

  const handleClassify = (pick: ChangeType) => {
    if (answered) return;
    recordOutcome(pick === scenario.type, pick, scenario.tricky ? 25 : 0);
  };

  const handleTriadPick = (optionId: string) => {
    if (answered) return;
    recordOutcome(optionId === scenario.id, optionId, scenario.tricky ? 25 : 0);
  };

  const handleDetectiveVerdict = (verdict: 'accurate' | 'flawed') => {
    if (answered) return;
    const expected = q.isFlawed ? 'flawed' : 'accurate';
    if (verdict === 'flawed' && q.isFlawed) {
      // Advance to identifying the exact chemistry flaw!
      playTone('click', soundEnabled);
      setSelectedChoice('flawed');
      setDetectiveStep('reason');
      return;
    }
    recordOutcome(verdict === expected, verdict, 20);
  };

  const handleDetectiveReason = (reasonId: FlawCase['flawType']) => {
    if (answered || !q.scenario.flawCase) return;
    const correct = reasonId === q.scenario.flawCase.flawType;
    recordOutcome(correct, reasonId, 50);
  };

  const handleNext = () => {
    playTone('click', soundEnabled);
    if (currentIdx + 1 >= questions.length) {
      playTone('finish', soundEnabled);
      const correctCount = results.filter((r) => r.correct).length;
      onComplete({
        mode,
        difficulty,
        score,
        correct: correctCount,
        total: questions.length,
        bestStreak,
        results,
      });
      return;
    }
    setCurrentIdx((i) => i + 1);
    setAnswered(false);
    setIsCorrect(false);
    setSelectedChoice(null);
    setDetectiveStep('verdict');
    setLastPoints(0);
  };

  // Keyboard shortcuts: P / C for Quick Sort, Enter / Space for Next
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (answered && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleNext();
        return;
      }
      if (!answered && mode === 'classify') {
        if (e.key.toLowerCase() === 'p') {
          handleClassify('physical');
        } else if (e.key.toLowerCase() === 'c') {
          handleClassify('chemical');
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const progressPct = Math.round(((currentIdx + (answered ? 1 : 0)) / questions.length) * 100);
  const multiplier = getMultiplier(streak);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 animate-panel">
      {/* Compact Game HUD */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-[#DDE3EA]">
        <div className="flex items-center gap-4">
          <button
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5563] hover:text-[#111827] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            All Steps
          </button>
          <span className="text-[#CBD5E1]" aria-hidden="true">
            |
          </span>
          <div className="flex items-center gap-2 text-sm">
            <span className="font-semibold text-[#111827] whitespace-nowrap">{getModeTitle(mode)}</span>
            <span className="text-[#94A3B8]" aria-hidden="true">
              ·
            </span>
            <span className="text-[#64748B] tabular-nums whitespace-nowrap">
              {currentIdx + 1} / {questions.length}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-5 text-sm tabular-nums">
          <div>
            <span className="text-[#64748B] mr-1.5">Score</span>
            <span className="font-mono font-semibold text-[#111827]">{score.toLocaleString()}</span>
          </div>
          <div>
            <span className="text-[#64748B] mr-1.5">Streak</span>
            <span className={`font-mono font-semibold ${streak >= 2 ? 'text-[#0F52BA]' : 'text-[#111827]'}`}>
              {streak}
              {streak >= 2 && <span className="text-xs ml-1 text-[#0F52BA]">×{multiplier.toFixed(1)}</span>}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPlayingMotion((p) => !p)}
              aria-label={playingMotion ? 'Pause particle animation' : 'Play particle animation'}
              title={playingMotion ? 'Pause particles' : 'Play particles'}
              className="p-2 rounded-md border border-[#DDE3EA] bg-white text-[#4B5563] hover:text-[#111827] hover:bg-[#F8FAFC] transition-colors"
            >
              {playingMotion ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>
            <button
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
              title={soundEnabled ? 'Mute sound' : 'Enable sound'}
              className="p-2 rounded-md border border-[#DDE3EA] bg-white text-[#4B5563] hover:text-[#111827] hover:bg-[#F8FAFC] transition-colors"
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>

      {/* Thin progress line */}
      <div className="h-1 w-full bg-[#E5E9EF] rounded-full overflow-hidden mb-6">
        <div
          className="h-full bg-[#0F52BA] transition-transform duration-300 ease-out origin-left"
          style={{ transform: `scaleX(${Math.max(0.02, progressPct / 100)})` }}
        />
      </div>

      {/* Active Card Surface */}
      <div className="bg-white border border-[#DDE3EA] rounded-xl p-5 sm:p-8 shadow-sm">
        {/* Question Kicker */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5 text-xs text-[#64748B]">
          <span>
            {mode === 'classify' &&
              (q.clueView === 'nano'
                ? 'Particle-level clue · Classify the change'
                : q.clueView === 'symbolic'
                ? 'Symbolic equation clue · Classify the change'
                : q.clueView === 'macro'
                ? 'Macroscopic observation · Classify the change'
                : q.clueView === 'macro-symbolic'
                ? 'Observation + Equation · Classify the change'
                : 'Observation, Formula & Particle view · Classify the change')}
            {mode === 'triad' &&
              `Match the ${q.triadPrompt === 'nano' ? 'particle diagram' : q.triadPrompt === 'symbolic' ? 'symbolic equation' : 'observation & formula'} to its ${q.triadAnswerKind === 'nano' ? 'particle view' : q.triadAnswerKind === 'symbolic' ? 'symbolic equation' : 'description & formula'}`}
            {mode === 'detective' && 'Compare the symbolic equation with the nano particle view — do they match?'}
          </span>
          {scenario.tricky && (
            <span className="font-medium text-[#C2410C]">Common misconception</span>
          )}
        </div>

        {/* ---------- MODE 1: QUICK SORT ---------- */}
        {mode === 'classify' && (
          <div>
            {(q.clueView === 'macro' ||
              q.clueView === 'macro-symbolic' ||
              q.clueView === 'macro-nano') && (
              <div className="mb-6">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#111827] mb-2">
                  {scenario.title}
                </h2>
                <p className="text-base text-[#374151] leading-relaxed max-w-2xl">
                  {scenario.macroDescription}
                </p>
                <p className="mt-2.5 text-xs text-[#64748B]">
                  {scenario.macroObservationTags.join(' · ')}
                </p>
              </div>
            )}

            {q.clueView === 'symbolic' && (
              <div className="py-8 px-6 rounded-lg bg-[#F8FAFC] border border-[#E5E9EF] text-center mb-6">
                <p className="text-xs font-medium text-[#64748B] mb-3">Symbolic equation</p>
                <ChemEquation
                  equation={scenario.equation}
                  className="text-2xl sm:text-3xl font-medium text-[#111827]"
                  highlightStates
                />
              </div>
            )}

            {(q.clueView === 'macro-symbolic' || q.clueView === 'macro-nano') && (
              <div className="py-4 px-5 rounded-lg bg-[#F8FAFC] border border-[#E5E9EF] mb-6 flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#64748B]">Symbolic equation</span>
                <ChemEquation
                  equation={scenario.equation}
                  className="text-lg sm:text-xl font-medium text-[#111827]"
                  highlightStates
                />
              </div>
            )}

            {(q.clueView === 'nano' || q.clueView === 'macro-nano') && (
              <div className="mb-6">
                <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4">
                  <NanoChamber
                    config={scenario.before}
                    label="Before"
                    playing={playingMotion}
                    height={196}
                  />
                  <div className="flex md:flex-col items-center justify-center text-[#64748B] py-1">
                    <ArrowRight className="w-5 h-5 rotate-90 md:rotate-0" />
                  </div>
                  <NanoChamber
                    config={scenario.after}
                    label="After"
                    playing={playingMotion}
                    height={196}
                  />
                </div>
                <AtomKey elements={scenario.elementsUsed} />
              </div>
            )}

            {!answered && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <button
                  onClick={() => handleClassify('physical')}
                  className="group flex items-center justify-between gap-3 px-5 py-4 rounded-lg border-2 border-[#0E7490]/30 bg-[#ECFEFF]/60 hover:bg-[#ECFEFF] hover:border-[#0E7490] text-left transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Snowflake className="w-5 h-5 text-[#0E7490] shrink-0" />
                    <div>
                      <div className="font-semibold text-[#111827]">Physical Change</div>
                      <div className="text-xs text-[#4B5563]">Same substance, new spacing or state</div>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-[#64748B] border border-[#CBD5E1] bg-white rounded px-1.5 py-0.5 shrink-0">
                    P
                  </span>
                </button>

                <button
                  onClick={() => handleClassify('chemical')}
                  className="group flex items-center justify-between gap-3 px-5 py-4 rounded-lg border-2 border-[#C2410C]/30 bg-[#FFF7ED]/70 hover:bg-[#FFF7ED] hover:border-[#C2410C] text-left transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Flame className="w-5 h-5 text-[#C2410C] shrink-0" />
                    <div>
                      <div className="font-semibold text-[#111827]">Chemical Change</div>
                      <div className="text-xs text-[#4B5563]">Bonds rearrange into new substances</div>
                    </div>
                  </div>
                  <span className="font-mono text-xs text-[#64748B] border border-[#CBD5E1] bg-white rounded px-1.5 py-0.5 shrink-0">
                    C
                  </span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* ---------- MODE 2: TRIAD MATCH ---------- */}
        {mode === 'triad' && q.options && (
          <div>
            {/* Target representation */}
            <div className="mb-6">
              {q.triadPrompt === 'macro' && (
                <div className="p-5 rounded-lg bg-[#F8FAFC] border border-[#E5E9EF]">
                  <p className="text-xs font-medium text-[#64748B] mb-2">
                    Macroscopic observation &amp; symbolic formula
                  </p>
                  <div className="flex flex-wrap items-baseline justify-between gap-3 mb-1.5">
                    <h2 className="text-xl sm:text-2xl font-semibold text-[#111827]">
                      {scenario.title}
                    </h2>
                    <ChemEquation
                      equation={scenario.equation}
                      className="text-base sm:text-lg font-medium text-[#111827]"
                      highlightStates
                    />
                  </div>
                  <p className="text-sm sm:text-base text-[#374151] leading-relaxed">
                    {scenario.macroDescription}
                  </p>
                </div>
              )}

              {q.triadPrompt === 'symbolic' && (
                <div className="py-7 px-6 rounded-lg bg-[#F8FAFC] border border-[#E5E9EF] text-center">
                  <p className="text-xs font-medium text-[#64748B] mb-3">Symbolic equation</p>
                  <ChemEquation
                    equation={scenario.equation}
                    className="text-2xl sm:text-3xl font-medium text-[#111827]"
                    highlightStates
                  />
                </div>
              )}

              {q.triadPrompt === 'nano' && (
                <div>
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4">
                    <NanoChamber
                      config={scenario.before}
                      label="Before"
                      playing={playingMotion}
                      height={176}
                    />
                    <ArrowRight className="w-5 h-5 text-[#64748B] mx-auto rotate-90 md:rotate-0" />
                    <NanoChamber
                      config={scenario.after}
                      label="After"
                      playing={playingMotion}
                      height={176}
                    />
                  </div>
                  <AtomKey elements={scenario.elementsUsed} />
                </div>
              )}
            </div>

            {/* 4 Options */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {q.options.map((opt) => {
                const isThisCorrect = opt.id === scenario.id;
                const isPicked = selectedChoice === opt.id;
                let cardStyle =
                  'border-[#DDE3EA] bg-white hover:border-[#0F52BA] hover:bg-[#F8FAFC]';
                if (answered) {
                  if (isThisCorrect) {
                    cardStyle = 'border-[#047857] bg-[#ECFDF5]';
                  } else if (isPicked) {
                    cardStyle = 'border-[#B91C1C] bg-[#FEF2F2]';
                  } else {
                    cardStyle = 'border-[#E5E9EF] bg-[#F8FAFC] opacity-65';
                  }
                }

                return (
                  <button
                    key={opt.id}
                    disabled={answered}
                    onClick={() => handleTriadPick(opt.id)}
                    className={`text-left rounded-lg border p-4 transition-colors ${cardStyle}`}
                  >
                    {q.triadAnswerKind === 'symbolic' && (
                      <div className="flex items-center justify-between gap-2">
                        <ChemEquation
                          equation={opt.equation}
                          className="text-base sm:text-lg font-medium text-[#111827]"
                          highlightStates
                        />
                        {answered && isThisCorrect && (
                          <CheckCircle2 className="w-5 h-5 text-[#047857] shrink-0" />
                        )}
                        {answered && isPicked && !isThisCorrect && (
                          <XCircle className="w-5 h-5 text-[#B91C1C] shrink-0" />
                        )}
                      </div>
                    )}

                    {q.triadAnswerKind === 'macro' && (
                      <div>
                        <div className="flex items-start justify-between gap-2 mb-1">
                          <span className="font-semibold text-[#111827]">{opt.title}</span>
                          {answered && isThisCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0 mt-0.5" />
                          )}
                          {answered && isPicked && !isThisCorrect && (
                            <XCircle className="w-4 h-4 text-[#B91C1C] shrink-0 mt-0.5" />
                          )}
                        </div>
                        <div className="mb-2">
                          <ChemEquation
                            equation={opt.equation}
                            className="text-sm font-medium text-[#0F52BA]"
                            highlightStates
                          />
                        </div>
                        <p className="text-xs text-[#4B5563] leading-relaxed">
                          {opt.macroDescription}
                        </p>
                      </div>
                    )}

                    {q.triadAnswerKind === 'nano' && (
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-xs font-medium text-[#64748B]">
                            Before → After
                          </span>
                          {answered && isThisCorrect && (
                            <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" />
                          )}
                          {answered && isPicked && !isThisCorrect && (
                            <XCircle className="w-4 h-4 text-[#B91C1C] shrink-0" />
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <NanoChamber
                            config={opt.before}
                            playing={playingMotion}
                            height={108}
                            compact
                            showSymbols={false}
                          />
                          <NanoChamber
                            config={opt.after}
                            playing={playingMotion}
                            height={108}
                            compact
                            showSymbols={false}
                          />
                        </div>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ---------- MODE 3: SPOT THE TRICK ---------- */}
        {mode === 'detective' && q.shownBefore && q.shownAfter && q.shownEquation && (
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
              <h2 className="text-2xl font-semibold text-[#111827]">{scenario.title}</h2>
              <span className="text-xs font-medium text-[#64748B]">
                Labeled as: {scenario.type === 'physical' ? 'Physical change' : 'Chemical change'}
              </span>
            </div>

            <div className="py-3.5 px-4 rounded-lg bg-[#F8FAFC] border border-[#E5E9EF] mb-4 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#64748B]">Equation shown</span>
              <ChemEquation
                equation={q.shownEquation}
                className="text-lg sm:text-xl font-medium text-[#111827]"
                highlightStates
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4 mb-2">
              <NanoChamber
                config={q.shownBefore}
                label="Before"
                playing={playingMotion}
                height={186}
              />
              <ArrowRight className="w-5 h-5 text-[#64748B] mx-auto rotate-90 md:rotate-0" />
              <NanoChamber
                config={q.shownAfter}
                label="After"
                playing={playingMotion}
                height={186}
                tone={answered && q.isFlawed ? 'error' : 'neutral'}
              />
            </div>
            <AtomKey elements={scenario.elementsUsed} />

            {!answered && detectiveStep === 'verdict' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5">
                <button
                  onClick={() => handleDetectiveVerdict('accurate')}
                  className="flex items-center gap-3 px-5 py-4 rounded-lg border-2 border-[#047857]/30 bg-[#ECFDF5]/60 hover:bg-[#ECFDF5] hover:border-[#047857] text-left transition-colors"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#047857] shrink-0" />
                  <div>
                    <div className="font-semibold text-[#111827]">Accurate match</div>
                    <div className="text-xs text-[#4B5563]">
                      Symbolic equation and nano diagram match
                    </div>
                  </div>
                </button>
                <button
                  onClick={() => handleDetectiveVerdict('flawed')}
                  className="flex items-center gap-3 px-5 py-4 rounded-lg border-2 border-[#B91C1C]/30 bg-[#FEF2F2]/60 hover:bg-[#FEF2F2] hover:border-[#B91C1C] text-left transition-colors"
                >
                  <AlertTriangle className="w-5 h-5 text-[#B91C1C] shrink-0" />
                  <div>
                    <div className="font-semibold text-[#111827]">Contains a mismatch</div>
                    <div className="text-xs text-[#4B5563]">
                      The equation and nano diagram disagree
                    </div>
                  </div>
                </button>
              </div>
            )}

            {!answered && detectiveStep === 'reason' && q.flawOptions && (
              <div className="pt-5 animate-panel">
                <p className="text-sm font-semibold text-[#111827] mb-3">
                  Good eye — it is flawed! What is the error?
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {q.flawOptions.map((opt) => (
                    <button
                      key={opt.id}
                      onClick={() => handleDetectiveReason(opt.id)}
                      className="px-4 py-3 text-left text-sm font-medium text-[#111827] bg-white border border-[#DDE3EA] rounded-lg hover:border-[#0F52BA] hover:bg-[#F8FAFC] transition-colors"
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ---------- POST-ANSWER FULL JOHNSTONE TRIANGLE REVEAL ---------- */}
        {answered && (
          <div className="mt-6 pt-6 border-t border-[#E5E9EF] animate-feedback">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2.5">
                {isCorrect ? (
                  <CheckCircle2 className="w-5 h-5 text-[#047857] shrink-0" />
                ) : (
                  <XCircle className="w-5 h-5 text-[#B91C1C] shrink-0" />
                )}
                <span
                  className={`font-semibold ${
                    isCorrect ? 'text-[#047857]' : 'text-[#B91C1C]'
                  }`}
                >
                  {isCorrect ? `Correct! +${lastPoints} pts` : 'Not quite'}
                </span>
                <span className="text-[#94A3B8]" aria-hidden="true">
                  ·
                </span>
                <span
                  className={`inline-flex items-center gap-1 text-sm font-medium ${
                    scenario.type === 'physical' ? 'text-[#0E7490]' : 'text-[#C2410C]'
                  }`}
                >
                  {scenario.type === 'physical' ? (
                    <Snowflake className="w-3.5 h-3.5" />
                  ) : (
                    <Flame className="w-3.5 h-3.5" />
                  )}
                  {scenario.type === 'physical' ? 'Physical change' : 'Chemical change'}
                </span>
              </div>

              <button
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0F52BA] hover:bg-[#0C449B] rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                {currentIdx + 1 >= questions.length ? 'View Summary' : 'Next Question'}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="rounded-lg bg-[#F8FAFC] border border-[#E5E9EF] p-4 sm:p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-2">
                <h3 className="font-semibold text-[#111827]">{scenario.title}</h3>
                <ChemEquation
                  equation={scenario.equation}
                  className="text-base font-medium text-[#111827]"
                  highlightStates
                />
              </div>

              {mode === 'detective' && q.isFlawed && scenario.flawCase ? (
                <p className="text-sm text-[#374151] leading-relaxed mb-2">
                  <strong className="text-[#B91C1C]">Error: {scenario.flawCase.flawLabel}.</strong>{' '}
                  {scenario.flawCase.explanation}
                </p>
              ) : (
                <p className="text-sm text-[#374151] leading-relaxed mb-2">
                  {scenario.whyExplanation}
                </p>
              )}

              {scenario.misconceptionNote && (
                <p className="text-xs text-[#9A3412] bg-[#FFF7ED] border border-[#FED7AA] rounded-md px-3 py-2 mt-3">
                  Watch out: {scenario.misconceptionNote}
                </p>
              )}

              {/* Show full nano reveal if it wasn't already visible in classify */}
              {mode === 'classify' && (q.clueView === 'macro' || q.clueView === 'symbolic' || q.clueView === 'macro-symbolic') && (
                <div className="mt-4 pt-4 border-t border-[#E5E9EF]">
                  <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-3">
                    <NanoChamber
                      config={scenario.before}
                      label="Before"
                      playing={playingMotion}
                      height={144}
                      compact
                    />
                    <ArrowRight className="w-4 h-4 text-[#64748B] mx-auto rotate-90 md:rotate-0" />
                    <NanoChamber
                      config={scenario.after}
                      label="After"
                      playing={playingMotion}
                      height={144}
                      compact
                      tone={scenario.type === 'physical' ? 'physical' : 'chemical'}
                    />
                  </div>
                  <AtomKey elements={scenario.elementsUsed} />
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
