import { useState } from 'react';

type RoseState = 'lancaster' | 'york' | 'tudor';

const ROSE_DATA: Record<RoseState, { title: string; subtitle: string; desc: string; ar: string }> = {
  lancaster: {
    title: 'House of Lancaster',
    subtitle: 'Red Rose',
    desc: 'Henry Tudor became the highest-ranked member of the House of Lancaster during the Wars of the Roses (1455–1487).',
    ar: 'أصبح هنري تيودور أبرز قادة بيت لانكستر (الوردة الحمراء) خلال حرب الوردتين (1455–1487).',
  },
  york: {
    title: 'House of York',
    subtitle: 'White Rose',
    desc: 'Richard III (Yorkist) seized the throne in 1483. Henry defeated him at Bosworth Field in 1485, then married Elizabeth of York in 1486.',
    ar: 'استولى ريتشارد الثالث (يورك) على العرش عام 1483، فهزمه هنري في بوسورث (1485) وتزوج إليزابيث يورك (1486).',
  },
  tudor: {
    title: 'The Tudor Rose',
    subtitle: 'Red + White United',
    desc: 'Combining both roses symbolized peace and unity between York and Lancaster, founding the House of Tudor.',
    ar: 'الجمع بين الوردتين الحمراء والبيضاء رمز للسلام والوحدة وتأسيس أسرة تيودور الملكية.',
  },
};

export function TudorUnionExplorer() {
  const [state, setState] = useState<RoseState>('tudor');
  const info = ROSE_DATA[state];

  const outerColor = state === 'york' ? '#FAF7F2' : '#8E1616';
  const outerStroke = '#1C1917';
  const showInnerWhite = state === 'tudor' || state === 'york';

  return (
    <section
      className="border-[1.5px] border-[#1C1917] bg-[#FAF7F2] p-3.5 plate-shadow space-y-3"
      aria-label="Interactive Tudor Rose union diagram"
    >
      <div className="font-mono-meta text-[9.5px] uppercase tracking-[0.1em] border-b border-[#1C1917] pb-1.5 flex justify-between">
        <span>Tudor Rose Crest</span>
        <span>1455–1487</span>
      </div>

      <div className="grid grid-cols-3 border-[1.5px] border-[#1C1917] bg-[#F5EFEB]">
        <button
          type="button"
          onClick={() => setState('lancaster')}
          aria-pressed={state === 'lancaster'}
          className={`min-h-[34px] px-1 font-mono-meta text-[9.5px] uppercase border-r border-[#1C1917] cursor-pointer ${
            state === 'lancaster' ? 'bg-[#8E1616] text-[#FAF7F2] font-bold' : 'text-[#1C1917] hover:bg-[#E8DFD5]'
          }`}
        >
          Lancaster
        </button>
        <button
          type="button"
          onClick={() => setState('york')}
          aria-pressed={state === 'york'}
          className={`min-h-[34px] px-1 font-mono-meta text-[9.5px] uppercase border-r border-[#1C1917] cursor-pointer ${
            state === 'york' ? 'bg-[#2F3E46] text-[#FAF7F2] font-bold' : 'text-[#1C1917] hover:bg-[#E8DFD5]'
          }`}
        >
          York
        </button>
        <button
          type="button"
          onClick={() => setState('tudor')}
          aria-pressed={state === 'tudor'}
          className={`min-h-[34px] px-1 font-mono-meta text-[9.5px] uppercase cursor-pointer ${
            state === 'tudor' ? 'bg-[#1C1917] text-[#FAF7F2] font-bold' : 'text-[#1C1917] hover:bg-[#E8DFD5]'
          }`}
        >
          Union
        </button>
      </div>

      <div className="border border-[#1C1917] bg-[#E8E2D8] py-3 flex justify-center">
        <svg viewBox="0 0 160 160" className="w-28 h-28" role="img" aria-label={info.title}>
          {[0, 72, 144, 216, 288].map((angle) => (
            <ellipse
              key={`outer-${angle}`}
              cx="80"
              cy="42"
              rx="28"
              ry="30"
              fill={outerColor}
              stroke={outerStroke}
              strokeWidth="2"
              transform={`rotate(${angle} 80 80)`}
            />
          ))}
          {showInnerWhite &&
            [36, 108, 180, 252, 324].map((angle) => (
              <ellipse
                key={`inner-${angle}`}
                cx="80"
                cy="54"
                rx="18"
                ry="19"
                fill="#FAF7F2"
                stroke="#1C1917"
                strokeWidth="1.8"
                transform={`rotate(${angle} 80 80)`}
              />
            ))}
          <circle cx="80" cy="80" r="14" fill="#D4A441" stroke="#1C1917" strokeWidth="2" />
        </svg>
      </div>

      <div className="border border-[#1C1917] bg-[#F3ECE6] p-3 text-xs space-y-1">
        <div className="flex justify-between items-baseline">
          <h4 className="font-display text-base font-bold">{info.title}</h4>
          <span className="font-mono-meta text-[9.5px] uppercase text-[#8E1616] font-bold">{info.subtitle}</span>
        </div>
        <p className="text-[#26211E] leading-snug">{info.desc}</p>
        <p dir="rtl" className="font-arabic text-[11px] text-[#8E1616] text-right pt-1 border-t border-dashed border-[#1C1917]/25">
          {info.ar}
        </p>
      </div>
    </section>
  );
}
