import React from 'react';

interface ChemEquationProps {
  equation: string;
  className?: string;
  highlightStates?: boolean;
}

/**
 * Renders chemical equations like `2H2O(l) → 2H2(g) + O2(g)` or `NaCl(s) → Na+(aq) + Cl-(aq)`
 * with authentic HTML subscripts, superscripts, and clean spacing.
 */
export function ChemEquation({ equation, className = '', highlightStates = false }: ChemEquationProps) {
  const parts = equation.split(/(\s+→\s+|\s+\+\s+)/);

  const renderSpecies = (raw: string, keyPrefix: number) => {
    const trimmed = raw.trim();
    if (!trimmed) return null;

    // Extract optional leading stoichiometric coefficient
    const coefMatch = trimmed.match(/^(\d+)(.*)$/);
    const coef = coefMatch ? coefMatch[1] : '';
    let rest = coefMatch ? coefMatch[2] : trimmed;

    // Extract optional trailing phase state like (s), (l), (g), (aq)
    const stateMatch = rest.match(/\((s|l|g|aq)\)$/);
    const state = stateMatch ? stateMatch[0] : '';
    if (stateMatch) {
      rest = rest.slice(0, -stateMatch[0].length);
    }

    // Parse remaining tokens: letters, digits (subscripts), + / - (charge superscripts)
    const nodes: React.ReactNode[] = [];
    const regex = /([A-Z][a-z]?|\d+|[+-])/g;
    let m: RegExpExecArray | null;
    let idx = 0;
    while ((m = regex.exec(rest)) !== null) {
      const tok = m[0];
      if (/^\d+$/.test(tok)) {
        nodes.push(<sub key={`${keyPrefix}-s-${idx++}`}>{tok}</sub>);
      } else if (tok === '+' || tok === '-') {
        nodes.push(<sup key={`${keyPrefix}-c-${idx++}`}>{tok === '-' ? '−' : '+'}</sup>);
      } else {
        nodes.push(<span key={`${keyPrefix}-e-${idx++}`}>{tok}</span>);
      }
    }

    return (
      <span key={`sp-${keyPrefix}`} className="inline-flex items-baseline whitespace-nowrap">
        {coef && <span className="font-semibold text-[#0F52BA] mr-[1px]">{coef}</span>}
        <span>{nodes}</span>
        {state && (
          <span
            className={`text-[0.82em] ml-[1px] ${
              highlightStates ? 'font-semibold text-[#0E7490]' : 'text-[#64748B]'
            }`}
          >
            {state}
          </span>
        )}
      </span>
    );
  };

  return (
    <span className={`chem-eq inline-flex flex-wrap items-baseline gap-x-1.5 gap-y-1 ${className}`}>
      {parts.map((seg, i) => {
        if (seg.trim() === '→') {
          return (
            <span key={`op-${i}`} className="text-[#64748B] px-1 select-none" aria-label="yields">
              →
            </span>
          );
        }
        if (seg.trim() === '+') {
          return (
            <span key={`op-${i}`} className="text-[#64748B] px-0.5 select-none">
              +
            </span>
          );
        }
        return renderSpecies(seg, i);
      })}
    </span>
  );
}
