import { useEffect } from 'react';
import { X, Volume2, Check, BookmarkPlus } from 'lucide-react';
import type { VocabTerm } from '../types/curriculum';
import { speakEnglishWord } from '../utils/studyLogic';

interface WordDrawerProps {
  term: VocabTerm | null;
  isLearned: boolean;
  onToggleLearned: (termId: string) => void;
  onClose: () => void;
}

export function WordDrawer({ term, isLearned, onToggleLearned, onClose }: WordDrawerProps) {
  useEffect(() => {
    if (!term) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [term, onClose]);

  if (!term) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-4 bg-[#1C1917]/45"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Explanation of ${term.word}`}
    >
      <div
        className="w-full max-w-md bg-[#FAF7F2] border-2 border-[#1C1917] p-5 sm:p-6 animate-sheet-rise max-h-[85vh] overflow-y-auto plate-shadow"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-3 border-b-2 border-[#1C1917]">
          <div className="min-w-0">
            <div className="font-mono-meta text-[10px] uppercase tracking-[0.14em] text-[#8E1616] font-bold mb-1">
              {term.level} <span aria-hidden="true">·</span> Lecture {term.lessonId}
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#1C1917] leading-tight break-words">
              {term.word}
            </h3>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => speakEnglishWord(term.word)}
              aria-label={`Pronounce ${term.word}`}
              className="min-h-[40px] min-w-[40px] flex items-center justify-center border border-[#1C1917] bg-[#F5EFEB] text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF7F2] transition-colors cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close explanation"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center border border-[#1C1917] bg-[#F5EFEB] text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF7F2] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="py-4 space-y-4">
          <div dir="rtl" className="text-right font-arabic bg-[#F3ECE6] p-3.5 border border-[#1C1917]">
            <p className="text-[11px] text-[#5A524B] mb-0.5">المعنى بالعربية</p>
            <p className="text-xl font-extrabold text-[#8E1616] leading-snug">{term.arabic}</p>
          </div>

          <div className="border-l-2 border-[#1C1917] pl-3">
            <p className="font-mono-meta text-[10px] uppercase tracking-[0.1em] text-[#5A524B] mb-1">
              Simple English (A2/B1)
            </p>
            <p className="text-[15px] leading-relaxed text-[#1C1917] italic">{term.simpleEn}</p>
          </div>

          <div dir="rtl" className="text-right font-arabic pt-2 border-t border-dashed border-[#1C1917]/25">
            <p className="text-[11px] font-bold text-[#5A524B] mb-0.5">شرح وملاحظة</p>
            <p className="text-[15px] text-[#26211E]">{term.arabicNote}</p>
          </div>
        </div>

        <div className="pt-3 border-t border-[#1C1917] flex items-center gap-2">
          <button
            type="button"
            onClick={() => onToggleLearned(term.id)}
            className={`flex-1 min-h-[44px] px-4 py-2 font-mono-meta text-[11px] uppercase tracking-[0.08em] font-bold border-[1.5px] border-[#1C1917] flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer ${
              isLearned
                ? 'bg-[#2F3E46] text-[#FAF7F2]'
                : 'bg-[#1C1917] text-[#FAF7F2] hover:bg-[#8E1616] hover:border-[#8E1616]'
            }`}
          >
            {isLearned ? (
              <>
                <Check className="w-3.5 h-3.5 shrink-0" />
                <span>Saved as Learned</span>
              </>
            ) : (
              <>
                <BookmarkPlus className="w-3.5 h-3.5 shrink-0" />
                <span>Mark Word Learned</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-4 py-2 font-mono-meta text-[11px] uppercase tracking-[0.08em] font-bold border-[1.5px] border-[#1C1917] bg-transparent text-[#1C1917] hover:bg-[#E8DFD5] transition-colors whitespace-nowrap cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
