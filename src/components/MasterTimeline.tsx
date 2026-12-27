import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { MASTER_TIMELINE } from '../data/curriculum';

type EraFilter = 'all' | 'ancient' | 'nordic-norman' | 'tudor' | 'union';

const ERA_FILTERS: { id: EraFilter; label: string }[] = [
  { id: 'all', label: 'All Eras' },
  { id: 'ancient', label: 'Celts & Rome' },
  { id: 'nordic-norman', label: 'Saxons & 1066' },
  { id: 'tudor', label: 'Tudors' },
  { id: 'union', label: 'Union of UK' },
];

interface MasterTimelineProps {
  onOpenLesson: (lessonId: number) => void;
}

export function MasterTimeline({ onOpenLesson }: MasterTimelineProps) {
  const [era, setEra] = useState<EraFilter>('all');
  const events = MASTER_TIMELINE.filter((ev) => era === 'all' || ev.era === era);

  return (
    <section className="max-w-4xl mx-auto space-y-6">
      <div className="border-b-2 border-[#1C1917] pb-4">
        <p className="font-mono-meta text-[10px] font-bold uppercase tracking-[0.15em] text-[#8E1616] mb-1">
          Chronological Index · 700 BC – AD 1922
        </p>
        <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1C1917] tracking-[-0.02em]">
          Master Timeline
        </h2>
        <p className="text-sm italic text-[#5A524B] mt-1">
          Every major date from all seven lectures in one chronological archive.
        </p>
      </div>

      <div className="flex flex-wrap border-[1.5px] border-[#1C1917] bg-[#FAF7F2]">
        {ERA_FILTERS.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setEra(f.id)}
            aria-pressed={era === f.id}
            className={`min-h-[40px] px-3.5 py-1.5 font-mono-meta text-[10px] uppercase tracking-[0.06em] border-r last:border-r-0 border-[#1C1917] transition-colors whitespace-nowrap cursor-pointer ${
              era === f.id
                ? 'bg-[#1C1917] text-[#FAF7F2] font-bold'
                : 'text-[#1C1917] hover:bg-[#E8DFD5]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      <ol className="border-[1.5px] border-[#1C1917] bg-[#FAF7F2] divide-y divide-dashed divide-[#1C1917]/30 plate-shadow">
        {events.map((ev) => (
          <li
            key={ev.id}
            className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-start gap-3 sm:gap-6"
          >
            <div className="sm:w-28 shrink-0">
              <span className="font-mono-meta text-sm font-bold text-[#8E1616] tabular-nums">
                {ev.year}
              </span>
              <span className="block font-mono-meta text-[10px] uppercase text-[#5A524B] mt-0.5">
                Lec. {String(ev.lessonId).padStart(2, '0')}
              </span>
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <h3 className="font-display text-lg font-bold text-[#1C1917] leading-snug">
                {ev.title}
              </h3>
              <p className="text-sm text-[#26211E]">{ev.summaryEn}</p>
              <p dir="rtl" className="font-arabic text-[13px] text-[#2F3E46] text-right pt-0.5">
                {ev.titleAr} — {ev.summaryAr}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenLesson(ev.lessonId)}
              aria-label={`Open Lecture ${ev.lessonId}`}
              className="min-h-[38px] px-3 py-1.5 border border-[#1C1917] bg-transparent font-mono-meta text-[10px] uppercase font-bold text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF7F2] flex items-center justify-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Open</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
