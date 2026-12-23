import { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Copy, Check, Download } from 'lucide-react';
import { SCENARIOS } from '../data/chemistryData';
import type { GameMode, ProgressState, ReflectionAnswers } from '../utils/storage';
import { downloadReflectionPdf } from '../utils/exportPdf';

interface ReflectionViewProps {
  progress: ProgressState;
  onSaveReflection: (answers: ReflectionAnswers) => void;
  onBack: () => void;
  onViewScores: () => void;
}

const MODE_LABELS: Record<GameMode, string> = {
  classify: 'Step 3 · Quick Sort',
  triad: 'Step 4 · Triad Match',
  detective: 'Step 5 · Spot the Trick',
};

export function ReflectionView({
  progress,
  onSaveReflection,
  onBack,
  onViewScores,
}: ReflectionViewProps) {
  const [studentName, setStudentName] = useState(progress.reflection.studentName || '');
  const [q1, setQ1] = useState(progress.reflection.q1Nano);
  const [q2, setQ2] = useState(progress.reflection.q2Symbolic);
  const [q3, setQ3] = useState(progress.reflection.q3Tricky);
  const [savedNotice, setSavedNotice] = useState(false);
  const [downloadedNotice, setDownloadedNotice] = useState(false);
  const [copied, setCopied] = useState(false);

  // Compute overall student results across answered questions
  const totalAttempts = progress.history.reduce((sum, h) => sum + h.total, 0);
  const totalCorrect = progress.history.reduce((sum, h) => sum + h.correct, 0);
  const overallPct = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;

  const byMode = (['classify', 'triad', 'detective'] as GameMode[]).map((mode) => {
    const entries = progress.history.filter((h) => h.mode === mode);
    const total = entries.reduce((sum, e) => sum + e.total, 0);
    const correct = entries.reduce((sum, e) => sum + e.correct, 0);
    return {
      mode,
      label: MODE_LABELS[mode],
      rounds: entries.length,
      total,
      correct,
      pct: total > 0 ? Math.round((correct / total) * 100) : null,
    };
  });

  const missedScenarios = SCENARIOS.filter((sc) => {
    const m = progress.mastery[sc.id];
    return m && m.attempts > m.correct;
  });

  const allFilled = q1.trim().length > 0 && q2.trim().length > 0 && q3.trim().length > 0;
  const isCompleted = Boolean(progress.reflection.savedAt);

  const handleSave = () => {
    const payload: ReflectionAnswers = {
      studentName: studentName.trim(),
      q1Nano: q1.trim(),
      q2Symbolic: q2.trim(),
      q3Tricky: q3.trim(),
      savedAt: new Date().toISOString(),
    };
    onSaveReflection(payload);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  const handleDownloadPdf = () => {
    // Also persist the latest responses when downloading
    if (allFilled) {
      onSaveReflection({
        studentName: studentName.trim(),
        q1Nano: q1.trim(),
        q2Symbolic: q2.trim(),
        q3Tricky: q3.trim(),
        savedAt: progress.reflection.savedAt || new Date().toISOString(),
      });
    }

    downloadReflectionPdf({
      studentName: studentName.trim(),
      overallCorrect: totalCorrect,
      overallTotal: totalAttempts,
      overallPct,
      byMode: byMode.map((m) => ({
        mode: m.mode,
        label: m.label,
        correct: m.correct,
        total: m.total,
        pct: m.pct,
      })),
      missedTitles: missedScenarios.map((s) => `${s.title} (${s.type})`),
      q1Nano: q1,
      q2Symbolic: q2,
      q3Tricky: q3,
    });

    setDownloadedNotice(true);
    setTimeout(() => setDownloadedNotice(false), 3000);
  };

  const handleCopySummary = async () => {
    const summaryText = [
      'MatterShift — Physical vs. Chemical Changes Reflection',
      studentName.trim() ? `Student: ${studentName.trim()}` : null,
      `Overall Score: ${
        overallPct !== null ? `${totalCorrect}/${totalAttempts} (${overallPct}%)` : 'No questions completed yet'
      }`,
      '',
      '1. How can you tell a physical change from a chemical change by looking at a nano (particle) diagram?',
      q1.trim() || '(No answer)',
      '',
      '2. How can you tell them apart from a symbolic equation? Give one example.',
      q2.trim() || '(No answer)',
      '',
      '3. Which example felt trickiest or surprised you most, and what helped you figure it out?',
      q3.trim() || '(No answer)',
    ]
      .filter((line): line is string => line !== null)
      .join('\n');

    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8 sm:py-10 animate-panel">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5563] hover:text-[#111827] transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          All Steps
        </button>
        <span className="text-xs font-medium text-[#0F52BA]">Step 6 of 6 · Reflect &amp; Review</span>
      </div>

      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-[#111827] mb-2">
          How You Did &amp; Reflection
        </h1>
        <p className="text-base text-[#4B5563] max-w-2xl leading-relaxed">
          Review your practice results below, answer three short reflection questions, and download
          your completed sheet as a PDF.
        </p>
      </div>

      {/* Results Recap Card */}
      <section className="bg-white border border-[#DDE3EA] rounded-xl p-5 sm:p-6 shadow-sm mb-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[#E5E9EF] mb-4">
          <h2 className="text-lg font-semibold text-[#111827]">Your Practice Results</h2>
          <span className="font-mono text-sm font-semibold text-[#0F52BA] tabular-nums">
            {overallPct !== null
              ? `${totalCorrect} / ${totalAttempts} correct (${overallPct}%)`
              : 'No questions answered yet'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4 tabular-nums">
          {byMode.map((row) => (
            <div key={row.mode} className="rounded-lg bg-[#F8FAFC] border border-[#E5E9EF] p-4">
              <div className="text-xs font-medium text-[#64748B] mb-1">{row.label}</div>
              {row.pct !== null ? (
                <>
                  <div className="text-2xl font-mono font-semibold text-[#111827]">
                    {row.pct}%
                  </div>
                  <div className="text-xs text-[#64748B]">
                    {row.correct} of {row.total} questions right
                  </div>
                </>
              ) : (
                <div className="text-sm text-[#64748B] pt-1">Not tried yet</div>
              )}
            </div>
          ))}
        </div>

        {missedScenarios.length > 0 && (
          <div className="pt-3 border-t border-[#E5E9EF]">
            <p className="text-xs font-medium text-[#64748B] mb-1.5">
              Examples you missed at least once (worth reviewing):
            </p>
            <p className="text-sm text-[#374151]">
              {missedScenarios.map((s) => `${s.title} (${s.type})`).join(' · ')}
            </p>
          </div>
        )}
      </section>

      {/* Three Reflection Questions */}
      <section className="bg-white border border-[#DDE3EA] rounded-xl p-5 sm:p-7 shadow-sm space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-[#111827] mb-1">
              Three Reflection Questions
            </h2>
            <p className="text-sm text-[#64748B]">
              Complete all three responses to save and download your reflection PDF.
            </p>
          </div>
        </div>

        <div>
          <label
            htmlFor="student-name"
            className="block text-sm font-semibold text-[#111827] mb-1.5"
          >
            Your name <span className="font-normal text-[#64748B]">(optional, appears on PDF)</span>
          </label>
          <input
            id="student-name"
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="First and last name"
            className="w-full sm:max-w-sm rounded-lg border border-[#CBD5E1] bg-[#FBFCFD] px-3.5 py-2 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#0F52BA] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="reflect-q1"
            className="block text-sm font-semibold text-[#111827] mb-2"
          >
            1. In your own words, how can you tell a physical change from a chemical change by
            looking at a particle (nano) diagram?
          </label>
          <textarea
            id="reflect-q1"
            rows={3}
            value={q1}
            onChange={(e) => setQ1(e.target.value)}
            placeholder="Think about whether molecules stay together or break apart and re-bond..."
            className="w-full rounded-lg border border-[#CBD5E1] bg-[#FBFCFD] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#0F52BA] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="reflect-q2"
            className="block text-sm font-semibold text-[#111827] mb-2"
          >
            2. How can you tell a physical change from a chemical change by looking at a symbolic
            equation? Give one example from the activities.
          </label>
          <textarea
            id="reflect-q2"
            rows={3}
            value={q2}
            onChange={(e) => setQ2(e.target.value)}
            placeholder="Compare the formulas on the left side and right side of the arrow..."
            className="w-full rounded-lg border border-[#CBD5E1] bg-[#FBFCFD] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#0F52BA] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="reflect-q3"
            className="block text-sm font-semibold text-[#111827] mb-2"
          >
            3. Which scenario surprised you the most or felt trickiest, and what helped you figure
            it out?
          </label>
          <textarea
            id="reflect-q3"
            rows={3}
            value={q3}
            onChange={(e) => setQ3(e.target.value)}
            placeholder="For example: boiling water, dissolving salt, uncapping soda, or heating iron and sulfur..."
            className="w-full rounded-lg border border-[#CBD5E1] bg-[#FBFCFD] px-3.5 py-2.5 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#0F52BA] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={handleSave}
              disabled={!allFilled}
              className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed ${
                isCompleted
                  ? 'bg-white text-[#111827] border border-[#DDE3EA] hover:bg-[#F8FAFC]'
                  : 'bg-[#0F52BA] text-white hover:bg-[#0C449B]'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {isCompleted ? 'Update Saved Reflection' : 'Save Reflection'}
            </button>

            <button
              onClick={handleDownloadPdf}
              disabled={!allFilled && !isCompleted}
              className={`inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg transition-colors whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed ${
                isCompleted
                  ? 'bg-[#0F52BA] text-white hover:bg-[#0C449B]'
                  : 'bg-white text-[#111827] border border-[#DDE3EA] hover:border-[#0F52BA] hover:bg-[#F8FAFC]'
              }`}
            >
              <Download className="w-4 h-4" />
              Download PDF
            </button>

            <button
              onClick={handleCopySummary}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#111827] bg-white border border-[#DDE3EA] hover:bg-[#F8FAFC] rounded-lg transition-colors whitespace-nowrap"
            >
              {copied ? <Check className="w-4 h-4 text-[#047857]" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copied!' : 'Copy Text'}
            </button>
          </div>

          <button
            onClick={onViewScores}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#0F52BA] hover:underline whitespace-nowrap"
          >
            View Full Scores
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {(savedNotice || downloadedNotice || isCompleted) && (
          <p className="text-xs font-medium text-[#047857] flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {downloadedNotice
              ? 'PDF downloaded! Check your downloads folder.'
              : savedNotice
              ? 'Reflection saved! You can now download it as a PDF.'
              : 'Reflection saved. Click Download PDF anytime to save a copy.'}
          </p>
        )}
      </section>
    </div>
  );
}
