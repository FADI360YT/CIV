import { useState, useMemo, useEffect } from 'react';
import { RotateCcw, Shuffle, Volume2, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import type { ReviewRating, VocabTerm, WordReviewState } from '../types/curriculum';
import {
  formatIntervalLabel,
  scheduleWordReview,
  shuffleArray,
  speakEnglishWord,
} from '../utils/studyLogic';

interface FlashcardsViewProps {
  terms: VocabTerm[];
  learnedWords: string[];
  srsState?: Record<string, WordReviewState>;
  onToggleLearned: (termId: string) => void;
  onRateWord?: (termId: string, rating: ReviewRating) => void;
  title?: string;
  defaultFilter?: 'due' | 'all' | 'learned';
}

const RATING_BUTTONS: {
  rating: ReviewRating;
  labelAr: string;
  labelEn: string;
  classes: string;
}[] = [
  {
    rating: 'hard',
    labelAr: 'صعبة',
    labelEn: 'Hard',
    classes: 'border-[#8E1616] text-[#8E1616] bg-[#FAF7F2] hover:bg-[#8E1616] hover:text-[#FAF7F2]',
  },
  {
    rating: 'good',
    labelAr: 'متوسطة',
    labelEn: 'Good',
    classes: 'border-[#1C1917] text-[#1C1917] bg-[#F3ECE6] hover:bg-[#1C1917] hover:text-[#FAF7F2]',
  },
  {
    rating: 'easy',
    labelAr: 'سهلة',
    labelEn: 'Easy',
    classes: 'border-[#2F3E46] text-[#2F3E46] bg-[#FAF7F2] hover:bg-[#2F3E46] hover:text-[#FAF7F2]',
  },
  {
    rating: 'mastered',
    labelAr: 'سهلة جداً',
    labelEn: 'Mastered',
    classes: 'border-[#3E6259] text-[#3E6259] bg-[#FAF7F2] hover:bg-[#3E6259] hover:text-[#FAF7F2]',
  },
];

export function FlashcardsView({
  terms,
  learnedWords,
  srsState = {},
  onToggleLearned,
  onRateWord,
  title,
  defaultFilter = 'all',
}: FlashcardsViewProps) {
  const [filterMode, setFilterMode] = useState<'due' | 'all' | 'learned'>(defaultFilter);
  const [orderSeed, setOrderSeed] = useState<string[] | null>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Reset shuffle order and cursor whenever the incoming filtered terms list changes
  const termsSignature = useMemo(() => terms.map((t) => t.id).join('|'), [terms]);
  useEffect(() => {
    setOrderSeed(null);
    setCurrentIdx(0);
    setFlipped(false);
  }, [termsSignature]);

  const now = Date.now();

  const dueCount = useMemo(
    () =>
      terms.filter((t) => {
        const entry = srsState[t.id];
        return !entry || entry.nextReview <= now;
      }).length,
    [terms, srsState, now]
  );

  const deck = useMemo(() => {
    const termById = new Map(terms.map((t) => [t.id, t]));
    const base = orderSeed
      ? orderSeed.map((id) => termById.get(id)).filter((t): t is VocabTerm => Boolean(t))
      : terms;
    const learnedSet = new Set(learnedWords);

    return base.filter((t) => {
      if (filterMode === 'learned') {
        return learnedSet.has(t.id) || (srsState[t.id]?.reps ?? 0) >= 2;
      }
      if (filterMode === 'due') {
        const entry = srsState[t.id];
        return !entry || entry.nextReview <= now;
      }
      return true;
    });
  }, [terms, orderSeed, learnedWords, srsState, filterMode, now]);

  const safeIdx = deck.length > 0 ? Math.min(currentIdx, deck.length - 1) : 0;
  const activeCard = deck[safeIdx] ?? null;
  const isLearned = activeCard ? learnedWords.includes(activeCard.id) : false;
  const activeSrs = activeCard ? srsState[activeCard.id] : undefined;

  const handleFilterChange = (next: 'due' | 'all' | 'learned') => {
    setFilterMode(next);
    setCurrentIdx(0);
    setFlipped(false);
  };

  const handleShuffle = () => {
    setOrderSeed(shuffleArray(terms.map((t) => t.id)));
    setCurrentIdx(0);
    setFlipped(false);
  };

  const handleStep = (delta: number) => {
    if (deck.length === 0) return;
    setCurrentIdx((prev) => (prev + delta + deck.length) % deck.length);
    setFlipped(false);
  };

  const handleRate = (rating: ReviewRating) => {
    if (!activeCard) return;
    if (onRateWord) {
      onRateWord(activeCard.id, rating);
    } else if (rating === 'easy' || rating === 'mastered') {
      if (!isLearned) onToggleLearned(activeCard.id);
    }
    setFlipped(false);
    // Keep index pointing smoothly to next card (when in 'due' mode, rated card drops out)
    if (filterMode !== 'due' && deck.length > 1) {
      setCurrentIdx((prev) => (prev + 1) % deck.length);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-2 border-b border-[#1C1917]">
        {title && (
          <h3 className="font-display text-xl sm:text-2xl font-bold text-[#1C1917]">{title}</h3>
        )}
        <div className="flex items-center gap-2 flex-wrap">
          <div className="grid grid-cols-3 border-[1.5px] border-[#1C1917] bg-[#FAF7F2]">
            {(['due', 'all', 'learned'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => handleFilterChange(m)}
                aria-pressed={filterMode === m}
                className={`min-h-[36px] px-2.5 sm:px-3 py-1 font-mono-meta text-[10px] uppercase tracking-[0.05em] border-r last:border-r-0 border-[#1C1917] cursor-pointer whitespace-nowrap tabular-nums ${
                  filterMode === m
                    ? 'bg-[#1C1917] text-[#FAF7F2] font-bold'
                    : 'text-[#1C1917] hover:bg-[#E8DFD5]'
                }`}
              >
                {m === 'due' ? `Due (${dueCount})` : m === 'all' ? 'All' : 'Learned'}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleShuffle}
            aria-label="Shuffle flashcards"
            className="min-h-[38px] px-3 border-[1.5px] border-[#1C1917] bg-[#FAF7F2] text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF7F2] flex items-center gap-1.5 font-mono-meta text-[10px] uppercase tracking-[0.06em] font-bold cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Shuffle</span>
          </button>
        </div>
      </div>

      {!activeCard ? (
        <div className="bg-[#FAF7F2] border-[1.5px] border-[#1C1917] p-8 text-center space-y-2">
          <p className="font-display text-lg font-bold text-[#1C1917]">
            {filterMode === 'due'
              ? 'All caught up! No cards due right now.'
              : 'No flashcards in this filter yet.'}
          </p>
          <p dir="rtl" className="font-arabic text-sm text-[#3E6259]">
            {filterMode === 'due'
              ? 'أحسنت! راجعت جميع الكلمات المستحقة الآن.'
              : 'بدّل إلى All لمواصلة التدريب على مفردات المحاضرة.'}
          </p>
          <button
            type="button"
            onClick={() => handleFilterChange('all')}
            className="mt-3 min-h-[42px] px-5 py-2 border-[1.5px] border-[#1C1917] bg-[#1C1917] text-[#FAF7F2] font-mono-meta text-[11px] uppercase font-bold cursor-pointer"
          >
            Show All Cards ({terms.length})
          </button>
        </div>
      ) : (
        <div className="max-w-lg mx-auto space-y-4">
          <div className="flex items-center justify-between font-mono-meta text-[10px] uppercase tracking-[0.1em] text-[#5A524B] tabular-nums">
            <span>
              Card {safeIdx + 1} of {deck.length}
            </span>
            <span>
              {activeCard.level} <span aria-hidden="true">·</span> Lec. {activeCard.lessonId}
              {activeSrs ? ` · Next ${formatIntervalLabel(activeSrs.intervalDays)}` : ''}
            </span>
          </div>

          <div className="flip-stage h-[250px] sm:h-[260px]">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              aria-label={flipped ? 'Show English front' : 'Flip card for Arabic meaning'}
              className={`flip-card-inner w-full h-full text-left cursor-pointer ${
                flipped ? 'is-flipped' : ''
              }`}
            >
              {/* Front */}
              <div className="flip-face bg-[#FAF7F2] border-2 border-[#1C1917] p-6 flex flex-col justify-between plate-shadow">
                <div className="flex items-center justify-between font-mono-meta text-[10px] uppercase tracking-[0.12em] text-[#8E1616] border-b border-[#1C1917]/20 pb-2">
                  <span>Vocabulary Review</span>
                  <span>{activeSrs?.reps ? `Reviewed ×${activeSrs.reps}` : 'New Word'}</span>
                </div>
                <div className="text-center my-auto">
                  <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#1C1917]">
                    {activeCard.word}
                  </p>
                  <p className="text-xs italic text-[#5A524B] mt-2">
                    Tap card to reveal Arabic translation &amp; A2 definition
                  </p>
                </div>
                <div className="flex items-center justify-center border-t border-dashed border-[#1C1917]/25 pt-2">
                  <span className="font-mono-meta text-[10px] uppercase tracking-[0.1em] text-[#1C1917] font-bold flex items-center gap-1">
                    <RotateCcw className="w-3 h-3" /> Flip Card
                  </span>
                </div>
              </div>

              {/* Back */}
              <div className="flip-face flip-face-back bg-[#1C1917] text-[#FAF7F2] border-2 border-[#1C1917] p-6 flex flex-col justify-between">
                <div className="flex items-center justify-between font-mono-meta text-[10px] uppercase tracking-[0.12em] text-[#D3C9BC] border-b border-[#FAF7F2]/25 pb-2">
                  <span>Arabic &amp; Meaning</span>
                  <span>{activeCard.word}</span>
                </div>
                <div className="text-center space-y-2.5 my-auto">
                  <p dir="rtl" className="font-arabic text-2xl sm:text-3xl font-extrabold text-[#FAF7F2]">
                    {activeCard.arabic}
                  </p>
                  <p className="text-sm italic text-[#E8E2D8] leading-relaxed">{activeCard.simpleEn}</p>
                </div>
                <p dir="rtl" className="font-arabic text-xs text-[#D3C9BC] text-center border-t border-dashed border-[#FAF7F2]/25 pt-2">
                  {activeCard.arabicNote}
                </p>
              </div>
            </button>
          </div>

          {/* Spaced Repetition Rating Bar (revealed after flipping) */}
          {flipped ? (
            <div className="border-[1.5px] border-[#1C1917] bg-[#F3ECE6] p-3 space-y-2">
              <p dir="rtl" className="font-arabic text-xs font-bold text-center text-[#1C1917]">
                ما مدى سهولة تذكرك لمعناها؟ (سيتم جدولة المراجعة تلقائياً)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {RATING_BUTTONS.map((btn) => {
                  const preview = scheduleWordReview(activeSrs, btn.rating);
                  return (
                    <button
                      key={btn.rating}
                      type="button"
                      onClick={() => handleRate(btn.rating)}
                      className={`min-h-[48px] px-2 py-1.5 border-[1.5px] flex flex-col items-center justify-center transition-colors cursor-pointer ${btn.classes}`}
                    >
                      <span className="font-arabic text-xs font-bold leading-tight">{btn.labelAr}</span>
                      <span className="font-mono-meta text-[9px] uppercase tracking-[0.04em] opacity-80 tabular-nums">
                        {btn.labelEn} · {formatIntervalLabel(preview.intervalDays)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label="Previous flashcard"
                className="min-h-[44px] min-w-[44px] border-[1.5px] border-[#1C1917] bg-[#FAF7F2] text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF7F2] flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => speakEnglishWord(activeCard.word)}
                  aria-label={`Pronounce ${activeCard.word}`}
                  className="min-h-[44px] min-w-[44px] border-[1.5px] border-[#1C1917] bg-[#FAF7F2] text-[#1C1917] hover:bg-[#E8DFD5] flex items-center justify-center cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onToggleLearned(activeCard.id)}
                  className={`min-h-[44px] px-4 border-[1.5px] border-[#1C1917] font-mono-meta text-[11px] uppercase tracking-[0.06em] font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    isLearned
                      ? 'bg-[#2F3E46] text-[#FAF7F2]'
                      : 'bg-[#1C1917] text-[#FAF7F2] hover:bg-[#8E1616] hover:border-[#8E1616]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>{isLearned ? 'Learned' : 'I Know This'}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label="Next flashcard"
                className="min-h-[44px] min-w-[44px] border-[1.5px] border-[#1C1917] bg-[#FAF7F2] text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF7F2] flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
