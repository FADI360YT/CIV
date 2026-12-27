import { useState } from 'react';

type RegionMode = 'british-isles' | 'uk' | 'great-britain' | 'ireland' | 'england';

const REGION_INFO: Record<
  RegionMode,
  {
    label: string;
    labelAr: string;
    summary: string;
    summaryAr: string;
    includes: string;
    notIncludes: string;
    highlight: {
      england: boolean;
      wales: boolean;
      scotland: boolean;
      ni: boolean;
      roi: boolean;
    };
  }
> = {
  'british-isles': {
    label: 'British Isles',
    labelAr: 'الجزر البريطانية',
    summary: 'Purely geographical term: over 5,000 islands off NW Europe.',
    summaryAr: 'مصطلح جغرافي بحت يشمل أكثر من 5000 جزيرة شمال غرب أوروبا.',
    includes: 'England, Scotland, Wales, Northern Ireland, Republic of Ireland + 5,000 small islands',
    notIncludes: 'Not a single country or nationality — Irish citizens are not British.',
    highlight: { england: true, wales: true, scotland: true, ni: true, roi: true },
  },
  uk: {
    label: 'The UK',
    labelAr: 'المملكة المتحدة',
    summary: 'Political sovereign state: Great Britain + Northern Ireland.',
    summaryAr: 'دولة سياسية ذات سيادة تضم بريطانيا العظمى + أيرلندا الشمالية.',
    includes: 'England, Wales, Scotland, Northern Ireland',
    notIncludes: 'Republic of Ireland (independent 1922)',
    highlight: { england: true, wales: true, scotland: true, ni: true, roi: false },
  },
  'great-britain': {
    label: 'Great Britain',
    labelAr: 'بريطانيا العظمى',
    summary: 'The largest island (England, Scotland, Wales + small islands).',
    summaryAr: 'أكبر جزيرة وتضم إنجلترا واسكتلندا وويلز فقط.',
    includes: 'England, Scotland, Wales (plus Isle of Wight)',
    notIncludes: 'Northern Ireland and Republic of Ireland',
    highlight: { england: true, wales: true, scotland: true, ni: false, roi: false },
  },
  ireland: {
    label: 'Ireland (Island)',
    labelAr: 'جزيرة أيرلندا',
    summary: 'The second largest island, west of Great Britain.',
    summaryAr: 'ثاني أكبر جزيرة، تقع غرب بريطانيا العظمى.',
    includes: 'Northern Ireland (UK) + Republic of Ireland (Dublin)',
    notIncludes: 'England, Scotland, Wales',
    highlight: { england: false, wales: false, scotland: false, ni: true, roi: true },
  },
  england: {
    label: 'England',
    labelAr: 'إنجلترا',
    summary: 'Largest part of the UK by land and population — NOT a sovereign state.',
    summaryAr: 'أكبر أجزاء المملكة المتحدة مساحة وسكاناً، وليست دولة مستقلة السيادة.',
    includes: 'Capital: London (also capital of the UK)',
    notIncludes: 'Scotland, Wales, Northern Ireland, Republic of Ireland',
    highlight: { england: true, wales: false, scotland: false, ni: false, roi: false },
  },
};

export const UNION_STEPS = [
  { year: 'c. 925', short: 'c.925', title: 'Kingdom of England', text: 'Anglo-Saxon tribes unite across modern England.', ar: 'اتحاد قبائل الأنجلو-سكسون لتأسيس مملكة إنجلترا.' },
  { year: '1536', short: '1536', title: 'England & Wales', text: 'Henry VIII unites England and Wales under the same laws.', ar: 'وحّد هنري الثامن إنجلترا وويلز تحت نفس القوانين.' },
  { year: '1707', short: '1707', title: 'Great Britain', text: 'Scotland joins England and Wales.', ar: 'انضمت اسكتلندا إلى إنجلترا وويلز.' },
  { year: '1801', short: '1801', title: 'UK & Ireland', text: 'Ireland joins the union.', ar: 'انضمت أيرلندا كلها إلى الاتحاد.' },
  { year: '1922', short: '1922', title: 'UK & Northern Ireland', text: 'Republic of Ireland leaves (Dublin); northern counties stay.', ar: 'استقلت جمهورية أيرلندا وبقيت أيرلندا الشمالية فقط.' },
];

export function BritishIslesMapPlate() {
  const [mode, setMode] = useState<RegionMode>('uk');
  const info = REGION_INFO[mode];

  const fillColor = (active: boolean, tone: 'slate' | 'crimson' | 'teal') => {
    if (!active) return '#D3C9BC';
    if (tone === 'crimson') return '#8E1616';
    if (tone === 'teal') return '#3E6259';
    return '#2F3E46';
  };

  return (
    <section
      className="border-[1.5px] border-[#1C1917] bg-[#FAF7F2] p-3.5 plate-shadow"
      aria-label="Interactive British Isles map"
    >
      <div className="font-mono-meta text-[9.5px] uppercase tracking-[0.1em] border-b border-[#1C1917] pb-1.5 mb-2.5 flex items-center justify-between gap-2">
        <span>Interactive Map: Highlight</span>
        <span dir="rtl" className="font-arabic text-[10px] tracking-normal normal-case text-[#5A524B]">
          اضغط على أي مصطلح لمشاهدة حدوده
        </span>
      </div>

      <div className="flex flex-wrap gap-1 mb-2.5">
        {(Object.keys(REGION_INFO) as RegionMode[]).map((key) => {
          const active = mode === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setMode(key)}
              aria-pressed={active}
              className={`min-h-[32px] md:min-h-[26px] px-2 py-0.5 font-mono-meta text-[9.5px] border border-[#1C1917] transition-colors cursor-pointer ${
                active
                  ? 'bg-[#1C1917] text-[#FAF7F2] font-bold'
                  : 'bg-transparent text-[#1C1917] hover:bg-[#E8DFD5]'
              }`}
            >
              {REGION_INFO[key].label}
            </button>
          );
        })}
      </div>

      <div className="border border-[#1C1917] bg-[#E8E2D8] flex justify-center p-2 relative">
        <svg
          viewBox="0 0 280 290"
          className="w-full max-w-[205px] h-auto"
          role="img"
          aria-label={`Map highlighting ${info.label}`}
        >
          <text x="14" y="95" fontSize="9" fill="#6A6560" fontFamily="Space Mono, monospace">
            Atlantic
          </text>
          <text x="198" y="130" fontSize="9" fill="#6A6560" fontFamily="Space Mono, monospace">
            North Sea
          </text>

          <circle cx="118" cy="40" r="3" fill={info.highlight.scotland ? '#1C1917' : '#ACA296'} />
          <circle cx="127" cy="30" r="2.5" fill={info.highlight.scotland ? '#1C1917' : '#ACA296'} />
          <circle cx="176" cy="24" r="3" fill={info.highlight.scotland ? '#1C1917' : '#ACA296'} />
          <ellipse cx="182" cy="272" rx="7" ry="3.5" fill={info.highlight.england ? '#1C1917' : '#ACA296'} />

          {/* Scotland */}
          <path
            d="M126 52 L162 48 L178 72 L168 95 L178 112 L152 128 L132 124 L118 106 L122 78 Z"
            fill={fillColor(info.highlight.scotland, 'slate')}
            stroke="#1C1917"
            strokeWidth="1.8"
            className="transition-colors duration-200"
          />
          <text x="140" y="94" fontSize="9.5" fontWeight="700" fill={info.highlight.scotland ? '#FFFFFF' : '#1C1917'}>
            Scotland
          </text>
          <circle cx="160" cy="112" r="2.5" fill="#F4C95D" />
          <text x="166" y="114" fontSize="7.5" fill={info.highlight.scotland ? '#FFFFFF' : '#1C1917'}>
            Edinburgh
          </text>

          {/* England */}
          <path
            d="M132 124 L152 128 L178 112 L198 148 L212 185 L228 205 L218 242 L176 254 L132 262 L112 252 L134 232 L144 202 L140 165 Z"
            fill={fillColor(info.highlight.england, 'slate')}
            stroke="#1C1917"
            strokeWidth="1.8"
            className="transition-colors duration-200"
          />
          <text x="163" y="192" fontSize="10" fontWeight="800" fill={info.highlight.england ? '#FFFFFF' : '#1C1917'}>
            England
          </text>
          <circle cx="195" cy="232" r="3" fill="#F4C95D" />
          <text x="155" y="242" fontSize="8" fontWeight="700" fill={info.highlight.england ? '#FFFFFF' : '#1C1917'}>
            London
          </text>

          {/* Wales */}
          <path
            d="M140 165 L144 202 L134 232 L106 232 L100 202 L112 174 Z"
            fill={fillColor(info.highlight.wales, 'slate')}
            stroke="#1C1917"
            strokeWidth="1.8"
            className="transition-colors duration-200"
          />
          <text x="108" y="203" fontSize="8.5" fontWeight="700" fill={info.highlight.wales ? '#FFFFFF' : '#1C1917'}>
            Wales
          </text>
          <circle cx="122" cy="224" r="2.2" fill="#F4C95D" />

          {/* Northern Ireland */}
          <path
            d="M74 128 L96 122 L104 142 L92 158 L70 152 Z"
            fill={fillColor(info.highlight.ni, 'crimson')}
            stroke="#1C1917"
            strokeWidth="1.8"
            className="transition-colors duration-200"
          />
          <text x="72" y="143" fontSize="7" fontWeight="700" fill={info.highlight.ni ? '#FFFFFF' : '#1C1917'}>
            N. Ireland
          </text>

          {/* Republic of Ireland */}
          <path
            d="M70 152 L92 158 L98 182 L82 212 L42 222 L28 196 L38 158 L54 134 Z"
            fill={fillColor(info.highlight.roi, 'teal')}
            stroke="#1C1917"
            strokeWidth="1.5"
            className="transition-colors duration-200"
          />
          <text x="41" y="182" fontSize="8" fontWeight="700" fill={info.highlight.roi ? '#FFFFFF' : '#1C1917'}>
            Rep. of
          </text>
          <text x="43" y="193" fontSize="8" fontWeight="700" fill={info.highlight.roi ? '#FFFFFF' : '#1C1917'}>
            Ireland
          </text>
        </svg>
        <span className="font-mono-meta text-[7.5px] opacity-55 absolute bottom-1 right-1.5 tracking-[0.06em]">
          MAP ENGRAVING: PLATE 01
        </span>
      </div>

      <div className="mt-2.5 pt-2 border-t border-[#1C1917] text-[13px] leading-snug space-y-1">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-display text-base font-bold text-[#1C1917]">{info.label}</h4>
          <span dir="rtl" className="font-arabic text-[13px] font-bold text-[#8E1616]">
            {info.labelAr}
          </span>
        </div>
        <p className="text-[#26211E]">{info.summary}</p>
        <p dir="rtl" className="font-arabic text-xs text-[#8E1616] text-right">
          {info.summaryAr}
        </p>
        <div className="mt-1.5 pt-1.5 border-t border-dashed border-[#1C1917]/25 text-[11px] space-y-0.5 text-[#26211E]">
          <p>
            <strong>Includes:</strong> {info.includes}
          </p>
          <p>
            <strong>Excludes:</strong> {info.notIncludes}
          </p>
        </div>
      </div>
    </section>
  );
}

export function BritishIslesUnionSlider() {
  const [stepIndex, setStepIndex] = useState<number>(4);
  const activeStep = UNION_STEPS[stepIndex];

  return (
    <div className="border-[1.5px] border-[#1C1917] bg-[#FAF7F2] p-3.5 plate-shadow">
      <label
        htmlFor="uk-union-slider"
        className="flex items-center justify-between font-mono-meta text-[10px] font-bold uppercase tracking-[0.06em] mb-2"
      >
        <span>How the UK Grew: {activeStep.year}</span>
        <span className="tabular-nums">
          Step {stepIndex + 1} / {UNION_STEPS.length}
        </span>
      </label>
      <input
        id="uk-union-slider"
        type="range"
        min={0}
        max={UNION_STEPS.length - 1}
        step={1}
        value={stepIndex}
        onChange={(e) => setStepIndex(Number(e.target.value))}
        className="w-full gazette-range h-6"
      />
      <div className="flex justify-between font-mono-meta text-[9.5px] mt-1 tabular-nums">
        {UNION_STEPS.map((s, idx) => (
          <button
            key={s.year}
            type="button"
            onClick={() => setStepIndex(idx)}
            className={`px-0.5 cursor-pointer ${
              idx === stepIndex ? 'font-bold text-[#8E1616]' : 'text-[#5A524B] hover:text-[#1C1917]'
            }`}
          >
            {s.short}
          </button>
        ))}
      </div>
      <div className="mt-2.5 p-2.5 border border-[#1C1917] bg-[#F5EFEB]">
        <p className="text-xs font-bold text-[#1C1917]">{activeStep.title}</p>
        <p className="text-[11px] text-[#26211E] mt-0.5 leading-snug">{activeStep.text}</p>
        <p dir="rtl" className="font-arabic text-[11px] text-[#8E1616] text-right mt-1">
          {activeStep.ar}
        </p>
      </div>
    </div>
  );
}

export function BritishIslesExplorer() {
  return (
    <div className="space-y-4">
      <BritishIslesMapPlate />
      <BritishIslesUnionSlider />
    </div>
  );
}
