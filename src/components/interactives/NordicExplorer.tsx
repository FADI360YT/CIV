import { useState } from 'react';

const SOCIAL_LAYERS = [
  {
    id: 'king',
    title: 'King',
    pronounce: 'Top of society',
    desc: 'Ruled the kingdom (like Alfred the Great of Wessex, first to rule most of England).',
    ar: 'الملك على قمة الهرم (مثل ألفريد العظيم من ويسكس).',
    widthClass: 'w-2/5',
    styleClass: 'bg-[#1C1917] text-[#FAF7F2]',
  },
  {
    id: 'thegn',
    title: 'Thegns',
    pronounce: 'pronounced "thane"',
    desc: 'Freemen & land-holding noblemen with wealth and social power.',
    ar: 'طبقة الأحرار النبلاء المالكين للأراضي.',
    widthClass: 'w-3/5',
    styleClass: 'bg-[#2F3E46] text-[#FAF7F2]',
  },
  {
    id: 'ceorl',
    title: 'Ceorls',
    pronounce: 'pronounced "churl"',
    desc: 'Freemen who worked a thegn’s land or held a small piece of their own land.',
    ar: 'أحرار يعملون في أرض النبلاء أو يملكون أرضاً صغيرة.',
    widthClass: 'w-4/5',
    styleClass: 'bg-[#D3C9BC] text-[#1C1917]',
  },
  {
    id: 'thrael',
    title: 'Thraels',
    pronounce: 'pronounced "thrall"',
    desc: 'Slaves at the very bottom of Anglo-Saxon society.',
    ar: 'العبيد في أسفل السلم الاجتماعي.',
    widthClass: 'w-full',
    styleClass: 'bg-[#F3ECE6] text-[#26211E]',
  },
];

const WEEKDAY_GODS = [
  { day: 'Tuesday', god: 'Tiw', role: 'God of war', ar: 'الثلاثاء — مشتق من Tiw إله الحرب' },
  { day: 'Wednesday', god: 'Woden', role: 'Most important god', ar: 'الأربعاء — مشتق من Woden أهم الآلهة' },
  { day: 'Thursday', god: 'Thor', role: 'God of thunder', ar: 'الخميس — مشتق من Thor إله الرعد' },
];

export function NordicExplorer() {
  const [selectedLayer, setSelectedLayer] = useState('thegn');
  const [selectedDay, setSelectedDay] = useState('Wednesday');

  const layer = SOCIAL_LAYERS.find((l) => l.id === selectedLayer) ?? SOCIAL_LAYERS[1];
  const dayInfo = WEEKDAY_GODS.find((d) => d.day === selectedDay) ?? WEEKDAY_GODS[1];

  return (
    <section
      className="border-[1.5px] border-[#1C1917] bg-[#FAF7F2] p-3.5 space-y-4 plate-shadow"
      aria-label="Interactive Anglo-Saxon society and gods explorer"
    >
      <div>
        <div className="font-mono-meta text-[9.5px] uppercase tracking-[0.1em] border-b border-[#1C1917] pb-1.5 mb-2.5 flex justify-between">
          <span>Social Pyramid</span>
          <span>Plate 03</span>
        </div>
        <div className="flex flex-col items-center gap-1.5">
          {SOCIAL_LAYERS.map((item) => {
            const active = item.id === selectedLayer;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedLayer(item.id)}
                aria-pressed={active}
                className={`${item.widthClass} min-h-[34px] px-2 py-1 border border-[#1C1917] font-mono-meta text-[10px] uppercase tracking-[0.06em] font-bold transition-colors cursor-pointer ${
                  item.styleClass
                } ${active ? 'ring-2 ring-[#8E1616] ring-offset-1 ring-offset-[#FAF7F2]' : ''}`}
              >
                {item.title}
              </button>
            );
          })}
        </div>
        <div className="mt-2.5 p-2.5 border border-[#1C1917] bg-[#F3ECE6] text-xs space-y-0.5">
          <p className="font-bold text-[#1C1917]">
            {layer.title} <span className="italic font-normal text-[#5A524B]">({layer.pronounce})</span>
          </p>
          <p className="text-[#26211E]">{layer.desc}</p>
          <p dir="rtl" className="font-arabic text-[11px] text-[#8E1616] text-right pt-0.5">
            {layer.ar}
          </p>
        </div>
      </div>

      <div className="pt-2 border-t border-dashed border-[#1C1917]/30">
        <p className="font-mono-meta text-[9.5px] uppercase tracking-[0.1em] font-bold mb-2">
          Gods Behind Weekdays
        </p>
        <div className="grid grid-cols-3 border-[1.5px] border-[#1C1917] bg-[#FAF7F2]">
          {WEEKDAY_GODS.map((d) => {
            const active = d.day === selectedDay;
            return (
              <button
                key={d.day}
                type="button"
                onClick={() => setSelectedDay(d.day)}
                aria-pressed={active}
                className={`min-h-[34px] px-1 py-1 font-mono-meta text-[9.5px] uppercase border-r last:border-r-0 border-[#1C1917] cursor-pointer ${
                  active ? 'bg-[#1C1917] text-[#FAF7F2] font-bold' : 'bg-transparent text-[#1C1917] hover:bg-[#E8DFD5]'
                }`}
              >
                {d.day.slice(0, 3)}
              </button>
            );
          })}
        </div>
        <div className="mt-2 p-2.5 border border-[#1C1917] bg-[#F5EFEB] text-xs">
          <p className="font-bold text-[#1C1917]">
            {dayInfo.day} ← <span className="text-[#8E1616]">{dayInfo.god}</span> ({dayInfo.role})
          </p>
          <p dir="rtl" className="font-arabic text-[11px] text-[#2F3E46] text-right mt-0.5">
            {dayInfo.ar}
          </p>
        </div>
      </div>

      <div className="pt-2 border-t border-dashed border-[#1C1917]/30 grid grid-cols-2 gap-2 text-xs">
        <div className="border border-[#1C1917] p-2 bg-[#F5EFEB]">
          <p className="font-bold">
            Swin<span className="text-[#8E1616] underline">don</span>
          </p>
          <p dir="rtl" className="font-arabic text-[10px] text-right text-[#5A524B]">
            نهاية سكسونية -don
          </p>
        </div>
        <div className="border border-[#1C1917] p-2 bg-[#F5EFEB]">
          <p className="font-bold">
            Birming<span className="text-[#8E1616] underline">ham</span>
          </p>
          <p dir="rtl" className="font-arabic text-[10px] text-right text-[#5A524B]">
            نهاية سكسونية -ham
          </p>
        </div>
      </div>
    </section>
  );
}
