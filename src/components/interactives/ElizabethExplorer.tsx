import { useState } from 'react';

const SUCCESSION = [
  { name: 'Henry VIII', years: '1509–1547', note: 'Father · Broke with Rome', ar: 'الأب — انفصل عن روما' },
  { name: 'Edward VI', years: '1547–1553', note: 'Protestant half-brother', ar: 'الأخ البروتستانتي' },
  { name: 'Mary I', years: '1553–1558', note: 'Catholic half-sister', ar: 'الأخت الكاثوليكية' },
  { name: 'Elizabeth I', years: '1558–1603', note: 'Ruled 44+ years!', ar: 'حكمت أكثر من 44 عاماً!' },
];

const ARMADA_STEPS = [
  { step: '01 Launch', en: 'Philip II sent ~130 ships to avenge Mary Queen of Scots.', ar: 'أرسل فيليب الثاني نحو 130 سفينة رداً على إعدام ماري.' },
  { step: '02 Spotted', en: 'Seen July 1588 in the Channel; warning beacons lit.', ar: 'رُصد الأسطول في القناة الإنجليزية وأُشعلت نيران الإنذار.' },
  { step: '03 Tilbury', en: 'Elizabeth rallied troops; Howard & Drake led the navy.', ar: 'خطاب تيلبوري الشهير وقاد هوارد ودريك البحرية.' },
  { step: '04 Defeat', en: 'English navy + bad weather scattered the Armada.', ar: 'الأسطول الإنجليزي والعواصف شتتت الأرمادا.' },
];

export function ElizabethExplorer() {
  const [selectedRuler, setSelectedRuler] = useState(3);
  const [armadaStep, setArmadaStep] = useState(0);

  return (
    <section
      className="border-[1.5px] border-[#1C1917] bg-[#FAF7F2] p-3.5 space-y-4 plate-shadow"
      aria-label="Tudor succession flow and Spanish Armada guide"
    >
      <div>
        <div className="font-mono-meta text-[9.5px] uppercase tracking-[0.1em] border-b border-[#1C1917] pb-1.5 mb-2.5 flex justify-between">
          <span>Tudor Succession</span>
          <span>11 Years</span>
        </div>
        <div className="grid grid-cols-2 gap-1.5 mb-2.5">
          {SUCCESSION.map((r, idx) => {
            const active = idx === selectedRuler;
            return (
              <button
                key={r.name}
                type="button"
                onClick={() => setSelectedRuler(idx)}
                aria-pressed={active}
                className={`p-2 text-left border border-[#1C1917] cursor-pointer ${
                  active ? 'bg-[#1C1917] text-[#FAF7F2]' : 'bg-[#F5EFEB] text-[#1C1917] hover:bg-[#E8DFD5]'
                }`}
              >
                <span className="block text-xs font-bold">{r.name}</span>
                <span className={`font-mono-meta text-[9px] tabular-nums ${active ? 'text-[#D3C9BC]' : 'text-[#8E1616]'}`}>
                  {r.years}
                </span>
              </button>
            );
          })}
        </div>
        <div className="border border-[#1C1917] bg-[#F3ECE6] p-2.5 text-xs">
          <p className="font-bold text-[#1C1917]">{SUCCESSION[selectedRuler].note}</p>
          <p dir="rtl" className="font-arabic text-[11px] text-[#8E1616] text-right mt-0.5">
            {SUCCESSION[selectedRuler].ar}
          </p>
        </div>
      </div>

      <div className="pt-2 border-t border-dashed border-[#1C1917]/30 space-y-2">
        <p className="font-mono-meta text-[9.5px] uppercase tracking-[0.1em] font-bold">
          Spanish Armada Dispatch · July 1588
        </p>
        <div className="grid grid-cols-4 border-[1.5px] border-[#1C1917] bg-[#FAF7F2]">
          {ARMADA_STEPS.map((s, idx) => (
            <button
              key={s.step}
              type="button"
              onClick={() => setArmadaStep(idx)}
              aria-pressed={idx === armadaStep}
              className={`min-h-[32px] font-mono-meta text-[8.5px] uppercase border-r last:border-r-0 border-[#1C1917] cursor-pointer ${
                idx === armadaStep ? 'bg-[#8E1616] text-[#FAF7F2] font-bold' : 'text-[#1C1917] hover:bg-[#E8DFD5]'
              }`}
            >
              {s.step.split(' ')[0]}
            </button>
          ))}
        </div>
        <div className="border border-[#1C1917] bg-[#F5EFEB] p-2.5 text-xs space-y-1">
          <p className="font-bold text-[#1C1917]">{ARMADA_STEPS[armadaStep].step}</p>
          <p className="text-[#26211E] leading-snug">{ARMADA_STEPS[armadaStep].en}</p>
          <p dir="rtl" className="font-arabic text-[11px] text-[#2F3E46] text-right">
            {ARMADA_STEPS[armadaStep].ar}
          </p>
        </div>
      </div>
    </section>
  );
}
