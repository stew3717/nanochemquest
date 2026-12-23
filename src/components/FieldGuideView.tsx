import { ArrowLeft, ArrowRight, Flame, Snowflake } from 'lucide-react';
import { getScenarioById } from '../data/chemistryData';
import { NanoChamber } from './NanoChamber';
import { ChemEquation } from './ChemEquation';
import { AtomKey } from './AtomKey';

interface FieldGuideViewProps {
  onBack: () => void;
  onContinue: () => void;
}

export function FieldGuideView({ onBack, onContinue }: FieldGuideViewProps) {
  const boiling = getScenarioById('water-boiling');
  const electrolysis = getScenarioById('electrolysis-water');

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 animate-panel">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#4B5563] hover:text-[#111827] transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          All Steps
        </button>
        <span className="text-xs font-medium text-[#0F52BA]">Step 1 of 6 · Learn the Rules</span>
      </div>

      <div className="mb-8">
        <h1 className="text-3xl font-semibold tracking-tight text-[#111827] mb-2">
          Three Ways to See a Change
        </h1>
        <p className="text-base text-[#4B5563] max-w-2xl leading-relaxed">
          High school chemistry connects what you observe (macroscopic), what particles are doing
          (nano), and how we write the formula (symbolic).
        </p>
      </div>

      {/* Physical vs Chemical Comparison Matrix (no conservation of mass row) */}
      <div className="bg-white border border-[#DDE3EA] rounded-xl overflow-hidden shadow-sm mb-8">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#DDE3EA] bg-[#F8FAFC]">
                <th className="py-3.5 px-5 font-semibold text-[#111827]">Level</th>
                <th className="py-3.5 px-5 font-semibold text-[#0E7490]">
                  <span className="inline-flex items-center gap-1.5">
                    <Snowflake className="w-4 h-4" /> Physical Change
                  </span>
                </th>
                <th className="py-3.5 px-5 font-semibold text-[#C2410C]">
                  <span className="inline-flex items-center gap-1.5">
                    <Flame className="w-4 h-4" /> Chemical Change
                  </span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5E9EF] align-top">
              <tr>
                <td className="py-4 px-5 font-medium text-[#111827]">Macroscopic</td>
                <td className="py-4 px-5 text-[#374151]">
                  Shape, size, or state changes (melting, boiling, grinding, dissolving). Often
                  easily reversed.
                </td>
                <td className="py-4 px-5 text-[#374151]">
                  A brand-new substance forms with new properties — new gas, solid precipitate,
                  flame, odor, or permanent color change.
                </td>
              </tr>
              <tr>
                <td className="py-4 px-5 font-medium text-[#111827]">Nano (Particle)</td>
                <td className="py-4 px-5 text-[#374151]">
                  Intact molecules or ions change spacing, speed, or arrangement. Covalent bonds
                  inside molecules stay glued together.
                </td>
                <td className="py-4 px-5 text-[#374151]">
                  Existing chemical bonds break and atoms rearrange into brand-new molecules or
                  compounds.
                </td>
              </tr>
              <tr>
                <td className="py-4 px-5 font-medium text-[#111827]">Symbolic</td>
                <td className="py-4 px-5 text-[#374151]">
                  Same chemical formula appears on both sides; usually only phase labels change:{' '}
                  <ChemEquation
                    equation="H2O(l) → H2O(g)"
                    className="text-[#111827] font-medium ml-1"
                  />
                </td>
                <td className="py-4 px-5 text-[#374151]">
                  Different chemical formulas appear on the products side:{' '}
                  <ChemEquation
                    equation="2H2O(l) → 2H2(g) + O2(g)"
                    className="text-[#111827] font-medium ml-1"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Classic Side-by-Side Comparison: Boiling vs Electrolysis */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-[#111827] mb-1.5">
          The #1 Exam Trap: Boiling vs. Electrolysis
        </h2>
        <p className="text-sm text-[#4B5563] mb-4">
          Both start with liquid water and make bubbles. Look at the nano level to spot the
          difference.
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-[#0E7490]/30 rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0E7490]">
                <Snowflake className="w-4 h-4" /> Boiling (Physical)
              </span>
              <ChemEquation
                equation={boiling.equation}
                className="text-sm font-medium text-[#111827]"
              />
            </div>
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 mb-2">
              <NanoChamber config={boiling.before} height={138} compact showSymbols={false} />
              <ArrowRight className="w-4 h-4 text-[#64748B]" />
              <NanoChamber
                config={boiling.after}
                height={138}
                compact
                showSymbols={false}
                tone="physical"
              />
            </div>
            <AtomKey elements={boiling.elementsUsed} />
            <p className="text-xs text-[#4B5563] mt-3 leading-relaxed">
              Whole H₂O molecules simply spread farther apart into steam. Zero covalent bonds break.
            </p>
          </div>

          <div className="bg-white border border-[#C2410C]/30 rounded-xl p-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#C2410C]">
                <Flame className="w-4 h-4" /> Electrolysis (Chemical)
              </span>
              <ChemEquation
                equation={electrolysis.equation}
                className="text-sm font-medium text-[#111827]"
              />
            </div>
            <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 mb-2">
              <NanoChamber
                config={electrolysis.before}
                height={138}
                compact
                showSymbols={false}
              />
              <ArrowRight className="w-4 h-4 text-[#64748B]" />
              <NanoChamber
                config={electrolysis.after}
                height={138}
                compact
                showSymbols={false}
                tone="chemical"
              />
            </div>
            <AtomKey elements={electrolysis.elementsUsed} />
            <p className="text-xs text-[#4B5563] mt-3 leading-relaxed">
              Electricity splits H₂O bonds and forms two new gases: hydrogen (H₂) and oxygen (O₂).
            </p>
          </div>
        </div>
      </div>

      {/* State Symbols Quick Reference */}
      <div className="bg-white border border-[#DDE3EA] rounded-xl p-5 sm:p-6 mb-8">
        <h2 className="text-lg font-semibold text-[#111827] mb-3">State Symbols Reference</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
          <div>
            <div className="font-mono font-semibold text-[#0E7490] mb-1">(s) Solid</div>
            <p className="text-xs text-[#4B5563]">Rigid lattice, particles vibrate in fixed spots.</p>
          </div>
          <div>
            <div className="font-mono font-semibold text-[#0E7490] mb-1">(l) Liquid</div>
            <p className="text-xs text-[#4B5563]">Close together, free to slide past neighbors.</p>
          </div>
          <div>
            <div className="font-mono font-semibold text-[#0E7490] mb-1">(g) Gas</div>
            <p className="text-xs text-[#4B5563]">Far apart, fast motion filling container.</p>
          </div>
          <div>
            <div className="font-mono font-semibold text-[#0E7490] mb-1">(aq) Aqueous</div>
            <p className="text-xs text-[#4B5563]">Dissolved uniformly in liquid water.</p>
          </div>
        </div>
      </div>

      {/* Clear Step Footer */}
      <div className="bg-white border border-[#DDE3EA] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-semibold text-[#111827]">Ready to explore real examples?</div>
          <div className="text-sm text-[#4B5563]">
            Next, watch animated before-and-after particle models in the Sandbox.
          </div>
        </div>
        <button
          onClick={onContinue}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0F52BA] hover:bg-[#0C449B] rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          Done · Continue to Step 2
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
