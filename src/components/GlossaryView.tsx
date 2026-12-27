import { useState, useMemo } from 'react';
import { Search, Volume2, Check } from 'lucide-react';
import { GLOSSARY_TERMS } from '../data/glossary';
import { LESSONS } from '../data/curriculum';
import type { ReviewRating, WordReviewState } from '../types/curriculum';
import { filterGlossaryTerms, formatIntervalLabel, speakEnglishWord } from '../utils/studyLogic';
import { FlashcardsView } from './FlashcardsView';

interface GlossaryViewProps {
  learnedWords: string[];
  srsState: Record<string, WordReviewState>;
  onToggleLearned: (termId: string) => void;
  onRateWord: (termId: string, rating: ReviewRating) => void;
  onSelectTerm: (termId: string) => void;
  initialTab?: 'list' | 'flashcards';
}

export function GlossaryView({
  learnedWords,
  srsState,
  onToggleLearned,
  onRateWord,
  onSelectTerm,
  initialTab = 'list',
}: GlossaryViewProps) {
  const [query, setQuery] = useState('');
  const [lessonFilter, setLessonFilter] = useState<number | 'all'>('all');
  const [dueOnly, setDueOnly] = useState(false);
  const [tab, setTab] = useState<'list' | 'flashcards'>(initialTab);

  const now = Date.now();

  const filtered = useMemo(() => {
    const base = filterGlossaryTerms(GLOSSARY_TERMS, query, lessonFilter);
    if (!dueOnly) return base;
    return base.filter((t) => {
      const entry = srsState[t.id];
      return !entry || entry.nextReview <= now;
    });
  }, [query, lessonFilter, dueOnly, srsState, now]);

  return (
    <section className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b-2 border-[#1C1917]">
        <div>
          <p className="font-mono-meta text-[10px] font-bold uppercase tracking-[0.15em] text-[#8E1616] tabular-nums mb-1">
            {GLOSSARY_TERMS.length} Terms · B1+, B2, C1 &amp; Historical
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1C1917] tracking-[-0.02em]">
            Glossary &amp; Spaced Review
          </h2>
        </div>
        <div className="grid grid-cols-2 border-[1.5px] border-[#1C1917] bg-[#FAF7F2] self-start">
          <button
            type="button"
            onClick={() => setTab('list')}
            aria-pressed={tab === 'list'}
            className={`min-h-[40px] px-4 py-1.5 font-mono-meta text-[10px] uppercase tracking-[0.08em] border-r border-[#1C1917] whitespace-nowrap cursor-pointer ${
              tab === 'list' ? 'bg-[#1C1917] text-[#FAF7F2] font-bold' : 'text-[#1C1917] hover:bg-[#E8DFD5]'
            }`}
          >
            Dictionary
          </button>
          <button
            type="button"
            onClick={() => setTab('flashcards')}
            aria-pressed={tab === 'flashcards'}
            className={`min-h-[40px] px-4 py-1.5 font-mono-meta text-[10px] uppercase tracking-[0.08em] whitespace-nowrap cursor-pointer ${
              tab === 'flashcards' ? 'bg-[#1C1917] text-[#FAF7F2] font-bold' : 'text-[#1C1917] hover:bg-[#E8DFD5]'
            }`}
          >
            Flashcards
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-6 relative">
          <label htmlFor="glossary-search" className="sr-only">
            Search English or Arabic terms
          </label>
          <Search className="w-4 h-4 text-[#5A524B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="glossary-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search English or Arabic (e.g. armada, أسطول)..."
            className="w-full min-h-[44px] pl-10 pr-4 bg-[#FAF7F2] border-[1.5px] border-[#1C1917] text-sm text-[#1C1917] placeholder:text-[#7A7169] focus:border-[#8E1616] focus:outline-none"
          />
        </div>
        <div className="md:col-span-4">
          <label htmlFor="glossary-lesson-filter" className="sr-only">
            Filter by lecture
          </label>
          <select
            id="glossary-lesson-filter"
            value={lessonFilter}
            onChange={(e) =>
              setLessonFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            className="w-full min-h-[44px] px-3 bg-[#FAF7F2] border-[1.5px] border-[#1C1917] text-sm text-[#1C1917] focus:border-[#8E1616] focus:outline-none"
          >
            <option value="all">All 7 Lectures</option>
            {LESSONS.map((l) => (
              <option key={l.id} value={l.id}>
                Lecture {l.id}: {l.title}
              </option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <button
            type="button"
            onClick={() => setDueOnly((d) => !d)}
            aria-pressed={dueOnly}
            className={`w-full min-h-[44px] px-3 border-[1.5px] border-[#1C1917] font-mono-meta text-[10px] uppercase tracking-[0.06em] font-bold transition-colors cursor-pointer whitespace-nowrap ${
              dueOnly ? 'bg-[#8E1616] text-[#FAF7F2] border-[#8E1616]' : 'bg-[#FAF7F2] text-[#1C1917] hover:bg-[#E8DFD5]'
            }`}
          >
            {dueOnly ? '✓ Due Only' : 'Due Only'}
          </button>
        </div>
      </div>

      {tab === 'flashcards' ? (
        <FlashcardsView
          terms={filtered}
          learnedWords={learnedWords}
          srsState={srsState}
          onToggleLearned={onToggleLearned}
          onRateWord={onRateWord}
          defaultFilter="due"
        />
      ) : filtered.length === 0 ? (
        <div className="bg-[#FAF7F2] border-[1.5px] border-[#1C1917] p-8 text-center">
          <p className="font-display text-lg font-bold text-[#1C1917]">No matching words found.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setLessonFilter('all');
              setDueOnly(false);
            }}
            className="mt-3 min-h-[42px] px-4 py-2 border-[1.5px] border-[#1C1917] bg-[#1C1917] text-[#FAF7F2] font-mono-meta text-[11px] uppercase font-bold cursor-pointer"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {filtered.map((term) => {
            const learned = learnedWords.includes(term.id);
            const srs = srsState[term.id];
            return (
              <article
                key={term.id}
                className="bg-[#FAF7F2] border-[1.5px] border-[#1C1917] p-4 flex flex-col justify-between gap-2 plate-shadow"
              >
                <div className="flex items-start justify-between gap-2 border-b border-[#1C1917]/20 pb-2">
                  <button
                    type="button"
                    onClick={() => onSelectTerm(term.id)}
                    className="text-left group cursor-pointer"
                  >
                    <p className="font-mono-meta text-[9.5px] uppercase tracking-[0.1em] text-[#8E1616] font-bold tabular-nums">
                      {term.level} <span aria-hidden="true">·</span> Lec. {String(term.lessonId).padStart(2, '0')}
                      {srs ? ` · Next ${formatIntervalLabel(srs.intervalDays)}` : ''}
                    </p>
                    <h3 className="font-display text-xl font-bold text-[#1C1917] group-hover:text-[#8E1616]">
                      {term.word}
                    </h3>
                  </button>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakEnglishWord(term.word)}
                      aria-label={`Pronounce ${term.word}`}
                      className="min-h-[34px] min-w-[34px] border border-[#1C1917] text-[#1C1917] hover:bg-[#E8DFD5] flex items-center justify-center cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleLearned(term.id)}
                      aria-label={learned ? `Unmark ${term.word}` : `Mark ${term.word} learned`}
                      aria-pressed={learned}
                      className={`min-h-[34px] min-w-[34px] border border-[#1C1917] flex items-center justify-center transition-colors cursor-pointer ${
                        learned ? 'bg-[#2F3E46] text-[#FAF7F2]' : 'text-[#1C1917] hover:bg-[#E8DFD5]'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                <p dir="rtl" className="font-arabic text-base font-bold text-[#8E1616] text-right">
                  {term.arabic}
                </p>
                <p className="text-xs sm:text-sm italic text-[#26211E]">{term.simpleEn}</p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
