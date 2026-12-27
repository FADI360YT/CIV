import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const PHASES = [
  {
    id: 1,
    title: '1. Exhausted March South',
    desc: 'Harold defeated Vikings in Yorkshire, then marched 250 miles south in 12 days. William landed unopposed on the Sussex coast.',
    ar: 'هزم هارولد الفايكنج شمالاً في يوركشاير، ثم سار بجيشه 250 ميلاً جنوباً في 12 يوماً بينما نزل ويليام دون مقاومة.',
    normanY: 140,
    arrowPhase: false,
    breakWall: false,
  },
  {
    id: 2,
    title: '2. Strong Ridge Defense',
    desc: 'Both sides had ~7,000–8,000 men. Saxons stood high on the ridge; Normans had cavalry and archers below.',
    ar: 'بلغ كل جيش نحو 7000–8000 رجل. تمركز السكسون أعلى التل، بينما هاجم النورمان بالفرسان والرماة من الأسفل.',
    normanY: 112,
    arrowPhase: false,
    breakWall: false,
  },
  {
    id: 3,
    title: '3. Mock Retreats Trick',
    desc: 'Genuine and mock retreats by William’s army lured English soldiers down from their safe ridge.',
    ar: 'تظاهر النورمان بالانسحاب لإغراء الجنود الإنجليز بالنزول من موقعهم الدفاعي الآمن.',
    normanY: 126,
    arrowPhase: true,
    breakWall: true,
  },
  {
    id: 4,
    title: '4. Arrow & Rout',
    desc: 'Harold was struck by an arrow in the eye (Bayeux Tapestry) and killed. ~2,000 Normans fell; Saxon losses were greater.',
    ar: 'أُصيب هارولد بسهم في عينه (وفق نسيج بايو) وقُتل. خسائر النورمان ~2000 بينما خسائر السكسون أكبر.',
    normanY: 96,
    arrowPhase: true,
    breakWall: true,
  },
];

export function HastingsBattleBoard() {
  const [phaseIdx, setPhaseIdx] = useState(0);
  const phase = PHASES[phaseIdx];

  return (
    <section
      className="border-[1.5px] border-[#1C1917] bg-[#FAF7F2] p-3.5 plate-shadow"
      aria-label="Battle of Hastings 4-phase tactical diagram"
    >
      <div className="border-b border-[#1C1917] pb-1.5 mb-2.5 flex items-center justify-between gap-2">
        <div>
          <p className="font-mono-meta text-[9.5px] font-bold uppercase tracking-[0.1em] text-[#8E1616]">
            Battle Diagram · 14 Oct 1066
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={phaseIdx === 0}
            onClick={() => setPhaseIdx((p) => Math.max(0, p - 1))}
            aria-label="Previous battle phase"
            className="min-h-[30px] min-w-[30px] flex items-center justify-center border border-[#1C1917] disabled:opacity-30 hover:bg-[#E8DFD5] cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
          <span className="font-mono-meta text-[10px] font-bold px-1 tabular-nums">
            {phaseIdx + 1}/{PHASES.length}
          </span>
          <button
            type="button"
            disabled={phaseIdx === PHASES.length - 1}
            onClick={() => setPhaseIdx((p) => Math.min(PHASES.length - 1, p + 1))}
            aria-label="Next battle phase"
            className="min-h-[30px] min-w-[30px] flex items-center justify-center border border-[#1C1917] disabled:opacity-30 hover:bg-[#E8DFD5] cursor-pointer"
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="border border-[#1C1917] bg-[#E8E2D8] p-2 mb-2.5">
        <svg viewBox="0 0 320 175" className="w-full h-auto" role="img" aria-label={phase.title}>
          <defs>
            <marker id="arrowHeadNews" markerWidth="6" markerHeight="6" refX="3" refY="3" orient="auto">
              <path d="M0,0 L6,3 L0,6 Z" fill="#8E1616" />
            </marker>
          </defs>
          <text x="160" y="20" textAnchor="middle" fontSize="8" fill="#1C1917" fontFamily="Space Mono, monospace" fontWeight="700">
            SENLAC RIDGE (HIGH GROUND)
          </text>
          <path d="M20 76 Q160 42 300 76 L300 94 L20 94 Z" fill="#CFC6B8" stroke="#1C1917" strokeWidth="1" />

          <g className="transition-all duration-300">
            <rect x={phase.breakWall ? 62 : 76} y={phase.breakWall ? 70 : 66} width="66" height="16" fill="#8E1616" stroke="#1C1917" strokeWidth="1" />
            <text x={phase.breakWall ? 95 : 109} y={phase.breakWall ? 81 : 77} textAnchor="middle" fontSize="7" fill="#FAF7F2" fontFamily="Space Mono, monospace" fontWeight="700">
              Shield Wall
            </text>
            <rect x={phase.breakWall ? 186 : 150} y={phase.breakWall ? 86 : 66} width="66" height="16" fill="#8E1616" stroke="#1C1917" strokeWidth="1" />
            <text x={phase.breakWall ? 219 : 183} y={phase.breakWall ? 97 : 77} textAnchor="middle" fontSize="7" fill="#FAF7F2" fontFamily="Space Mono, monospace" fontWeight="700">
              {phase.breakWall ? 'Chasing' : 'Saxons'}
            </text>
            <text x="160" y="42" textAnchor="middle" fontSize="8" fill="#8E1616" fontFamily="Space Mono, monospace" fontWeight="700">
              Saxons (Harold II)
            </text>
          </g>

          {phase.arrowPhase && (
            <g stroke="#8E1616" strokeWidth="1.7" fill="none" strokeDasharray="4 3" markerEnd="url(#arrowHeadNews)">
              <path d="M102 126 Q116 95 130 78" />
              <path d="M160 126 Q160 98 160 72" />
              <path d="M218 126 Q204 98 192 78" />
            </g>
          )}

          <g className="transition-all duration-300">
            <rect x="64" y={phase.normanY} width="58" height="16" fill="#2F3E46" stroke="#1C1917" strokeWidth="1" />
            <text x="93" y={phase.normanY + 11} textAnchor="middle" fontSize="7" fill="#FAF7F2" fontFamily="Space Mono, monospace" fontWeight="700">Archers</text>
            <rect x="131" y={phase.normanY} width="58" height="16" fill="#2F3E46" stroke="#1C1917" strokeWidth="1" />
            <text x="160" y={phase.normanY + 11} textAnchor="middle" fontSize="7" fill="#FAF7F2" fontFamily="Space Mono, monospace" fontWeight="700">Cavalry</text>
            <rect x="198" y={phase.normanY} width="58" height="16" fill="#2F3E46" stroke="#1C1917" strokeWidth="1" />
            <text x="227" y={phase.normanY + 11} textAnchor="middle" fontSize="7" fill="#FAF7F2" fontFamily="Space Mono, monospace" fontWeight="700">Cavalry</text>
            <text x="160" y={phase.normanY + 29} textAnchor="middle" fontSize="8" fill="#1C1917" fontFamily="Space Mono, monospace" fontWeight="700">
              Normans (William)
            </text>
          </g>
        </svg>
      </div>

      <div className="grid grid-cols-4 border-[1.5px] border-[#1C1917] bg-[#FAF7F2] mb-2.5">
        {PHASES.map((p, idx) => (
          <button
            key={p.id}
            type="button"
            onClick={() => setPhaseIdx(idx)}
            className={`min-h-[32px] font-mono-meta text-[9.5px] uppercase border-r last:border-r-0 border-[#1C1917] cursor-pointer ${
              idx === phaseIdx ? 'bg-[#1C1917] text-[#FAF7F2] font-bold' : 'bg-transparent text-[#1C1917] hover:bg-[#E8DFD5]'
            }`}
          >
            Phase {p.id}
          </button>
        ))}
      </div>

      <div className="border border-[#1C1917] bg-[#F3ECE6] p-3 space-y-1 text-xs">
        <h4 className="font-display text-base font-bold text-[#1C1917]">{phase.title}</h4>
        <p className="text-[#26211E] leading-snug">{phase.desc}</p>
        <p dir="rtl" className="font-arabic text-[11px] text-[#8E1616] text-right pt-1 border-t border-dashed border-[#1C1917]/25">
          {phase.ar}
        </p>
      </div>
    </section>
  );
}
