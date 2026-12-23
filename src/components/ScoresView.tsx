import { Trash2 } from 'lucide-react';
import { SCENARIOS } from '../data/chemistryData';
import { getRank, type ProgressState } from '../utils/storage';

interface ScoresViewProps {
  progress: ProgressState;
  onReset: () => void;
}

export function ScoresView({ progress, onReset }: ScoresViewProps) {
  const rank = getRank(progress.totalXp);
  const masteredCount = SCENARIOS.filter((s) => {
    const m = progress.mastery[s.id];
    return m && m.correct >= 2 && m.correct / m.attempts >= 0.7;
  }).length;

  const modeName = (m: string) =>
    m === 'classify' ? 'Quick Sort' : m === 'triad' ? 'Triad Match' : 'Spot the Trick';

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 animate-panel">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#111827] mb-1.5">
            Progress &amp; Mastery
          </h1>
          <p className="text-sm sm:text-base text-[#4B5563]">
            Stored locally in this browser. Master a scenario by answering correctly twice at 70%+ accuracy.
          </p>
        </div>
        {progress.roundsPlayed > 0 && (
          <button
            onClick={onReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[#B91C1C] bg-white border border-[#FECACA] hover:bg-[#FEF2F2] rounded-lg transition-colors whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Reset Progress
          </button>
        )}
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 tabular-nums">
        <div className="bg-white border border-[#DDE3EA] rounded-xl p-5">
          <div className="text-xs text-[#64748B] mb-1">Rank</div>
          <div className="text-lg font-semibold text-[#111827] truncate">{rank.title}</div>
          <div className="text-xs text-[#64748B] mt-0.5">Level {rank.level} · {progress.totalXp.toLocaleString()} XP</div>
        </div>
        <div className="bg-white border border-[#DDE3EA] rounded-xl p-5">
          <div className="text-xs text-[#64748B] mb-1">Best score</div>
          <div className="text-2xl font-mono font-semibold text-[#111827]">
            {progress.bestScore.toLocaleString()}
          </div>
          <div className="text-xs text-[#64748B] mt-0.5">single round</div>
        </div>
        <div className="bg-white border border-[#DDE3EA] rounded-xl p-5">
          <div className="text-xs text-[#64748B] mb-1">Best streak</div>
          <div className="text-2xl font-mono font-semibold text-[#0F52BA]">
            {progress.bestStreak}
          </div>
          <div className="text-xs text-[#64748B] mt-0.5">correct in a row</div>
        </div>
        <div className="bg-white border border-[#DDE3EA] rounded-xl p-5">
          <div className="text-xs text-[#64748B] mb-1">Mastered</div>
          <div className="text-2xl font-mono font-semibold text-[#047857]">
            {masteredCount} / {SCENARIOS.length}
          </div>
          <div className="text-xs text-[#64748B] mt-0.5">scenarios mastered</div>
        </div>
      </div>

      {/* Rank progress bar */}
      <div className="bg-white border border-[#DDE3EA] rounded-xl p-5 mb-8">
        <div className="flex items-center justify-between text-xs mb-2 tabular-nums">
          <span className="font-medium text-[#111827]">Progress to next rank</span>
          <span className="text-[#64748B]">
            {rank.pct}% ({progress.totalXp.toLocaleString()} / {rank.nextXp.toLocaleString()} XP)
          </span>
        </div>
        <div className="h-2 w-full bg-[#E5E9EF] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#0F52BA] transition-transform duration-300 origin-left"
            style={{ transform: `scaleX(${Math.max(0.01, rank.pct / 100)})` }}
          />
        </div>
      </div>

      {/* Recent Rounds */}
      <div className="bg-white border border-[#DDE3EA] rounded-xl p-5 sm:p-6 mb-8">
        <h2 className="text-lg font-semibold text-[#111827] mb-3">Recent Rounds</h2>
        {progress.history.length === 0 ? (
          <p className="text-sm text-[#64748B] py-4">
            No completed rounds yet. Play a game mode to record your first score.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm tabular-nums">
              <thead>
                <tr className="border-b border-[#DDE3EA] text-xs text-[#64748B]">
                  <th className="py-2.5 pr-4 font-medium">Mode</th>
                  <th className="py-2.5 px-4 font-medium">Difficulty</th>
                  <th className="py-2.5 px-4 font-medium">Accuracy</th>
                  <th className="py-2.5 px-4 font-medium">Best streak</th>
                  <th className="py-2.5 pl-4 font-medium text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E9EF]">
                {progress.history.map((entry) => (
                  <tr key={entry.id}>
                    <td className="py-3 pr-4 font-medium text-[#111827]">{modeName(entry.mode)}</td>
                    <td className="py-3 px-4 text-[#4B5563] capitalize">{entry.difficulty}</td>
                    <td className="py-3 px-4 font-mono text-[#374151]">
                      {Math.round((entry.correct / Math.max(1, entry.total)) * 100)}% ({entry.correct}/
                      {entry.total})
                    </td>
                    <td className="py-3 px-4 font-mono text-[#374151]">{entry.bestStreak}</td>
                    <td className="py-3 pl-4 font-mono font-semibold text-[#111827] text-right">
                      {entry.score.toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Scenario Mastery Grid */}
      <div className="bg-white border border-[#DDE3EA] rounded-xl p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-[#111827] mb-4">Scenario Mastery</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {SCENARIOS.map((sc) => {
            const m = progress.mastery[sc.id];
            const pct = m && m.attempts > 0 ? Math.round((m.correct / m.attempts) * 100) : null;
            const mastered = m && m.correct >= 2 && m.correct / m.attempts >= 0.7;
            return (
              <div
                key={sc.id}
                className="flex items-center justify-between gap-3 py-2.5 px-3.5 rounded-lg border border-[#E5E9EF] text-sm"
              >
                <div className="min-w-0">
                  <div className="font-medium text-[#111827] truncate">{sc.title}</div>
                  <div
                    className={`text-xs ${
                      sc.type === 'physical' ? 'text-[#0E7490]' : 'text-[#C2410C]'
                    }`}
                  >
                    {sc.type === 'physical' ? 'Physical' : 'Chemical'}
                  </div>
                </div>
                <div className="text-right shrink-0 tabular-nums">
                  {pct === null ? (
                    <span className="text-xs text-[#94A3B8]">—</span>
                  ) : (
                    <>
                      <div
                        className={`font-mono text-xs font-semibold ${
                          mastered ? 'text-[#047857]' : 'text-[#374151]'
                        }`}
                      >
                        {pct}%
                      </div>
                      <div className="text-[11px] text-[#64748B]">
                        {m.correct}/{m.attempts}
                      </div>
                    </>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
