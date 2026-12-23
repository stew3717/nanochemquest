import { ELEMENTS, type ElementSymbol } from '../data/chemistryData';

interface AtomKeyProps {
  elements: ElementSymbol[];
}

export function AtomKey({ elements }: AtomKeyProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-[#E5E9EF] text-xs text-[#4B5563]">
      <span className="text-[#64748B] font-medium">Atom key</span>
      {elements.map((el) => {
        const st = ELEMENTS[el];
        return (
          <span key={el} className="inline-flex items-center gap-1.5">
            <span
              className="inline-block w-3 h-3 rounded-full border shrink-0"
              style={{ backgroundColor: st.color, borderColor: st.stroke }}
              aria-hidden="true"
            />
            <span className="font-mono font-medium text-[#111827]">{st.symbol}</span>
            <span className="text-[#64748B]">{st.name}</span>
          </span>
        );
      })}
    </div>
  );
}
