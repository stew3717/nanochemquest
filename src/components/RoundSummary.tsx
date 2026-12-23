import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { getScenarioById } from '../data/chemistryData';
import type { RoundCompletePayload } from './GamePlay';
import { ChemEquation } from './ChemEquation';
import type { GameMode } from '../utils/storage';

interface RoundSummaryProps {
  summary: RoundCompletePayload;
  onPlayAgain: () => void;
  onNextStep: () => void;
  onGoHome: () => void;
}

function getNextInfo(mode: GameMode): { label: string } {
  if (mode === 'classify') return { label: 'Move On to Step 4: Triad Match' };
  if (mode === 'triad') return { label: 'Move On to Step 5: Spot the Trick' };
  return { label: 'Move On to Step 6: Reflect & Review' };
}

export function RoundSummary({
  summary,
  onPlayAgain,
  onNextStep,
  onGoHome,
}: RoundSummaryProps) {
  const accuracy = Math.round((summary.correct / Math.max(1, summary.total)) * 100);
  const stepLabel =
    summary.mode === 'classify'
      ? 'Step 3 · Quick Sort'
      : summary.mode === 'triad'
      ? 'Step 4 · Triad Match'
      : 'Step 5 · Spot the Trick';

  const nextInfo = getNextInfo(summary.mode);

  const message =
    accuracy >= 75
      ? 'Nice work! You can move on to the next step now, or keep practicing with more questions.'
      : 'Good practice! You can move on to the next step, or try 4 more practice questions first.';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-12 animate-panel">
      <div className="bg-white border border-[#DDE3EA] rounded-xl p-6 sm:p-8 shadow-sm">
        <p className="text-xs font-medium text-[#047857] mb-2">
          {stepLabel} · {summary.total} questions complete
        </p>
        <h2 className="text-3xl font-semibold tracking-tight text-[#111827] mb-2">
          You got {summary.correct} of {summary.total} right ({accuracy}%)
        </h2>
        <p className="text-base text-[#4B5563] mb-6">{message}</p>

        {/* Metrics row */}
        <div className="grid grid-cols-3 gap-4 py-5 border-y border-[#E5E9EF] mb-6 tabular-nums">
          <div>
            <div className="text-xs text-[#64748B] mb-1">Score</div>
            <div className="text-2xl font-mono font-semibold text-[#111827]">
              {summary.score.toLocaleString()}
            </div>
            <div className="text-xs text-[#64748B]">points</div>
          </div>
          <div>
            <div className="text-xs text-[#64748B] mb-1">Best streak</div>
            <div className="text-2xl font-mono font-semibold text-[#0F52BA]">
              {summary.bestStreak}
            </div>
            <div className="text-xs text-[#64748B]">in a row</div>
          </div>
          <div>
            <div className="text-xs text-[#64748B] mb-1">XP earned</div>
            <div className="text-2xl font-mono font-semibold text-[#047857]">
              +{Math.round(summary.score * 0.6)}
            </div>
            <div className="text-xs text-[#64748B]">saved locally</div>
          </div>
        </div>

        {/* Review list */}
        <h3 className="text-sm font-semibold text-[#111827] mb-3">Round breakdown</h3>
        <div className="divide-y divide-[#E5E9EF] mb-7">
          {summary.results.map((r, i) => {
            const sc = getScenarioById(r.scenarioId);
            return (
              <div
                key={`${r.scenarioId}-${i}`}
                className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {r.correct ? (
                    <CheckCircle2 className="w-4 h-4 text-[#047857] shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#B91C1C] shrink-0" />
                  )}
                  <span className="font-medium text-[#111827] truncate">{sc.title}</span>
                  <span
                    className={`text-xs ${
                      sc.type === 'physical' ? 'text-[#0E7490]' : 'text-[#C2410C]'
                    }`}
                  >
                    {sc.type === 'physical' ? 'Physical' : 'Chemical'}
                  </span>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <ChemEquation equation={sc.equation} className="text-xs text-[#4B5563]" />
                  <span className="font-mono text-xs text-[#64748B] tabular-nums w-14 text-right">
                    {r.pointsEarned > 0 ? `+${r.pointsEarned}` : '0'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Clear two-choice footer */}
        <div className="rounded-lg bg-[#F8FAFC] border border-[#E5E9EF] p-4 sm:p-5">
          <p className="text-sm font-medium text-[#111827] mb-3">
            Choose what you want to do next:
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onNextStep}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0F52BA] hover:bg-[#0C449B] rounded-lg transition-colors whitespace-nowrap"
            >
              {nextInfo.label}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={onPlayAgain}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#111827] bg-white border border-[#DDE3EA] hover:border-[#0F52BA] hover:bg-white rounded-lg transition-colors whitespace-nowrap"
            >
              <RotateCcw className="w-4 h-4" />
              Practice {summary.total} More Questions
            </button>
            <button
              onClick={onGoHome}
              className="px-3 py-2.5 text-sm font-medium text-[#4B5563] hover:text-[#111827] transition-colors whitespace-nowrap"
            >
              Back to All Steps
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
