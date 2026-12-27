import { useState } from 'react';

const WIVES = [
  { order: 1, name: 'Catherine of Aragon', married: '1509', fate: 'Annulled 1533', fateAr: 'أُلغي الزواج 1533', story: 'Widow of Arthur; ~20 years without a surviving son sparked the break with Rome.', storyAr: 'أرملة آرثر؛ دام الزواج ~20 عاماً دون وريث ذكر.' },
  { order: 2, name: 'Anne Boleyn', married: '1533', fate: 'Executed 1536', fateAr: 'أُعدمت 1536', story: 'Mother of Elizabeth I; executed on false adultery charges.', storyAr: 'والدة إليزابيث الأولى؛ أُعدمت بتهمة خيانة ملفقة.' },
  { order: 3, name: 'Jane Seymour', married: '1536', fate: 'Died 1537', fateAr: 'توفيت 1537', story: 'Gave Henry his son (Edward VI); died < 2 weeks later.', storyAr: 'أنجبت الوريث الذكر إدوارد السادس وماتت بعد أقل من أسبوعين.' },
  { order: 4, name: 'Anne of Cleves', married: '1540', fate: 'Annulled 1540', fateAr: 'أُلغي 1540', story: 'Marriage annulled within just a few months.', storyAr: 'أُلغي الزواج بعد أشهر قليلة فقط.' },
  { order: 5, name: 'Catherine Howard', married: '1540', fate: 'Executed 1542', fateAr: 'أُعدمت 1542', story: 'Executed for adultery in 1542.', storyAr: 'أُعدمت بتهمة الخيانة الزوجية عام 1542.' },
  { order: 6, name: 'Catherine Parr', married: '1543', fate: 'Survived Henry', fateAr: 'عاشت بعد وفاته', story: 'Sixth and final wife; survived Henry VIII.', storyAr: 'الزوجة السادسة والأخيرة وعاشت بعد وفاته.' },
];

const WAIST_TIMELINE = [
  { label: 'Age 23', cm: 89, pct: 60 },
  { label: 'Age 45', cm: 114, pct: 78 },
  { label: '1541', cm: 137, pct: 100 },
];

export function HenryVIIIExplorer() {
  const [selectedOrder, setSelectedOrder] = useState(1);
  const wife = WIVES.find((w) => w.order === selectedOrder) ?? WIVES[0];

  return (
    <section
      className="border-[1.5px] border-[#1C1917] bg-[#FAF7F2] p-3.5 space-y-4 plate-shadow"
      aria-label="Interactive explorer of Henry VIII's six wives"
    >
      <div>
        <div className="font-mono-meta text-[9.5px] uppercase tracking-[0.1em] border-b border-[#1C1917] pb-1.5 mb-2.5 flex justify-between">
          <span>Six Wives Ledger</span>
          <span>1509–1547</span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 mb-2.5">
          {WIVES.map((w) => {
            const active = w.order === selectedOrder;
            return (
              <button
                key={w.order}
                type="button"
                onClick={() => setSelectedOrder(w.order)}
                aria-pressed={active}
                className={`p-2 text-left border border-[#1C1917] transition-colors cursor-pointer ${
                  active ? 'bg-[#1C1917] text-[#FAF7F2]' : 'bg-[#F5EFEB] text-[#1C1917] hover:bg-[#E8DFD5]'
                }`}
              >
                <p className={`font-mono-meta text-[9px] tabular-nums ${active ? 'text-[#D3C9BC]' : 'text-[#8E1616]'}`}>
                  0{w.order} · m. {w.married}
                </p>
                <p className="text-xs font-bold leading-tight mt-0.5">{w.name}</p>
              </button>
            );
          })}
        </div>

        <div className="border border-[#1C1917] bg-[#F3ECE6] p-3 text-xs space-y-1">
          <div className="flex items-baseline justify-between gap-2">
            <h4 className="font-display text-base font-bold">{wife.name}</h4>
            <span className="font-mono-meta text-[9.5px] font-bold text-[#8E1616] uppercase">{wife.fate}</span>
          </div>
          <p className="text-[#26211E] leading-snug">{wife.story}</p>
          <p dir="rtl" className="font-arabic text-[11px] text-[#8E1616] text-right pt-1 border-t border-dashed border-[#1C1917]/25">
            {wife.fateAr} — {wife.storyAr}
          </p>
        </div>
      </div>

      <div className="pt-2 border-t border-dashed border-[#1C1917]/30 space-y-2">
        <p className="font-mono-meta text-[9.5px] uppercase tracking-[0.1em] font-bold">
          Physical Decline: Waist (cm)
        </p>
        {WAIST_TIMELINE.map((row) => (
          <div key={row.label} className="grid grid-cols-12 items-center gap-1.5">
            <span className="col-span-3 font-mono-meta text-[9.5px] font-bold tabular-nums">{row.label}</span>
            <div className="col-span-7 h-4 border border-[#1C1917] bg-[#E8E2D8]">
              <div className="h-full bg-[#8E1616]" style={{ width: `${row.pct}%` }} />
            </div>
            <span className="col-span-2 text-right font-mono-meta text-[9.5px] font-bold tabular-nums">
              {row.cm}cm
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
