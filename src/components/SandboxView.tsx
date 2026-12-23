import { useState } from 'react';
import { ArrowLeft, ArrowRight, Flame, Pause, Play, Snowflake } from 'lucide-react';
import { SCENARIOS, type ChangeType } from '../data/chemistryData';
import { NanoChamber } from './NanoChamber';
import { ChemEquation } from './ChemEquation';
import { AtomKey } from './AtomKey';

interface SandboxViewProps {
  onBack: () => void;
  onContinue: () => void;
}

export function SandboxView({ onBack, onContinue }: SandboxViewProps) {
  const [filter, setFilter] = useState<'all' | ChangeType>('all');
  const [selectedId, setSelectedId] = useState<string>('water-boiling');
  const [playing, setPlaying] = useState(true);
  const [showSymbols, setShowSymbols] = useState(true);

  const filtered =
    filter === 'all' ? SCENARIOS : SCENARIOS.filter((s) => s.type === filter);

  const active =
    filtered.find((s) => s.id === selectedId) || filtered[0] || SCENARIOS[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10 animate-panel">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5563] hover:text-[#111827] transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          All Steps
        </button>
        <span className="text-xs font-medium text-[#0F52BA]">Step 2 of 6 · Explore the Models</span>
      </div>

      <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-[#111827] mb-1.5">
            Representation Sandbox
          </h1>
          <p className="text-sm sm:text-base text-[#4B5563]">
            Click a few physical and chemical examples to compare their particles and formulas.
          </p>
        </div>

        {/* Interactive segmented filter */}
        <div className="flex items-center gap-1 p-1 bg-[#E5E9EF]/80 rounded-lg">
          {(
            [
              { id: 'all', label: 'All (18)' },
              { id: 'physical', label: 'Physical (9)' },
              { id: 'chemical', label: 'Chemical (9)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setFilter(tab.id);
                const nextList =
                  tab.id === 'all'
                    ? SCENARIOS
                    : SCENARIOS.filter((s) => s.type === tab.id);
                if (!nextList.some((s) => s.id === selectedId) && nextList[0]) {
                  setSelectedId(nextList[0].id);
                }
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? 'bg-white text-[#111827] shadow-sm'
                  : 'text-[#4B5563] hover:text-[#111827]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Two-Zone Sandbox Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[290px_1fr] gap-6 items-start mb-8">
        {/* Scenario Picker List */}
        <div className="bg-white border border-[#DDE3EA] rounded-xl overflow-hidden max-h-[600px] overflow-y-auto">
          <div className="divide-y divide-[#E5E9EF]">
            {filtered.map((sc) => {
              const isSelected = sc.id === active.id;
              return (
                <button
                  key={sc.id}
                  onClick={() => setSelectedId(sc.id)}
                  className={`w-full text-left px-4 py-3 transition-colors ${
                    isSelected ? 'bg-[#0F52BA]/[0.07]' : 'hover:bg-[#F8FAFC]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-0.5">
                    <span
                      className={`text-sm font-medium truncate ${
                        isSelected ? 'text-[#0F52BA]' : 'text-[#111827]'
                      }`}
                    >
                      {sc.title}
                    </span>
                    <span
                      className={`text-[11px] font-medium shrink-0 ${
                        sc.type === 'physical' ? 'text-[#0E7490]' : 'text-[#C2410C]'
                      }`}
                    >
                      {sc.type === 'physical' ? 'Physical' : 'Chemical'}
                    </span>
                  </div>
                  <div className="text-xs text-[#64748B] truncate chem-eq">
                    {sc.equation}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Live Interactive Stage */}
        <div className="bg-white border border-[#DDE3EA] rounded-xl p-5 sm:p-7 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-[#E5E9EF]">
            <div>
              <div className="flex items-center gap-2 text-xs font-medium mb-1.5">
                <span
                  className={`inline-flex items-center gap-1 ${
                    active.type === 'physical' ? 'text-[#0E7490]' : 'text-[#C2410C]'
                  }`}
                >
                  {active.type === 'physical' ? (
                    <Snowflake className="w-3.5 h-3.5" />
                  ) : (
                    <Flame className="w-3.5 h-3.5" />
                  )}
                  {active.type === 'physical' ? 'Physical change' : 'Chemical change'}
                </span>
                <span className="text-[#94A3B8]" aria-hidden="true">
                  ·
                </span>
                <span className="text-[#64748B] capitalize">{active.difficulty}</span>
                {active.tricky && (
                  <>
                    <span className="text-[#94A3B8]" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[#C2410C]">Common trap</span>
                  </>
                )}
              </div>
              <h2 className="text-2xl font-semibold text-[#111827]">{active.title}</h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowSymbols((s) => !s)}
                className="px-3 py-2 text-xs font-medium rounded-lg border border-[#DDE3EA] bg-white text-[#374151] hover:bg-[#F8FAFC] transition-colors whitespace-nowrap"
              >
                {showSymbols ? 'Hide symbols' : 'Show symbols'}
              </button>
              <button
                onClick={() => setPlaying((p) => !p)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#0F52BA] text-white hover:bg-[#0C449B] transition-colors whitespace-nowrap"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {playing ? 'Pause' : 'Play'}
              </button>
            </div>
          </div>

          {/* 1. Macroscopic */}
          <div className="py-5 border-b border-[#E5E9EF]">
            <p className="text-xs font-medium text-[#64748B] mb-1.5">
              1. Macroscopic observation
            </p>
            <p className="text-sm sm:text-base text-[#1F2937] leading-relaxed mb-2">
              {active.macroDescription}
            </p>
            <p className="text-xs text-[#64748B]">
              {active.macroObservationTags.join(' · ')}
            </p>
          </div>

          {/* 2. Symbolic */}
          <div className="py-5 border-b border-[#E5E9EF]">
            <p className="text-xs font-medium text-[#64748B] mb-1">
              2. Symbolic equation
            </p>
            <ChemEquation
              equation={active.equation}
              className="text-xl sm:text-2xl font-medium text-[#111827]"
              highlightStates
            />
          </div>

          {/* 3. Particle / Nano */}
          <div className="pt-5">
            <p className="text-xs font-medium text-[#64748B] mb-3">
              3. Particulate (nano) model
            </p>
            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4 mb-2">
              <NanoChamber
                config={active.before}
                label="Before"
                playing={playing}
                height={224}
                showSymbols={showSymbols}
              />
              <ArrowRight className="w-5 h-5 text-[#64748B] mx-auto rotate-90 md:rotate-0" />
              <NanoChamber
                config={active.after}
                label="After"
                playing={playing}
                height={224}
                showSymbols={showSymbols}
                tone={active.type === 'physical' ? 'physical' : 'chemical'}
              />
            </div>

            <AtomKey elements={active.elementsUsed} />
          </div>

          {/* Concept takeaway */}
          <div className="mt-5 p-4 rounded-lg bg-[#F8FAFC] border border-[#E5E9EF]">
            <p className="text-sm text-[#1F2937] leading-relaxed">
              <span className="font-semibold text-[#111827]">Why it is {active.type}: </span>
              {active.whyExplanation}
            </p>
            {active.misconceptionNote && (
              <p className="mt-2.5 text-xs text-[#9A3412] bg-[#FFF7ED] border border-[#FED7AA] rounded-md px-3 py-2">
                Misconception check: {active.misconceptionNote}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Clear Step Footer */}
      <div className="bg-white border border-[#DDE3EA] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-semibold text-[#111827]">Ready to start practicing?</div>
          <div className="text-sm text-[#4B5563]">
            Next up is Step 3: Quick Sort — your first game round.
          </div>
        </div>
        <button
          onClick={onContinue}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0F52BA] hover:bg-[#0C449B] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          Done · Start Step 3: Quick Sort
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
