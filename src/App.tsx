import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Lock } from 'lucide-react';
import {
  DEFAULT_PROGRESS,
  LEARNING_STEPS,
  getNextStepId,
  getRank,
  isStepUnlocked,
  loadProgress,
  saveProgress,
  type Difficulty,
  type GameMode,
  type ProgressState,
  type ReflectionAnswers,
  type StepId,
} from './utils/storage';
import { playTone } from './utils/sound';
import { GamePlay, type RoundCompletePayload } from './components/GamePlay';
import { RoundSummary } from './components/RoundSummary';
import { SandboxView } from './components/SandboxView';
import { FieldGuideView } from './components/FieldGuideView';
import { ReflectionView } from './components/ReflectionView';
import { ScoresView } from './components/ScoresView';

type ViewScreen = 'path' | 'guide' | 'sandbox' | 'playing' | 'summary' | 'reflection' | 'scores';

import HERO_IMG from './assets/images/hero_chemistry_bench_1798043729927.jpg';

export default function App() {
  const [screen, setScreen] = useState<ViewScreen>('path');
  const [activeMode, setActiveMode] = useState<GameMode>('classify');
  const [difficulty, setDifficulty] = useState<Difficulty>('standard');
  const [roundLength, setRoundLength] = useState<number>(4);
  const [summary, setSummary] = useState<RoundCompletePayload | null>(null);
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [sessionKey, setSessionKey] = useState(0);
  const [heroError, setHeroError] = useState(false);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const markStepComplete = (stepId: StepId) => {
    setProgress((prev) => {
      if (prev.completedSteps.includes(stepId)) return prev;
      return { ...prev, completedSteps: [...prev.completedSteps, stepId] };
    });
  };

  const openStep = (stepId: StepId, allowJustUnlocked = false) => {
    if (!allowJustUnlocked && !isStepUnlocked(stepId, progress.completedSteps)) {
      return;
    }
    playTone('click', progress.soundEnabled);
    if (stepId === 'guide') {
      setScreen('guide');
    } else if (stepId === 'sandbox') {
      setScreen('sandbox');
    } else if (stepId === 'reflection') {
      setScreen('reflection');
    } else {
      setActiveMode(stepId);
      setSummary(null);
      setSessionKey((k) => k + 1);
      setScreen('playing');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteRound = (payload: RoundCompletePayload) => {
    const xpGained = Math.round(payload.score * 0.6);
    setProgress((prev) => {
      const nextMastery = { ...prev.mastery };
      for (const r of payload.results) {
        const cur = nextMastery[r.scenarioId] || { attempts: 0, correct: 0 };
        nextMastery[r.scenarioId] = {
          attempts: cur.attempts + 1,
          correct: cur.correct + (r.correct ? 1 : 0),
        };
      }
      const nextCompleted = prev.completedSteps.includes(payload.mode)
        ? prev.completedSteps
        : [...prev.completedSteps, payload.mode];
      const entry = {
        id: `${Date.now()}`,
        date: new Date().toISOString(),
        mode: payload.mode,
        difficulty: payload.difficulty,
        score: payload.score,
        correct: payload.correct,
        total: payload.total,
        bestStreak: payload.bestStreak,
      };
      return {
        ...prev,
        totalXp: prev.totalXp + xpGained,
        bestScore: Math.max(prev.bestScore, payload.score),
        bestStreak: Math.max(prev.bestStreak, payload.bestStreak),
        roundsPlayed: prev.roundsPlayed + 1,
        history: [entry, ...prev.history].slice(0, 30),
        mastery: nextMastery,
        completedSteps: nextCompleted,
      };
    });
    setSummary(payload);
    setScreen('summary');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSummaryNext = () => {
    if (!summary) {
      setScreen('path');
      return;
    }
    if (summary.mode === 'classify') {
      openStep('triad', true);
    } else if (summary.mode === 'triad') {
      openStep('detective', true);
    } else {
      openStep('reflection', true);
    }
  };

  const handleSaveReflection = (answers: ReflectionAnswers) => {
    playTone('correct', progress.soundEnabled);
    setProgress((prev) => ({
      ...prev,
      reflection: answers,
      completedSteps: prev.completedSteps.includes('reflection')
        ? prev.completedSteps
        : [...prev.completedSteps, 'reflection'],
    }));
  };

  const toggleSound = () => {
    setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  };

  const handleResetProgress = () => {
    setProgress({ ...DEFAULT_PROGRESS, soundEnabled: progress.soundEnabled });
  };

  const nextStepId = getNextStepId(progress.completedSteps);
  const nextStepObj =
    LEARNING_STEPS.find((s) => s.id === nextStepId) || LEARNING_STEPS[0];
  const totalSteps = LEARNING_STEPS.length;
  const completedCount = progress.completedSteps.length;
  const allComplete = completedCount >= totalSteps;
  const rank = getRank(progress.totalXp);

  const navActive = (id: 'path' | 'guide' | 'sandbox' | 'reflection' | 'scores') =>
    screen === id || (id === 'path' && (screen === 'playing' || screen === 'summary'));

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F8] text-[#111827]">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#DDE3EA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <button
            onClick={() => {
              setScreen('path');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-xl font-bold tracking-tight text-[#111827] whitespace-nowrap shrink-0"
          >
            MatterShift
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            {(
              [
                { id: 'path', label: 'All Steps' },
                { id: 'guide', label: 'Field Guide', reqStep: 'guide' as StepId },
                { id: 'sandbox', label: 'Sandbox', reqStep: 'sandbox' as StepId },
                { id: 'reflection', label: 'Reflection', reqStep: 'reflection' as StepId },
                { id: 'scores', label: 'Scores' },
              ] as const
            ).map((item) => {
              const locked =
                'reqStep' in item && !isStepUnlocked(item.reqStep, progress.completedSteps);
              const lockTitle =
                'reqStep' in item
                  ? `Complete Step ${
                      LEARNING_STEPS.findIndex((s) => s.id === item.reqStep)
                    } first`
                  : undefined;
              return (
                <button
                  key={item.id}
                  disabled={locked}
                  title={locked ? lockTitle : undefined}
                  onClick={() => {
                    if (locked) return;
                    playTone('click', progress.soundEnabled);
                    setScreen(item.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`inline-flex items-center gap-1 py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    locked
                      ? 'border-transparent text-[#94A3B8] cursor-not-allowed'
                      : navActive(item.id)
                      ? 'border-[#0F52BA] text-[#111827]'
                      : 'border-transparent text-[#4B5563] hover:text-[#111827]'
                  }`}
                >
                  {locked && <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            onClick={() => openStep(nextStepId)}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-[#0F52BA] hover:bg-[#0C449B] rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {allComplete ? 'View Reflection' : `Go to Step ${nextStepObj.stepNumber}`}
          </button>
        </div>

        {/* Mobile navigation row */}
        <nav className="md:hidden flex items-center justify-around border-t border-[#E5E9EF] px-2 h-11 text-xs font-medium bg-white">
          {(
            [
              { id: 'path', label: 'Steps' },
              { id: 'guide', label: 'Guide', reqStep: 'guide' as StepId },
              { id: 'sandbox', label: 'Sandbox', reqStep: 'sandbox' as StepId },
              { id: 'reflection', label: 'Reflect', reqStep: 'reflection' as StepId },
              { id: 'scores', label: 'Scores' },
            ] as const
          ).map((item) => {
            const locked =
              'reqStep' in item && !isStepUnlocked(item.reqStep, progress.completedSteps);
            return (
              <button
                key={item.id}
                disabled={locked}
                onClick={() => {
                  if (locked) return;
                  playTone('click', progress.soundEnabled);
                  setScreen(item.id);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`inline-flex items-center gap-1 px-2 py-1.5 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                  locked
                    ? 'border-transparent text-[#94A3B8] cursor-not-allowed'
                    : navActive(item.id)
                    ? 'border-[#0F52BA] text-[#111827]'
                    : 'border-transparent text-[#4B5563]'
                }`}
              >
                {locked && <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />}
                {item.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="flex-1">
        {screen === 'guide' && (
          <FieldGuideView
            onBack={() => setScreen('path')}
            onContinue={() => {
              markStepComplete('guide');
              openStep('sandbox', true);
            }}
          />
        )}

        {screen === 'sandbox' && (
          <SandboxView
            onBack={() => setScreen('path')}
            onContinue={() => {
              markStepComplete('sandbox');
              openStep('classify', true);
            }}
          />
        )}

        {screen === 'playing' && (
          <GamePlay
            key={sessionKey}
            mode={activeMode}
            difficulty={difficulty}
            roundLength={roundLength}
            soundEnabled={progress.soundEnabled}
            onToggleSound={toggleSound}
            onExit={() => setScreen('path')}
            onComplete={handleCompleteRound}
          />
        )}

        {screen === 'summary' && summary && (
          <RoundSummary
            summary={summary}
            onPlayAgain={() => openStep(summary.mode)}
            onNextStep={handleSummaryNext}
            onGoHome={() => setScreen('path')}
          />
        )}

        {screen === 'reflection' && (
          <ReflectionView
            progress={progress}
            onSaveReflection={handleSaveReflection}
            onBack={() => setScreen('path')}
            onViewScores={() => setScreen('scores')}
          />
        )}

        {screen === 'scores' && (
          <ScoresView progress={progress} onReset={handleResetProgress} />
        )}

        {screen === 'path' && (
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12 animate-panel">
            {/* Concise Welcome Banner */}
            <section className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch mb-8">
              <div className="md:col-span-7 flex flex-col justify-center">
                <p className="text-xs font-medium text-[#0F52BA] mb-2">
                  Physical vs. Chemical Changes · Guided Practice
                </p>
                <h1 className="text-[clamp(2rem,3.6vw,2.9rem)] font-bold tracking-tight leading-[1.1] text-[#111827] mb-3">
                  Follow these 6 steps in order.
                </h1>
                <p className="text-base text-[#4B5563] leading-relaxed mb-5 max-w-xl">
                  Start with the quick rules and models, complete 4 questions in each game (or
                  keep practicing if you want more), and finish with a short reflection.
                </p>

                <div className="flex flex-wrap items-center gap-4 text-sm tabular-nums">
                  <span className="font-medium text-[#111827]">
                    {completedCount} of {totalSteps} steps done
                  </span>
                  <span className="text-[#CBD5E1]" aria-hidden="true">
                    ·
                  </span>
                  <span className="text-[#64748B]">
                    {rank.title} ({progress.totalXp.toLocaleString()} XP)
                  </span>
                </div>
              </div>

              <div className="md:col-span-5">
                <div className="h-48 md:h-full min-h-[190px] rounded-xl overflow-hidden border border-[#DDE3EA] bg-gradient-to-br from-[#E2E8F0] to-[#F1F5F9]">
                  {!heroError ? (
                    <img
                      src={HERO_IMG}
                      alt="Sunlit chemistry bench with melting ice, amber beaker, and glass molecular models"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroError(true)}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-sm font-medium text-[#475569]">
                      MatterShift Lab
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* Clear 1 → 6 Sequential Progress Bar */}
            <div className="h-1.5 w-full bg-[#E5E9EF] rounded-full overflow-hidden mb-6">
              <div
                className="h-full bg-[#047857] transition-transform duration-300 ease-out origin-left"
                style={{ transform: `scaleX(${Math.max(0.02, completedCount / totalSteps)})` }}
              />
            </div>

            {/* Numbered Step-by-Step Activity Pathway */}
            <section className="space-y-3 mb-8" aria-label="Learning path steps">
              {LEARNING_STEPS.map((step, index) => {
                const isDone = progress.completedSteps.includes(step.id);
                const unlocked = isStepUnlocked(step.id, progress.completedSteps);
                const isCurrent = !allComplete && step.id === nextStepId;
                const actionLabel = !unlocked
                  ? 'Locked'
                  : isDone
                  ? step.id === 'guide' || step.id === 'sandbox' || step.id === 'reflection'
                    ? 'Review'
                    : 'Practice More'
                  : `Start Step ${step.stepNumber}`;

                return (
                  <div
                    key={step.id}
                    className={`rounded-xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                      isCurrent
                        ? 'bg-white border-[#0F52BA] shadow-sm'
                        : isDone
                        ? 'bg-white border-[#047857]/30'
                        : unlocked
                        ? 'bg-white border-[#DDE3EA]'
                        : 'bg-[#F8FAFC] border-[#E5E9EF]'
                    }`}
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-mono font-semibold text-sm ${
                          isDone
                            ? 'bg-[#ECFDF5] text-[#047857] border border-[#047857]/30'
                            : isCurrent
                            ? 'bg-[#0F52BA] text-white'
                            : unlocked
                            ? 'bg-[#F1F5F9] text-[#475569] border border-[#DDE3EA]'
                            : 'bg-[#E5E9EF]/70 text-[#94A3B8] border border-[#DDE3EA]'
                        }`}
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-5 h-5" aria-label="Completed" />
                        ) : !unlocked ? (
                          <Lock className="w-4 h-4" aria-label="Locked" />
                        ) : (
                          step.stepNumber
                        )}
                      </div>

                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs mb-0.5">
                          <span className="font-medium text-[#64748B]">
                            Step {step.stepNumber} · {step.shortLabel} · {step.timeHint}
                          </span>
                          {isCurrent && (
                            <span className="font-semibold text-[#0F52BA]">· Up next</span>
                          )}
                          {isDone && (
                            <span className="font-semibold text-[#047857]">· Completed</span>
                          )}
                          {!unlocked && (
                            <span className="font-medium text-[#64748B]">
                              · Complete Step {index} to unlock
                            </span>
                          )}
                        </div>
                        <h2
                          className={`text-lg font-semibold leading-snug ${
                            unlocked ? 'text-[#111827]' : 'text-[#64748B]'
                          }`}
                        >
                          {step.title}
                        </h2>
                        <p
                          className={`text-sm mt-0.5 max-w-2xl ${
                            unlocked ? 'text-[#4B5563]' : 'text-[#94A3B8]'
                          }`}
                        >
                          {step.summary}
                        </p>
                      </div>
                    </div>

                    <button
                      disabled={!unlocked}
                      onClick={() => openStep(step.id)}
                      className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                        !unlocked
                          ? 'bg-[#F1F5F9] text-[#94A3B8] border border-[#E5E9EF] cursor-not-allowed'
                          : isCurrent
                          ? 'bg-[#0F52BA] text-white hover:bg-[#0C449B]'
                          : 'bg-white text-[#111827] border border-[#DDE3EA] hover:bg-[#F8FAFC] hover:border-[#94A3B8]'
                      }`}
                    >
                      {!unlocked && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
                      {actionLabel}
                      {unlocked && <ArrowRight className="w-4 h-4" />}
                    </button>
                  </div>
                );
              })}
            </section>

            {/* Compact Game Difficulty & Length Options (applies to Steps 3–5) */}
            <section className="bg-white border border-[#DDE3EA] rounded-xl p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-sm font-semibold text-[#111827]">
                  Game settings for Steps 3–5
                </div>
                <div className="text-xs text-[#64748B]">
                  Each round starts with 4 questions — after finishing, move on or practice more.
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1 p-1 bg-[#E5E9EF]/80 rounded-lg">
                  {(['novice', 'standard', 'honors'] as Difficulty[]).map((level) => (
                    <button
                      key={level}
                      onClick={() => setDifficulty(level)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap shrink-0 ${
                        difficulty === level
                          ? 'bg-white text-[#111827] shadow-sm'
                          : 'text-[#4B5563] hover:text-[#111827]'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1 p-1 bg-[#E5E9EF]/80 rounded-lg">
                  {[4, 6, 8].map((len) => (
                    <button
                      key={len}
                      onClick={() => setRoundLength(len)}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                        roundLength === len
                          ? 'bg-white text-[#111827] shadow-sm'
                          : 'text-[#4B5563] hover:text-[#111827]'
                      }`}
                    >
                      {len} Qs
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      <footer className="border-t border-[#DDE3EA] bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-4 text-xs text-[#64748B]">
          <span>MatterShift · Physical &amp; Chemical Changes Practice</span>
          <span>Progress is saved locally in your browser</span>
        </div>
      </footer>
    </div>
  );
}
