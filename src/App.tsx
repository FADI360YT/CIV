import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  BookOpen,
  Clock3,
  BookMarked,
  BarChart3,
  ArrowRight,
  CheckCircle2,
  Languages,
  Search,
} from 'lucide-react';
import { LESSONS, getLessonById } from './data/curriculum';
import { GLOSSARY_TERMS, GLOSSARY_MAP } from './data/glossary';
import { getBundledLessonImage } from './data/lessonImages';
import type { ProgressState, QuizQuestion, ReviewRating } from './types/curriculum';
import {
  EMPTY_PROGRESS,
  loadProgress,
  saveProgress,
  getLectureSectionProgress,
  computeLectureMastery,
  computeProgressSummary,
  scheduleWordReview,
  searchLectures,
} from './utils/studyLogic';
import { LessonReader } from './components/LessonReader';
import { MasterTimeline } from './components/MasterTimeline';
import { GlossaryView } from './components/GlossaryView';
import { ProgressView } from './components/ProgressView';
import { WordDrawer } from './components/WordDrawer';

type ViewMode = 'lessons' | 'lesson' | 'timeline' | 'glossary' | 'progress';

export default function App() {
  const [view, setView] = useState<ViewMode>('lessons');
  const [activeLessonId, setActiveLessonId] = useState<number>(1);
  const [activeLessonTab, setActiveLessonTab] = useState<'read' | 'flashcards' | 'quiz'>('read');
  const [focusSectionId, setFocusSectionId] = useState<string | null>(null);
  const [glossaryInitialTab, setGlossaryInitialTab] = useState<'list' | 'flashcards'>('list');
  const [lectureSearch, setLectureSearch] = useState('');
  const [activeTermId, setActiveTermId] = useState<string | null>(null);
  const [expandedArabicByLesson, setExpandedArabicByLesson] = useState<
    Record<number, Record<string, boolean>>
  >({});
  const [progress, setProgress] = useState<ProgressState>(() => {
    if (typeof window === 'undefined') return EMPTY_PROGRESS;
    return loadProgress();
  });

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const openLesson = useCallback(
    (
      id: number,
      tab: 'read' | 'flashcards' | 'quiz' = 'read',
      sectionId: string | null = null
    ) => {
      setActiveLessonId(id);
      setActiveLessonTab(tab);
      setFocusSectionId(sectionId);
      setView('lesson');
      setProgress((prev) => ({ ...prev, lastLessonId: id }));
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const openDueReview = useCallback(() => {
    setGlossaryInitialTab('flashcards');
    setView('glossary');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleLearned = useCallback((termId: string) => {
    setProgress((prev) => {
      const exists = prev.learnedWords.includes(termId);
      return {
        ...prev,
        learnedWords: exists
          ? prev.learnedWords.filter((id) => id !== termId)
          : [...prev.learnedWords, termId],
      };
    });
  }, []);

  const handleRateWord = useCallback((termId: string, rating: ReviewRating) => {
    const now = Date.now();
    setProgress((prev) => {
      const nextEntry = scheduleWordReview(prev.srsState[termId], rating, now);
      const isStrong = rating === 'easy' || rating === 'mastered';
      const nextLearned = isStrong
        ? Array.from(new Set([...prev.learnedWords, termId]))
        : rating === 'hard'
          ? prev.learnedWords.filter((id) => id !== termId)
          : prev.learnedWords;
      return {
        ...prev,
        learnedWords: nextLearned,
        srsState: { ...prev.srsState, [termId]: nextEntry },
        lastReviewedAt: now,
      };
    });
  }, []);

  // Fixed sync bug: unmarking a section now cleanly removes the lesson from completedLessons
  const handleToggleSectionComplete = useCallback((lessonId: number, sectionId: string) => {
    const key = `${lessonId}:${sectionId}`;
    setProgress((prev) => {
      const nextValue = !prev.completedSections[key];
      const nextSections = { ...prev.completedSections, [key]: nextValue };
      const lesson = getLessonById(lessonId);
      const allRead = Boolean(
        lesson && lesson.sections.every((s) => Boolean(nextSections[`${lessonId}:${s.id}`]))
      );
      let completedLessons = prev.completedLessons;
      if (allRead && !completedLessons.includes(lessonId)) {
        completedLessons = [...completedLessons, lessonId];
      } else if (!allRead && completedLessons.includes(lessonId)) {
        completedLessons = completedLessons.filter((id) => id !== lessonId);
      }
      return { ...prev, completedSections: nextSections, completedLessons };
    });
  }, []);

  const handleSectionCheckResult = useCallback(
    (lessonId: number, sectionId: string, passed: boolean) => {
      const key = `${lessonId}:${sectionId}`;
      setProgress((prev) => ({
        ...prev,
        sectionChecks: { ...prev.sectionChecks, [key]: passed },
        lastReviewedAt: Date.now(),
      }));
    },
    []
  );

  const handleToggleStudyStep = useCallback((lessonId: number, stepId: string) => {
    setProgress((prev) => {
      const curr = prev.studyPathSteps[lessonId] ?? [];
      const next = curr.includes(stepId) ? curr : [...curr, stepId];
      return {
        ...prev,
        studyPathSteps: { ...prev.studyPathSteps, [lessonId]: next },
      };
    });
  }, []);

  const handleChangeFontScale = useCallback((fontScale: 'sm' | 'md' | 'lg') => {
    setProgress((prev) => ({ ...prev, fontScale }));
  }, []);

  const handleMarkLessonComplete = useCallback((lessonId: number) => {
    setProgress((prev) => {
      const lesson = getLessonById(lessonId);
      const isDone = prev.completedLessons.includes(lessonId);
      const nextSections = { ...prev.completedSections };
      if (lesson && !isDone) {
        for (const s of lesson.sections) {
          nextSections[`${lessonId}:${s.id}`] = true;
        }
      }
      return {
        ...prev,
        completedSections: nextSections,
        completedLessons: isDone
          ? prev.completedLessons.filter((id) => id !== lessonId)
          : [...prev.completedLessons, lessonId],
      };
    });
  }, []);

  const handleCompleteQuiz = useCallback(
    (lessonId: number, score: number, total: number, missedQuestions: QuizQuestion[]) => {
      const now = Date.now();
      setProgress((prev) => {
        const existing = prev.quizScores[lessonId];
        const bestScore = existing ? Math.max(existing.bestScore, score) : score;
        const attempts = (existing?.attempts ?? 0) + 1;

        // Clear previously missed questions from this lesson that were answered correctly now
        const missedIdSet = new Set(missedQuestions.map((q) => q.id));
        const nextMissed = { ...prev.missedQuestions };
        for (const key of Object.keys(nextMissed)) {
          if (nextMissed[key].lessonId === lessonId && !missedIdSet.has(key)) {
            delete nextMissed[key];
          }
        }
        // Increment misses for wrong answers
        for (const q of missedQuestions) {
          const prevRec = nextMissed[q.id];
          nextMissed[q.id] = {
            questionId: q.id,
            lessonId,
            sectionId: q.sectionId,
            question: q.question,
            questionAr: q.questionAr,
            misses: (prevRec?.misses ?? 0) + 1,
            lastMissed: now,
          };
        }

        return {
          ...prev,
          quizScores: {
            ...prev.quizScores,
            [lessonId]: { bestScore, total, attempts, lastAttemptAt: now },
          },
          missedQuestions: nextMissed,
          lastReviewedAt: now,
        };
      });
    },
    []
  );

  const handleImportProgress = useCallback((next: ProgressState) => {
    setProgress(next);
  }, []);

  const handleResetProgress = useCallback(() => {
    setProgress(EMPTY_PROGRESS);
  }, []);

  const activeLesson = getLessonById(activeLessonId) ?? LESSONS[0];
  const activeLessonExpanded = expandedArabicByLesson[activeLesson.id] ?? {};
  const allArabicShown =
    activeLesson.sections.length > 0 &&
    activeLesson.sections.every((s) => Boolean(activeLessonExpanded[s.id]));

  const handleToggleSectionArabic = useCallback(
    (sectionId: string) => {
      setExpandedArabicByLesson((prev) => {
        const curr = prev[activeLesson.id] ?? {};
        return {
          ...prev,
          [activeLesson.id]: {
            ...curr,
            [sectionId]: !curr[sectionId],
          },
        };
      });
    },
    [activeLesson.id]
  );

  const handleToggleAllArabic = useCallback(() => {
    setExpandedArabicByLesson((prev) => {
      if (allArabicShown) {
        return { ...prev, [activeLesson.id]: {} };
      }
      const next: Record<string, boolean> = {};
      for (const s of activeLesson.sections) next[s.id] = true;
      return { ...prev, [activeLesson.id]: next };
    });
  }, [activeLesson.id, activeLesson.sections, allArabicShown]);

  const handleHideAllArabic = useCallback(() => {
    setExpandedArabicByLesson((prev) => ({ ...prev, [activeLesson.id]: {} }));
  }, [activeLesson.id]);

  const searchHits = useMemo(
    () => searchLectures(LESSONS, lectureSearch),
    [lectureSearch]
  );

  const activeTerm = activeTermId ? GLOSSARY_MAP[activeTermId] ?? null : null;
  const summary = computeProgressSummary(
    LESSONS,
    GLOSSARY_TERMS.length,
    progress,
    GLOSSARY_TERMS
  );

  const navItems: {
    id: Exclude<ViewMode, 'lesson'>;
    label: string;
    icon: typeof BookOpen;
  }[] = [
    { id: 'lessons', label: 'Lessons', icon: BookOpen },
    { id: 'timeline', label: 'Timeline', icon: Clock3 },
    { id: 'glossary', label: 'Glossary', icon: BookMarked },
    { id: 'progress', label: 'Progress', icon: BarChart3 },
  ];

  const isDesktopDesk = view === 'lesson';

  return (
    <div
      className={`min-h-screen flex flex-col bg-[#F5EFEB] text-[#1C1917] ${
        isDesktopDesk ? 'lg:h-screen lg:overflow-hidden' : ''
      }`}
    >
      {/* DESKTOP BROADSHEET MASTHEAD */}
      <header className="hidden md:flex flex-col bg-[#F5EFEB] double-rule-b px-6 lg:px-8 pt-2.5 pb-1.5 gap-1.5 shrink-0 z-30">
        <div className="flex items-center justify-between font-mono-meta text-[10px] tracking-[0.14em] uppercase border-b border-[#1C1917] pb-1 text-[#26211E]">
          <span>Dispatch No. 104 · Vol. IV</span>
          <span>Published for Civilisation Scholars</span>
          <span>Academic Edition</span>
        </div>

        <div className="grid grid-cols-[1fr_auto_1fr] items-center py-0.5 gap-4">
          <div className="font-mono-meta text-[10px] uppercase tracking-[0.09em] border-l-2 border-[#8E1616] pl-2.5 leading-snug text-[#1C1917]">
            <div>Special Academic Gazette</div>
            <div className="text-[#8E1616] font-bold">
              {view === 'lesson'
                ? `${activeLesson.code} · ${activeLesson.eraLabel}`
                : view === 'timeline'
                  ? 'Chronological Archive'
                  : view === 'glossary'
                    ? `Bilingual Lexicon · ${GLOSSARY_TERMS.length} Terms`
                    : view === 'progress'
                      ? `Mastery ${summary.overallMasteryPercent}%`
                      : 'Seven Lecture Index'}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setView('lessons')}
            className="font-display font-extrabold text-[2.4rem] lg:text-[3rem] tracking-[-0.04em] leading-[0.88] uppercase text-center text-[#1C1917] hover:text-[#8E1616] transition-colors cursor-pointer whitespace-nowrap"
          >
            Britain Unfolded
          </button>

          <div className="flex justify-end items-center gap-2">
            {view === 'lesson' && (
              <button
                type="button"
                onClick={handleToggleAllArabic}
                aria-pressed={allArabicShown}
                className={`min-h-[32px] px-3 border-[1.5px] border-[#1C1917] font-arabic text-[11.5px] font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                  allArabicShown
                    ? 'bg-[#8E1616] text-[#FAF7F2] border-[#8E1616]'
                    : 'bg-transparent text-[#1C1917] hover:bg-[#E8DFD5]'
                }`}
              >
                <Languages className="w-3.5 h-3.5 shrink-0" />
                <span>
                  {allArabicShown ? 'إخفاء الترجمة' : 'إظهار الترجمة للدرس كله'}
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => openLesson(progress.lastLessonId ?? 1, 'quiz')}
              className="min-h-[32px] px-3.5 border-[1.5px] border-[#1C1917] bg-[#1C1917] text-[#F5EFEB] font-mono-meta text-[10px] tracking-[0.08em] uppercase font-bold hover:bg-[#8E1616] hover:border-[#8E1616] transition-colors whitespace-nowrap cursor-pointer"
            >
              Quick Quiz
            </button>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-b border-[#1C1917] py-1 font-mono-meta text-[10.5px] tracking-[0.1em] uppercase">
          <nav className="flex items-center gap-5" aria-label="Primary navigation">
            {navItems.map((item) => {
              const active =
                view === item.id || (view === 'lesson' && item.id === 'lessons');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    if (item.id === 'glossary') setGlossaryInitialTab('list');
                    setView(item.id);
                  }}
                  className={`py-0.5 transition-colors whitespace-nowrap cursor-pointer ${
                    active
                      ? 'text-[#8E1616] font-bold underline decoration-2 underline-offset-4'
                      : 'text-[#1C1917] hover:text-[#8E1616]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <span className="text-[9.5px] text-[#5A524B] tabular-nums hidden lg:inline">
            Due Cards: {summary.dueWordsCount} · Mastery: {summary.overallMasteryPercent}% · {summary.lessonsCompleted}/7 Done
          </span>
        </div>
      </header>

      {/* MOBILE COMPACT STICKY HEADER (52px) */}
      <header className="md:hidden sticky top-0 z-30 h-[52px] bg-[#F5EFEB] border-b-2 border-[#1C1917] px-4 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setView('lessons')}
          className="font-display text-[1.2rem] font-extrabold uppercase tracking-[-0.03em] text-[#1C1917] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Britain Unfolded
        </button>

        <button
          type="button"
          onClick={() => openLesson(progress.lastLessonId ?? 1, 'quiz')}
          className="min-h-[34px] px-3 border-[1.5px] border-[#1C1917] bg-[#1C1917] text-[#F5EFEB] font-mono-meta text-[10px] uppercase tracking-[0.06em] font-bold whitespace-nowrap shrink-0 cursor-pointer"
        >
          Quick Quiz
        </button>
      </header>

      {/* MAIN CONTENT */}
      <main
        className={`flex-1 w-full pb-20 md:pb-0 ${
          isDesktopDesk
            ? 'lg:flex lg:flex-col lg:min-h-0 lg:overflow-hidden'
            : 'max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-9 md:pb-12'
        }`}
      >
        {view === 'lessons' && (
          <div className="space-y-9">
            {/* FRONT-PAGE BROADSHEET HERO */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch pb-8 border-b-[3.5px] border-double border-[#1C1917]">
              <div className="lg:col-span-7 flex flex-col justify-between gap-4">
                <div className="space-y-3.5">
                  <p className="font-mono-meta text-[10.5px] uppercase tracking-[0.1em] text-[#8E1616] font-bold">
                    7 Interactive Lectures · Spaced Review · Active Recall
                  </p>
                  <h1 className="font-display text-[2.2rem] sm:text-[3.1rem] font-extrabold text-[#1C1917] leading-[1.03] tracking-[-0.03em] [text-wrap:balance]">
                    Understand British history clearly, step by step.
                  </h1>
                  <p className="text-[15.5px] sm:text-[17px] text-[#26211E] leading-[1.6] max-w-[62ch]">
                    Concise dispatches linked directly to all 7 original PDFs, with spaced-repetition vocabulary cards, varied mastery quizzes, and guided 6-step study paths.
                  </p>
                  <p
                    dir="rtl"
                    className="font-arabic text-sm sm:text-[15px] text-[#1C1917] text-right bg-[#F3ECE6] border-[1.5px] border-[#1C1917] border-r-4 border-r-[#8E1616] px-4 py-3 max-w-[62ch]"
                  >
                    منظومة تعلم ومراجعة متكاملة للمحاضرات السبع: مسار مذاكرة موجّه، مراجعة متباعدة للكلمات، اختبارات متنوعة، وروابط مباشرة للملفات الأصلية.
                  </p>
                </div>

                <div className="pt-1 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openLesson(progress.lastLessonId ?? 1, 'read')}
                    className="min-h-[46px] px-6 border-[1.5px] border-[#1C1917] bg-[#1C1917] text-[#F5EFEB] font-mono-meta text-[11px] uppercase tracking-[0.08em] font-bold hover:bg-[#8E1616] hover:border-[#8E1616] flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>
                      {progress.lastLessonId
                        ? `Continue Lecture ${progress.lastLessonId}`
                        : 'Start Lecture 1'}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={openDueReview}
                    className="min-h-[46px] px-5 border-[1.5px] border-[#8E1616] bg-[#FAF7F2] text-[#8E1616] font-mono-meta text-[11px] uppercase tracking-[0.08em] font-bold hover:bg-[#8E1616] hover:text-[#FAF7F2] transition-colors whitespace-nowrap cursor-pointer tabular-nums"
                  >
                    Review Due ({summary.dueWordsCount})
                  </button>
                </div>
              </div>

              {/* Front-Page Ledger Box: How to Study */}
              <div className="lg:col-span-5 border-[1.5px] border-[#1C1917] bg-[#FAF7F2] p-5 flex flex-col justify-between gap-4 plate-shadow">
                <div className="flex items-baseline justify-between border-b-2 border-[#1C1917] pb-2">
                  <h2 className="font-display text-xl font-extrabold uppercase tracking-[0.02em] text-[#1C1917]">
                    How to Study
                  </h2>
                  <span className="font-mono-meta text-[10px] uppercase tracking-[0.06em] text-[#8E1616] font-bold tabular-nums">
                    Mastery {summary.overallMasteryPercent}%
                  </span>
                </div>

                <ol className="divide-y divide-dashed divide-[#1C1917]/30 flex-1 flex flex-col justify-between">
                  <li className="py-2.5 first:pt-0 flex items-start gap-3">
                    <span className="font-mono-meta text-[11px] font-bold bg-[#1C1917] text-[#FAF7F2] w-6 h-6 flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      01
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-[15px] font-bold text-[#1C1917]">
                        Follow the 6-step Study Path
                      </p>
                      <p dir="rtl" className="font-arabic text-xs text-[#5A524B] text-right">
                        معاينة ← قراءة ← استرجاع ← مخطط ← اختبار ← مراجعة
                      </p>
                    </div>
                  </li>
                  <li className="py-2.5 flex items-start gap-3">
                    <span className="font-mono-meta text-[11px] font-bold bg-[#1C1917] text-[#FAF7F2] w-6 h-6 flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      02
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-[15px] font-bold text-[#1C1917]">
                        Rate flashcards by recall difficulty
                      </p>
                      <p dir="rtl" className="font-arabic text-xs text-[#5A524B] text-right">
                        صعبة، متوسطة، سهلة، سهلة جداً لجدولة المراجعة
                      </p>
                    </div>
                  </li>
                  <li className="py-2.5 last:pb-0 flex items-start gap-3">
                    <span className="font-mono-meta text-[11px] font-bold bg-[#1C1917] text-[#FAF7F2] w-6 h-6 flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      03
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-display text-[15px] font-bold text-[#1C1917]">
                        Pass mini-checks &amp; Exam Mode
                      </p>
                      <p dir="rtl" className="font-arabic text-xs text-[#5A524B] text-right">
                        أسئلة لكل قسم مع وضع امتحان إنجليزي بدون ترجمة
                      </p>
                    </div>
                  </li>
                </ol>

                <div className="pt-2 border-t border-[#1C1917] flex items-center justify-between font-mono-meta text-[9.5px] uppercase tracking-[0.08em] text-[#5A524B] tabular-nums">
                  <span>{summary.dueWordsCount} due cards</span>
                  <span>{summary.missedCount} missed to revisit</span>
                </div>
              </div>
            </section>

            {/* GLOBAL LECTURE SEARCH */}
            <section className="space-y-3" aria-label="Search across all lectures">
              <div className="relative">
                <label htmlFor="global-lecture-search" className="sr-only">
                  Search inside all 7 lectures (English or Arabic)
                </label>
                <Search className="w-4 h-4 text-[#5A524B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="global-lecture-search"
                  type="search"
                  value={lectureSearch}
                  onChange={(e) => setLectureSearch(e.target.value)}
                  placeholder="Search inside all 7 lectures (e.g. Domesday, Boudicca, الأرمادا, 1534)..."
                  className="w-full min-h-[46px] pl-10 pr-4 bg-[#FAF7F2] border-[1.5px] border-[#1C1917] text-sm text-[#1C1917] placeholder:text-[#7A7169] focus:border-[#8E1616] focus:outline-none"
                />
              </div>
              {lectureSearch.trim().length >= 2 && (
                <div className="border-[1.5px] border-[#1C1917] bg-[#FAF7F2] divide-y divide-dashed divide-[#1C1917]/30 max-h-[300px] overflow-y-auto">
                  {searchHits.length === 0 ? (
                    <p className="p-4 text-sm italic text-[#5A524B]">
                      No sections match “{lectureSearch}”.
                    </p>
                  ) : (
                    searchHits.map((hit) => (
                      <button
                        key={`${hit.lessonId}:${hit.sectionId}`}
                        type="button"
                        onClick={() => {
                          setLectureSearch('');
                          openLesson(hit.lessonId, 'read', hit.sectionId);
                        }}
                        className="w-full text-left p-3.5 hover:bg-[#F3ECE6] transition-colors cursor-pointer space-y-1"
                      >
                        <p className="font-mono-meta text-[9.5px] uppercase tracking-[0.08em] text-[#8E1616] font-bold">
                          {hit.lessonCode} · {hit.sectionHeading}
                        </p>
                        <p
                          dir={hit.isArabic ? 'rtl' : 'ltr'}
                          className={`text-xs text-[#26211E] leading-relaxed ${
                            hit.isArabic ? 'font-arabic text-right' : ''
                          }`}
                        >
                          {hit.snippet}
                        </p>
                      </button>
                    ))
                  )}
                </div>
              )}
            </section>

            {/* 7 LECTURES BROADSHEET INDEX GRID */}
            <section aria-labelledby="lectures-heading" className="space-y-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-[#1C1917]">
                <h2
                  id="lectures-heading"
                  className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-[-0.02em] text-[#1C1917]"
                >
                  All Seven Lectures
                </h2>
                <span className="font-mono-meta text-[10px] uppercase tracking-[0.09em] text-[#5A524B] tabular-nums">
                  Edition Index · 01 — 07
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {LESSONS.map((lesson) => {
                  const isDone = progress.completedLessons.includes(lesson.id);
                  const sec = getLectureSectionProgress(lesson, progress.completedSections);
                  const quiz = progress.quizScores[lesson.id];
                  const vocabIds = GLOSSARY_TERMS.filter((t) => t.lessonId === lesson.id).map((t) => t.id);
                  const mastery = computeLectureMastery(lesson, vocabIds, progress);
                  const cardImg = lesson.image
                    ? getBundledLessonImage(lesson.id, lesson.image.src)
                    : undefined;

                  return (
                    <button
                      key={lesson.id}
                      type="button"
                      onClick={() => openLesson(lesson.id, 'read')}
                      className="group text-left bg-[#FAF7F2] border-[1.5px] border-[#1C1917] flex flex-col hover:border-[#8E1616] transition-colors cursor-pointer plate-shadow"
                    >
                      {cardImg && lesson.image ? (
                        <div className="aspect-[16/9] w-full overflow-hidden bg-[#E8E2D8] border-b-[1.5px] border-[#1C1917]">
                          <img
                            src={cardImg}
                            alt={lesson.image.alt}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] sepia-[0.12] contrast-[1.04] ${
                              lesson.image.cropScale ? 'scale-[1.06]' : ''
                            }`}
                          />
                        </div>
                      ) : (
                        <div className="aspect-[16/9] w-full bg-[#E8E2D8] border-b-[1.5px] border-[#1C1917] relative overflow-hidden flex items-center justify-center">
                          <svg viewBox="0 0 320 180" className="w-full h-full" aria-hidden="true">
                            <g stroke="#1C1917" strokeWidth="0.6" opacity="0.18">
                              <line x1="0" y1="45" x2="320" y2="45" />
                              <line x1="0" y1="90" x2="320" y2="90" />
                              <line x1="0" y1="135" x2="320" y2="135" />
                              <line x1="80" y1="0" x2="80" y2="180" />
                              <line x1="160" y1="0" x2="160" y2="180" />
                              <line x1="240" y1="0" x2="240" y2="180" />
                            </g>
                            <ellipse
                              cx="185"
                              cy="95"
                              rx="92"
                              ry="70"
                              fill="none"
                              stroke="#1C1917"
                              strokeWidth="0.9"
                              strokeDasharray="3 4"
                              opacity="0.35"
                            />
                            <circle cx="176" cy="24" r="3" fill="#1C1917" />
                            <circle cx="185" cy="18" r="2.2" fill="#1C1917" />
                            <circle cx="212" cy="19" r="2.8" fill="#1C1917" />
                            <path
                              d="M174 30 L204 28 L216 46 L208 62 L214 72 L194 82 L176 78 L168 62 L172 42 Z"
                              fill="#2F3E46"
                              stroke="#1C1917"
                              strokeWidth="1.5"
                            />
                            <path
                              d="M176 78 L194 82 L214 72 L228 96 L238 118 L248 134 L238 154 L208 160 L176 164 L162 156 L176 142 L182 124 L178 100 Z"
                              fill="#2F3E46"
                              stroke="#1C1917"
                              strokeWidth="1.5"
                            />
                            <path
                              d="M178 100 L182 124 L176 142 L156 142 L152 124 L160 106 Z"
                              fill="#4A5D66"
                              stroke="#1C1917"
                              strokeWidth="1.5"
                            />
                            <path
                              d="M132 82 L148 78 L154 92 L144 102 L128 98 Z"
                              fill="#8E1616"
                              stroke="#1C1917"
                              strokeWidth="1.5"
                            />
                            <path
                              d="M128 98 L144 102 L148 122 L136 140 L106 146 L96 128 L104 102 L116 86 Z"
                              fill="#3E6259"
                              stroke="#1C1917"
                              strokeWidth="1.5"
                            />
                            <circle cx="222" cy="144" r="3" fill="#F4C95D" />
                            <circle cx="198" cy="70" r="2.4" fill="#F4C95D" />
                            <circle cx="138" cy="120" r="2.4" fill="#F4C95D" />
                            <g
                              transform="translate(46, 54)"
                              stroke="#1C1917"
                              strokeWidth="1.1"
                              fill="none"
                              opacity="0.7"
                            >
                              <circle cx="0" cy="0" r="14" />
                              <path d="M0 -18 L0 18 M-18 0 L18 0" />
                              <polygon points="0,-16 3,-3 -3,-3" fill="#8E1616" stroke="none" />
                              <text
                                x="0"
                                y="-21"
                                textAnchor="middle"
                                fontSize="8"
                                fontWeight="700"
                                fill="#1C1917"
                                stroke="none"
                                fontFamily="Space Mono, monospace"
                              >
                                N
                              </text>
                            </g>
                            <text
                              x="18"
                              y="138"
                              fontSize="13"
                              fontWeight="800"
                              fill="#1C1917"
                              fontFamily="Newsreader, Georgia, serif"
                            >
                              British Isles
                            </text>
                            <text
                              x="18"
                              y="153"
                              fontSize="7.5"
                              fontWeight="700"
                              fill="#5A524B"
                              fontFamily="Space Mono, monospace"
                            >
                              UK · GREAT BRITAIN · IRELAND
                            </text>
                          </svg>
                        </div>
                      )}

                      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4 w-full">
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2 font-mono-meta text-[9.5px] uppercase tracking-[0.07em] text-[#5A524B] tabular-nums">
                            <span>
                              {lesson.code} · {lesson.eraLabel}
                            </span>
                            {isDone ? (
                              <span className="text-[#3E6259] font-bold flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Done
                              </span>
                            ) : (
                              <span className="text-[#8E1616] font-bold">
                                {mastery}%
                              </span>
                            )}
                          </div>
                          <h3 className="font-display text-[1.2rem] font-extrabold text-[#1C1917] leading-snug group-hover:text-[#8E1616] transition-colors">
                            {lesson.title}
                          </h3>
                          <p dir="rtl" className="font-arabic text-[13.5px] font-bold text-[#8E1616] text-right">
                            {lesson.titleAr}
                          </p>
                          <p className="text-[13px] text-[#26211E] leading-relaxed line-clamp-2">
                            {lesson.summaryEn}
                          </p>
                        </div>

                        <div className="pt-2.5 border-t border-dashed border-[#1C1917]/30 flex items-center justify-between font-mono-meta text-[9.5px] uppercase tracking-[0.06em] text-[#5A524B] tabular-nums">
                          <span>
                            {sec.done}/{sec.total} parts
                            {quiz ? ` · Quiz ${quiz.bestScore}/${quiz.total}` : ` · ${lesson.quiz.length} Qs`}
                          </span>
                          <span className="font-bold text-[#1C1917] group-hover:text-[#8E1616] flex items-center gap-1">
                            Read <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}

                {/* Symmetrical 2-column Archive Reference Desk card on desktop */}
                <div className="md:col-span-1 lg:col-span-2 bg-[#F3ECE6] border-[1.5px] border-[#1C1917] p-5 sm:p-7 flex flex-col justify-between gap-6 plate-shadow">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b-2 border-[#1C1917]">
                      <span className="font-mono-meta text-[10px] uppercase tracking-[0.12em] text-[#8E1616] font-bold">
                        Study Desk · Reference Editions
                      </span>
                      <span className="font-mono-meta text-[10px] uppercase tracking-[0.08em] text-[#5A524B] tabular-nums">
                        700 BC — 1922
                      </span>
                    </div>
                    <h3 className="font-display text-2xl sm:text-[2rem] font-extrabold text-[#1C1917] leading-[1.08] tracking-[-0.01em]">
                      Revision Tools Across All Seven Lectures
                    </h3>
                    <p className="text-[14.5px] text-[#26211E] leading-relaxed max-w-[58ch]">
                      Connect every date from the Celts to the modern UK, review {summary.dueWordsCount} due vocabulary cards with spaced repetition, or export a backup of your mastery ledger.
                    </p>
                    <p dir="rtl" className="font-arabic text-sm text-[#8E1616] text-right max-w-[58ch]">
                      أدوات المراجعة السريعة لجميع المحاضرات: الخط الزمني الشامل، المراجعة المتباعدة للبطاقات، وسجل الإتقان والنسخ الاحتياطي.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <button
                      type="button"
                      onClick={() => setView('timeline')}
                      className="text-left p-3.5 border-[1.5px] border-[#1C1917] bg-[#FAF7F2] hover:bg-[#1C1917] hover:text-[#FAF7F2] transition-colors cursor-pointer group flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <Clock3 className="w-4 h-4 text-[#8E1616] group-hover:text-[#FAF7F2]" />
                        <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
                      </div>
                      <div>
                        <p className="font-display text-base font-bold leading-tight">
                          Master Timeline
                        </p>
                        <p dir="rtl" className="font-arabic text-[11px] opacity-80 text-right">
                          الخط الزمني الشامل
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={openDueReview}
                      className="text-left p-3.5 border-[1.5px] border-[#1C1917] bg-[#FAF7F2] hover:bg-[#1C1917] hover:text-[#FAF7F2] transition-colors cursor-pointer group flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <BookMarked className="w-4 h-4 text-[#8E1616] group-hover:text-[#FAF7F2]" />
                        <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
                      </div>
                      <div>
                        <p className="font-display text-base font-bold leading-tight tabular-nums">
                          Review ({summary.dueWordsCount} due)
                        </p>
                        <p dir="rtl" className="font-arabic text-[11px] opacity-80 text-right">
                          بطاقات المراجعة المتباعدة
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setView('progress')}
                      className="text-left p-3.5 border-[1.5px] border-[#1C1917] bg-[#FAF7F2] hover:bg-[#1C1917] hover:text-[#FAF7F2] transition-colors cursor-pointer group flex flex-col justify-between gap-2"
                    >
                      <div className="flex items-center justify-between">
                        <BarChart3 className="w-4 h-4 text-[#8E1616] group-hover:text-[#FAF7F2]" />
                        <ArrowRight className="w-3.5 h-3.5 opacity-60 group-hover:opacity-100" />
                      </div>
                      <div>
                        <p className="font-display text-base font-bold leading-tight tabular-nums">
                          Mastery ({summary.overallMasteryPercent}%)
                        </p>
                        <p dir="rtl" className="font-arabic text-[11px] opacity-80 text-right">
                          تقدّمك والنسخ الاحتياطي
                        </p>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {view === 'lesson' && (
          <LessonReader
            lesson={activeLesson}
            initialTab={activeLessonTab}
            focusSectionId={focusSectionId}
            progress={progress}
            activeTermId={activeTermId}
            expandedArabic={activeLessonExpanded}
            allArabicShown={allArabicShown}
            onToggleSectionArabic={handleToggleSectionArabic}
            onToggleAllArabic={handleToggleAllArabic}
            onHideAllArabic={handleHideAllArabic}
            onSelectTerm={(termId) => setActiveTermId(termId)}
            onToggleLearned={handleToggleLearned}
            onRateWord={handleRateWord}
            onToggleSectionComplete={handleToggleSectionComplete}
            onSectionCheckResult={handleSectionCheckResult}
            onToggleStudyStep={handleToggleStudyStep}
            onChangeFontScale={handleChangeFontScale}
            onMarkLessonComplete={handleMarkLessonComplete}
            onCompleteQuiz={handleCompleteQuiz}
            onNavigateLesson={(id) => openLesson(id, 'read')}
            onBack={() => setView('lessons')}
          />
        )}

        {view === 'timeline' && (
          <MasterTimeline onOpenLesson={(id) => openLesson(id, 'read')} />
        )}

        {view === 'glossary' && (
          <GlossaryView
            learnedWords={progress.learnedWords}
            srsState={progress.srsState}
            onToggleLearned={handleToggleLearned}
            onRateWord={handleRateWord}
            onSelectTerm={(termId) => setActiveTermId(termId)}
            initialTab={glossaryInitialTab}
          />
        )}

        {view === 'progress' && (
          <ProgressView
            progress={progress}
            onOpenLesson={(id, tab) => openLesson(id, tab ?? 'read')}
            onOpenDueReview={openDueReview}
            onImportProgress={handleImportProgress}
            onResetProgress={handleResetProgress}
          />
        )}
      </main>

      {/* DESKTOP PRESS-WIRE FOOTER STRIP */}
      <footer className="hidden md:flex items-center justify-between h-[38px] bg-[#F5EFEB] border-t-2 border-[#1C1917] px-6 lg:px-8 font-mono-meta text-[9.5px] uppercase tracking-[0.07em] text-[#26211E] shrink-0">
        <span>Britain Unfolded · British Civilization Study Companion</span>
        <span className="hidden lg:inline text-[#5A524B]">
          Progress is stored locally · Export JSON from Progress tab
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setView('lessons')}
            className="px-2 py-0.5 border border-[#1C1917] bg-[#FAF7F2] hover:bg-[#1C1917] hover:text-[#FAF7F2] font-bold transition-colors cursor-pointer"
          >
            All Lessons
          </button>
          <button
            type="button"
            onClick={openDueReview}
            className="px-2 py-0.5 border border-[#1C1917] bg-[#FAF7F2] hover:bg-[#1C1917] hover:text-[#FAF7F2] font-bold transition-colors cursor-pointer tabular-nums"
          >
            Due Cards ({summary.dueWordsCount})
          </button>
        </div>
      </footer>

      {/* MOBILE FIXED BOTTOM NAVIGATION BAR */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-[58px] bg-[#FAF7F2] border-t-[1.5px] border-[#1C1917] grid grid-cols-4 items-center"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            view === item.id || (view === 'lesson' && item.id === 'lessons');
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id === 'glossary') setGlossaryInitialTab('list');
                setView(item.id);
              }}
              aria-current={active ? 'page' : undefined}
              className={`h-full flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer ${
                active
                  ? 'text-[#8E1616] font-bold border-t-2 border-[#8E1616] -mt-[1.5px]'
                  : 'text-[#5A524B]'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" strokeWidth={active ? 2.4 : 1.9} />
              <span className="font-mono-meta text-[9px] uppercase tracking-[0.04em] leading-tight">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Tap-to-Explain Word Drawer */}
      <WordDrawer
        term={activeTerm}
        isLearned={activeTerm ? progress.learnedWords.includes(activeTerm.id) : false}
        onToggleLearned={handleToggleLearned}
        onClose={() => setActiveTermId(null)}
      />
    </div>
  );
}
