import { useState } from 'react';
import { Languages, CheckCircle2, XCircle, HelpCircle } from 'lucide-react';
import type { LessonSection } from '../types/curriculum';
import { AnnotatedText } from './AnnotatedText';

interface TranslationSectionProps {
  section: LessonSection;
  index: number;
  showArabic: boolean;
  isCompleted: boolean;
  checkPassed?: boolean;
  fontScale?: 'sm' | 'md' | 'lg';
  activeTermId: string | null;
  onToggleArabic: () => void;
  onToggleComplete: () => void;
  onSelectTerm: (termId: string) => void;
  onSectionCheckResult?: (sectionId: string, passed: boolean) => void;
}

const FONT_SIZE_CLASSES = {
  sm: 'text-[14px] leading-[1.6]',
  md: 'text-[15.5px] leading-[1.65]',
  lg: 'text-[17.5px] leading-[1.72]',
};

export function TranslationSection({
  section,
  index,
  showArabic,
  isCompleted,
  checkPassed,
  fontScale = 'md',
  activeTermId,
  onToggleArabic,
  onToggleComplete,
  onSelectTerm,
  onSectionCheckResult,
}: TranslationSectionProps) {
  const [checkOpen, setCheckOpen] = useState(false);
  const [chosenOpt, setChosenOpt] = useState<number | null>(null);
  const padded = String(index + 1).padStart(2, '0');
  const mini = section.miniCheck;

  const handleMiniSelect = (optIdx: number) => {
    if (!mini) return;
    setChosenOpt(optIdx);
    onSectionCheckResult?.(section.id, optIdx === mini.correctIndex);
  };

  return (
    <article
      id={`section-${section.id}`}
      className="border-b border-[#1C1917] pb-6 last:border-b-0 last:pb-1 scroll-mt-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1C1917]/20 pb-1.5 mb-2.5">
        <span className="font-mono-meta text-[10px] sm:text-[11px] font-bold tracking-[0.1em] uppercase text-[#8E1616] flex items-center gap-1.5 flex-wrap">
          <span>Part {padded}</span>
          {section.pdfPage && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-[#5A524B] font-normal">PDF {section.pdfPage}</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <span dir="rtl" className="font-arabic text-[12px] tracking-normal normal-case font-bold">
            {section.headingAr}
          </span>
        </span>
        <button
          type="button"
          onClick={onToggleComplete}
          aria-pressed={isCompleted}
          aria-label={isCompleted ? `Mark ${section.heading} unread` : `Mark ${section.heading} read`}
          className={`min-h-[36px] md:min-h-[28px] px-2.5 py-1 font-mono-meta text-[10px] uppercase tracking-[0.06em] border border-[#1C1917] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            isCompleted
              ? 'bg-[#1C1917] text-[#F5EFEB] font-bold'
              : 'bg-transparent text-[#1C1917] hover:bg-[#E8DFD5]'
          }`}
        >
          {isCompleted ? '✓ Read' : 'Mark Read'}
        </button>
      </div>

      <h3 className="font-display text-2xl sm:text-[1.6rem] font-bold text-[#1C1917] tracking-[-0.02em] leading-[1.12] mb-2.5">
        {section.heading}
      </h3>

      <div className={`space-y-2.5 text-[#26211E] sm:text-justify ${FONT_SIZE_CLASSES[fontScale]}`}>
        {section.paragraphs.map((paragraph, pIdx) => (
          <p key={pIdx}>
            <AnnotatedText
              text={paragraph}
              activeTermId={activeTermId}
              onSelectTerm={onSelectTerm}
            />
          </p>
        ))}
      </div>

      {section.facts && section.facts.length > 0 && (
        <div className="overflow-x-auto my-4">
          <table className="w-full border-collapse border-[1.5px] border-[#1C1917] bg-[#F3ECE6]">
            <thead>
              <tr className="bg-[#F5EFEB]">
                <th className="border border-[#1C1917] px-2.5 py-1.5 text-left font-mono-meta text-[10px] uppercase tracking-[0.08em]">
                  Region
                </th>
                <th className="border border-[#1C1917] px-2.5 py-1.5 text-left font-mono-meta text-[10px] uppercase tracking-[0.08em]">
                  Capital
                </th>
                <th className="border border-[#1C1917] px-2.5 py-1.5 text-right font-arabic text-[11px] font-bold">
                  الترجمة
                </th>
              </tr>
            </thead>
            <tbody>
              {section.facts.map((fact) => (
                <tr key={fact.label}>
                  <td className="border border-[#1C1917] px-2.5 py-1.5 text-sm font-bold text-[#1C1917]">
                    {fact.label}
                  </td>
                  <td className="border border-[#1C1917] px-2.5 py-1.5 text-sm font-bold text-[#1C1917]">
                    {fact.value}
                  </td>
                  <td dir="rtl" className="border border-[#1C1917] px-2.5 py-1.5 text-xs sm:text-[13px] font-arabic text-right text-[#1C1917]">
                    {fact.arabicLabel}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={onToggleArabic}
            aria-expanded={showArabic}
            className={`min-h-[40px] md:min-h-[32px] px-3 py-1 border border-[#1C1917] flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              showArabic
                ? 'bg-[#8E1616] text-[#FAF7F2] border-[#8E1616]'
                : 'bg-transparent text-[#1C1917] hover:bg-[#E8DFD5]'
            }`}
          >
            <Languages className="w-3.5 h-3.5 shrink-0" />
            <span className="font-arabic text-xs font-bold">
              {showArabic ? 'إخفاء ترجمة الفقرة' : 'ترجمة الفقرة كاملة'}
            </span>
          </button>

          {mini && (
            <button
              type="button"
              onClick={() => setCheckOpen((o) => !o)}
              aria-expanded={checkOpen}
              className={`min-h-[40px] md:min-h-[32px] px-3 py-1 border border-[#1C1917] flex items-center gap-1.5 font-mono-meta text-[10px] uppercase tracking-[0.06em] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                checkPassed
                  ? 'bg-[#3E6259] text-[#FAF7F2] border-[#28423B]'
                  : checkOpen
                    ? 'bg-[#1C1917] text-[#FAF7F2]'
                    : 'bg-[#F3ECE6] text-[#1C1917] hover:bg-[#E8DFD5]'
              }`}
            >
              <HelpCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{checkPassed ? '✓ Check Passed' : 'Mini-Check'}</span>
            </button>
          )}
        </div>

        <span className="font-mono-meta text-[10px] text-[#5A524B] uppercase tracking-[0.06em]">
          Tap dotted word for meaning
        </span>
      </div>

      {showArabic && (
        <div
          dir="rtl"
          className="mt-3 bg-[#F3ECE6] border-[1.5px] border-[#1C1917] p-4 text-right font-arabic space-y-2 animate-sheet-rise"
        >
          {section.arabicTranslation.map((arText, aIdx) => (
            <p key={aIdx} className="text-[15px] text-[#1C1917] leading-[1.85]">
              {arText}
            </p>
          ))}
        </div>
      )}

      {mini && checkOpen && (
        <div className="mt-3 border-[1.5px] border-[#1C1917] bg-[#F5EFEB] p-3.5 space-y-2.5 animate-sheet-rise">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono-meta text-[9.5px] uppercase tracking-[0.1em] font-bold text-[#8E1616]">
              Quick Section Check
            </span>
            <span dir="rtl" className="font-arabic text-[11px] text-[#5A524B]">
              تحقق من فهمك لهذا القسم
            </span>
          </div>
          <p className="font-display text-[15px] font-bold text-[#1C1917] leading-snug">
            {mini.question}
          </p>
          <p dir="rtl" className="font-arabic text-xs text-[#5A524B] text-right">
            {mini.questionAr}
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap gap-2">
            {mini.options.map((opt, idx) => {
              const isPicked = chosenOpt === idx;
              const isRight = idx === mini.correctIndex;
              let cls = 'border-[#1C1917]/50 bg-[#FAF7F2] text-[#1C1917] hover:bg-[#E8DFD5]';
              if (chosenOpt !== null) {
                if (isRight) cls = 'border-[#2F3E46] bg-[#DDE6E2] text-[#1C1917] font-bold';
                else if (isPicked && !isRight) cls = 'border-[#8E1616] bg-[#F2DFDF] text-[#8E1616]';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleMiniSelect(idx)}
                  className={`min-h-[38px] px-3 py-1.5 border text-xs flex items-center gap-1.5 cursor-pointer transition-colors ${cls}`}
                >
                  {chosenOpt !== null && isRight && <CheckCircle2 className="w-3.5 h-3.5 text-[#2F3E46] shrink-0" />}
                  {chosenOpt !== null && isPicked && !isRight && <XCircle className="w-3.5 h-3.5 text-[#8E1616] shrink-0" />}
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
          {chosenOpt !== null && (
            <p dir="rtl" className="font-arabic text-xs text-[#8E1616] text-right pt-1.5 border-t border-dashed border-[#1C1917]/25">
              {mini.explanationAr}
            </p>
          )}
        </div>
      )}
    </article>
  );
}
