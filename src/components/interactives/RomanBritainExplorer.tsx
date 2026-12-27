import { useState } from 'react';

interface RomanSite {
  id: string;
  name: string;
  romanName: string;
  year: string;
  x: number;
  y: number;
  descEn: string;
  descAr: string;
}

const ROMAN_SITES: RomanSite[] = [
  {
    id: 'wall',
    name: "Hadrian's Wall",
    romanName: '117 km Wall',
    year: 'AD 122',
    x: 132,
    y: 92,
    descEn: 'Built from River Tyne to Solway Firth. Showed Roman power — yet marked Rome’s failure to conquer all of Britain.',
    descAr: 'بُني بطول 117 كم من نهر تاين إلى سولواي فيرث. أظهر قوة روما، لكنه كشف أيضاً فشلها في غزو الجزيرة كلها.',
  },
  {
    id: 'colchester',
    name: 'Colchester',
    romanName: 'Camulodunum',
    year: 'AD 43 / 60',
    x: 205,
    y: 196,
    descEn: 'First capital of Roman Britannia. Burned by Queen Boudicca’s Iceni army in AD 60.',
    descAr: 'أول عاصمة لبريطانيا الرومانية. دمرتها الملكة بوديكا عام 60م.',
  },
  {
    id: 'stalbans',
    name: 'St Albans',
    romanName: 'Verulamium',
    year: 'AD 60',
    x: 170,
    y: 198,
    descEn: 'An important Roman town destroyed during Boudicca’s revolt.',
    descAr: 'مدينة رومانية مهمة دمرتها ثورة الملكة بوديكا عام 60م.',
  },
  {
    id: 'london',
    name: 'London',
    romanName: 'Londinium',
    year: 'AD 60',
    x: 184,
    y: 214,
    descEn: 'A flourishing Roman trade port burned by Boudicca, then rebuilt.',
    descAr: 'ميناء تجاري مزدهر أحرقته بوديكا ثم أعيد بناؤه.',
  },
  {
    id: 'richborough',
    name: 'Richborough',
    romanName: 'Landing Site',
    year: 'AD 43',
    x: 214,
    y: 226,
    descEn: 'Where Emperor Claudius landed with 50,000 Roman soldiers to conquer Britain.',
    descAr: 'الموقع الذي أنزل فيه الإمبراطور كلوديوس 50 ألف جندي لبدء الغزو الروماني.',
  },
];

export function RomanBritainExplorer() {
  const [selectedId, setSelectedId] = useState<string>('wall');
  const site = ROMAN_SITES.find((s) => s.id === selectedId) ?? ROMAN_SITES[0];

  return (
    <section
      className="border-[1.5px] border-[#1C1917] bg-[#FAF7F2] p-3.5 plate-shadow"
      aria-label="Interactive Roman Britain sites map"
    >
      <div className="font-mono-meta text-[9.5px] uppercase tracking-[0.1em] border-b border-[#1C1917] pb-1.5 mb-2.5 flex items-center justify-between gap-2">
        <span>Roman Sites Plate</span>
        <span dir="rtl" className="font-arabic text-[10px] tracking-normal normal-case text-[#5A524B]">
          اضغط على أي موقع
        </span>
      </div>

      <div className="flex flex-wrap gap-1 mb-2.5">
        {ROMAN_SITES.map((s) => {
          const active = s.id === selectedId;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedId(s.id)}
              className={`min-h-[30px] md:min-h-[24px] px-2 py-0.5 font-mono-meta text-[9.5px] border border-[#1C1917] cursor-pointer ${
                active ? 'bg-[#1C1917] text-[#FAF7F2] font-bold' : 'bg-transparent text-[#1C1917] hover:bg-[#E8DFD5]'
              }`}
            >
              {s.name}
            </button>
          );
        })}
      </div>

      <div className="border border-[#1C1917] bg-[#E8E2D8] flex justify-center p-2 relative">
        <svg viewBox="0 0 260 275" className="w-full max-w-[195px] h-auto" role="img" aria-label="Map of Roman Britain">
          <path
            d="M110 26 L146 28 L158 58 L142 84 L166 108 L188 152 L212 184 L224 218 L206 238 L148 248 L108 258 L84 246 L112 224 L116 196 L92 196 L96 156 L116 130 L108 90 Z"
            fill="#D3C9BC"
            stroke="#1C1917"
            strokeWidth="1.5"
          />
          <path
            d="M114 96 L154 96 L166 108 L188 152 L212 184 L224 218 L206 238 L148 248 L108 258 L84 246 L112 224 L116 196 L92 196 L96 156 L116 130 Z"
            fill="#2F3E46"
            opacity="0.22"
          />
          <line x1="108" y1="95" x2="156" y2="92" stroke="#8E1616" strokeWidth="4" strokeLinecap="square" />
          <text x="112" y="72" fontSize="8" fill="#1C1917" fontFamily="Space Mono, monospace" fontWeight="700">
            North
          </text>
          {ROMAN_SITES.map((s) => {
            const active = s.id === selectedId;
            return (
              <g
                key={s.id}
                onClick={() => setSelectedId(s.id)}
                role="button"
                tabIndex={0}
                aria-label={`Select ${s.name}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId(s.id);
                  }
                }}
                className="cursor-pointer"
              >
                <circle
                  cx={s.x}
                  cy={s.y}
                  r={active ? 9 : 6.5}
                  fill={active ? '#1C1917' : '#8E1616'}
                  stroke="#FAF7F2"
                  strokeWidth="2"
                />
              </g>
            );
          })}
        </svg>
        <span className="font-mono-meta text-[7.5px] opacity-55 absolute bottom-1 right-1.5">
          PLATE 02 · BRITANNIA
        </span>
      </div>

      <div className="mt-2.5 pt-2 border-t border-[#1C1917] space-y-1 text-[13px] leading-snug">
        <div className="flex items-baseline justify-between gap-2">
          <h4 className="font-display text-base font-bold text-[#1C1917]">
            {site.name} <span className="italic font-normal text-[#5A524B]">({site.romanName})</span>
          </h4>
          <span className="font-mono-meta text-[10px] font-bold text-[#8E1616] tabular-nums shrink-0">
            {site.year}
          </span>
        </div>
        <p className="text-[#26211E]">{site.descEn}</p>
        <p dir="rtl" className="font-arabic text-xs text-[#8E1616] text-right pt-1 border-t border-dashed border-[#1C1917]/25">
          {site.descAr}
        </p>
      </div>
    </section>
  );
}
