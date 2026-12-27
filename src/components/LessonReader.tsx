import { useState, useMemo, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Languages,
  CheckCircle2,
  FileText,
  ExternalLink,
} from 'lucide-react';
import type {
  Lesson,
  ProgressState,
  QuizQuestion,
  ReviewRating,
} from '../types/curriculum';
import { GLOSSARY_TERMS } from '../data/glossary';
import { getBundledLessonImage } from '../data/lessonImages';
import { LessonImage } from './LessonImage';
import { TranslationSection } from './TranslationSection';
import { FlashcardsView } from './FlashcardsView';
import { QuizView } from './QuizView';
import {
  BritishIslesMapPlate,
  BritishIslesUnionSlider,
} from './interactives/BritishIslesExplorer';
import { RomanBritainExplorer } from './interactives/RomanBritainExplorer';
import { NordicExplorer } from './interactives/NordicExplorer';
import { HastingsBattleBoard } from './interactives/HastingsBattleBoard';
import { TudorUnionExplorer } from './interactives/TudorUnionExplorer';
import { HenryVIIIExplorer } from './interactives/HenryVIIIExplorer';
import { ElizabethExplorer } from './interactives/ElizabethExplorer';

interface LessonReaderProps {
  lesson: Lesson;
  initialTab?: 'read' | 'flashcards' | 'quiz';
  focusSectionId?: string | null;
  progress: ProgressState;
  activeTermId: string | null;
  expandedArabic: Record<string, boolean>;
  allArabicShown: boolean;
  onToggleSectionArabic: (sectionId: string) => void;
  onToggleAllArabic: () => void;
  onHideAllArabic: () => void;
  onSelectTerm: (termId: string) => void;
  onToggleLearned: (termId: string) => void;
  onRateWord: (termId: string, rating: ReviewRating) => void;
  onToggleSectionComplete: (lessonId: number, sectionId: string) => void;
  onSectionCheckResult: (lessonId: number, sectionId: string, passed: boolean) => void;
  onToggleStudyStep: (lessonId: number, stepId: string) => void;
  onChangeFontScale: (scale: 'sm' | 'md' | 'lg') => void;
  onMarkLessonComplete: (lessonId: number) => void;
  onCompleteQuiz: (
    lessonId: number,
    score: number,
    total: number,
    missedQuestions: QuizQuestion[]
  ) => void;
  onNavigateLesson: (lessonId: number) => void;
  onBack: () => void;
}

const STUDY_STEPS = [
  { id: 'preview', label: '1. Preview', ar: 'معاينة' },
  { id: 'understand', label: '2. Read', ar: 'فهم' },
  { id: 'recall', label: '3. Recall', ar: 'تذكر' },
  { id: 'visual', label: '4. Visual', ar: 'مخطط' },
  { id: 'test', label: '5. Quiz', ar: 'اختبار' },
  { id: 'schedule', label: '6. Cards', ar: 'مراجعة' },
] as const;

export function LessonReader({
  lesson,
  initialTab = 'read',
  focusSectionId,
  progress,
  activeTermId,
  expandedArabic,
  allArabicShown,
  onToggleSectionArabic,
  onToggleAllArabic,
  onHideAllArabic,
  onSelectTerm,
  onToggleLearned,
  onRateWord,
  onToggleSectionComplete,
  onSectionCheckResult,
  onToggleStudyStep,
  onChangeFontScale,
  onMarkLessonComplete,
  onCompleteQuiz,
  onNavigateLesson,
  onBack,
}: LessonReaderProps) {
  const [tab, setTab] = useState<'read' | 'flashcards' | 'quiz'>(initialTab);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, lesson.id]);

  useEffect(() => {
    if (focusSectionId && tab === 'read') {
      const timer = window.setTimeout(() => {
        const el = document.getElementById(`section-${focusSectionId}`);
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 120);
      return () => window.clearTimeout(timer);
    }
  }, [focusSectionId, tab, lesson.id]);

  const lessonVocab = useMemo(
    () => GLOSSARY_TERMS.filter((t) => t.lessonId === lesson.id),
    [lesson.id]
  );

  const isLessonComplete = progress.completedLessons.includes(lesson.id);
  const completedSteps = progress.studyPathSteps[lesson.id] ?? [];
  const bundledImg = lesson.image
    ? getBundledLessonImage(lesson.id, lesson.image.src)
    : undefined;

  const handleStudyStepClick = (stepId: (typeof STUDY_STEPS)[number]['id']) => {
    onToggleStudyStep(lesson.id, stepId);
    if (stepId === 'preview') {
      setTab('read');
    } else if (stepId === 'understand') {
      setTab('read');
      const firstId = lesson.sections[0]?.id;
      if (firstId) {
        document.getElementById(`section-${firstId}`)?.scrollIntoView({ behavior: 'smooth' });
      }
    } else if (stepId === 'recall') {
      setTab('read');
      onHideAllArabic();
    } else if (stepId === 'visual') {
      setTab('read');
      document.getElementById('interactive-plate-anchor')?.scrollIntoView({ behavior: 'smooth' });
    } else if (stepId === 'test') {
      setTab('quiz');
    } else if (stepId === 'schedule') {
      setTab('flashcards');
    }
  };

  const renderCenterInteractive = () => {
    switch (lesson.interactive) {
      case 'roman-britain':
        return <RomanBritainExplorer />;
      case 'nordic-invasions':
        return <NordicExplorer />;
      case 'hastings-1066':
        return <HastingsBattleBoard />;
      case 'henry-vii':
        return <TudorUnionExplorer />;
      case 'henry-viii':
        return <HenryVIIIExplorer />;
      case 'elizabeth-i':
        return <ElizabethExplorer />;
      default:
        return null;
    }
  };

  const tabItems = [
    { id: 'read', label: 'Lesson' },
    { id: 'flashcards', label: `Cards (${lessonVocab.length})` },
    { id: 'quiz', label: `Quiz (${lesson.quiz.length})` },
  ] as const;

  const isReadMode = tab === 'read';

  return (
    <article
      className={`w-full bg-[#FAF7F2] lg:flex-1 lg:min-h-0 lg:grid ${
        isReadMode
          ? 'lg:grid-cols-[330px_minmax(0,1fr)_340px]'
          : 'lg:grid-cols-[330px_minmax(0,1fr)]'
      }`}
    >
      {/* COLUMN 1: GAZETTE INTRO, ARABIC SUMMARY, STUDY MODE, PDF, VISUAL PLATE */}
      <aside className="bg-[#F3ECE6] border-b-[1.5px] lg:border-b-0 lg:border-r border-[#1C1917] p-4 sm:p-5 lg:overflow-y-auto space-y-4">
        <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[#1C1917]/25">
          <button
            type="button"
            onClick={onBack}
            className="min-h-[36px] px-2 -ml-2 font-mono-meta text-[10.5px] uppercase tracking-[0.08em] font-bold text-[#1C1917] hover:text-[#8E1616] flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Lessons</span>
          </button>

          <button
            type="button"
            onClick={onToggleAllArabic}
            aria-pressed={allArabicShown}
            className={`md:hidden min-h-[36px] px-2.5 border-[1.5px] border-[#1C1917] font-arabic text-[11px] font-bold flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
              allArabicShown
                ? 'bg-[#1C1917] text-[#F5EFEB]'
                : 'bg-[#FAF7F2] text-[#1C1917] hover:bg-[#E8DFD5]'
            }`}
          >
            <Languages className="w-3.5 h-3.5 shrink-0" />
            <span>{allArabicShown ? 'إخفاء الترجمة' : 'ترجمة الدرس'}</span>
          </button>
        </div>

        <header className="space-y-2">
          <p className="font-mono-meta text-[10px] uppercase tracking-[0.09em] text-[#5A524B] tabular-nums">
            {lesson.code} · {lesson.eraLabel} · {lesson.readMinutes} min read
          </p>
          <h1 className="font-display text-[1.8rem] sm:text-[1.95rem] font-extrabold text-[#1C1917] leading-[1.06] tracking-[-0.02em] [text-wrap:balance]">
            {lesson.title}
          </h1>
          <p
            dir="rtl"
            className="font-arabic text-[1rem] font-bold text-[#8E1616] text-right"
          >
            {lesson.titleAr}
          </p>
          {/* Short Arabic summary box right at the top of each lecture */}
          <p
            dir="rtl"
            className="font-arabic text-xs text-[#1C1917] text-right bg-[#FAF7F2] border border-[#1C1917]/40 border-r-[3px] border-r-[#8E1616] px-2.5 py-2 leading-relaxed"
          >
            {lesson.summaryAr}
          </p>
          <p className="text-[13px] italic text-[#26211E] leading-[1.45] border-l-2 border-[#1C1917] pl-3">
            {lesson.summaryEn}
          </p>
        </header>

        {/* Sharp 3-segment mode control */}
        <div
          className="grid grid-cols-3 border-[1.5px] border-[#1C1917] bg-[#FAF7F2]"
          role="tablist"
          aria-label="Lesson study mode"
        >
          {tabItems.map((item, idx) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`min-h-[38px] lg:min-h-[34px] px-1.5 font-mono-meta text-[9.5px] uppercase tracking-[0.05em] font-bold transition-colors whitespace-nowrap cursor-pointer ${
                  idx < 2 ? 'border-r border-[#1C1917]' : ''
                } ${
                  active
                    ? 'bg-[#1C1917] text-[#FAF7F2]'
                    : 'bg-transparent text-[#1C1917] hover:bg-[#E8DFD5]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Original Lecture PDF link */}
        {lesson.pdfUrl && (
          <a
            href={lesson.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between gap-2 px-3 py-2 border-[1.5px] border-[#1C1917] bg-[#FAF7F2] hover:bg-[#1C1917] hover:text-[#FAF7F2] transition-colors group"
          >
            <span className="flex items-center gap-2 min-w-0">
              <FileText className="w-4 h-4 text-[#8E1616] group-hover:text-[#FAF7F2] shrink-0" />
              <span className="min-w-0">
                <span className="block font-mono-meta text-[10px] font-bold uppercase tracking-[0.06em]">
                  Original Lecture PDF
                </span>
                <span className="block text-[10px] opacity-70 tabular-nums">
                  {lesson.pdfPages ?? 3} pages · Open source file
                </span>
              </span>
            </span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-70" />
          </a>
        )}

        {/* Font size controls */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <span className="font-mono-meta text-[9.5px] uppercase tracking-[0.08em] text-[#5A524B]">
            Text Size
          </span>
          <div className="flex border border-[#1C1917] bg-[#FAF7F2]">
            {(
              [
                { id: 'sm', label: 'A-' },
                { id: 'md', label: 'A' },
                { id: 'lg', label: 'A+' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeFontScale(opt.id)}
                aria-pressed={progress.fontScale === opt.id}
                className={`min-h-[28px] px-2.5 font-mono-meta text-[10px] font-bold border-r last:border-r-0 border-[#1C1917] cursor-pointer ${
                  progress.fontScale === opt.id
                    ? 'bg-[#1C1917] text-[#FAF7F2]'
                    : 'text-[#1C1917] hover:bg-[#E8DFD5]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Left column engraved plate / visual anchor */}
        {lesson.interactive === 'british-isles' ? (
          <div id="interactive-plate-anchor">
            <BritishIslesMapPlate />
          </div>
        ) : (
          lesson.image &&
          bundledImg && (
            <LessonImage
              src={bundledImg}
              alt={lesson.image.alt}
              caption={lesson.image.caption}
              captionAr={lesson.image.captionAr}
              cropScale={lesson.image.cropScale}
            />
          )
        )}

        <div className="pt-2 border-t border-dashed border-[#1C1917]/30 flex items-center justify-between font-mono-meta text-[9.5px] uppercase tracking-[0.08em] text-[#5A524B] tabular-nums">
          <span>{lessonVocab.length} key terms</span>
          <span>{lesson.sections.length} dispatches</span>
        </div>
      </aside>

      {/* COLUMN 2: MAIN READING DESK / FLASHCARDS / QUIZ */}
      {isReadMode ? (
        <>
          <section className="bg-[#FAF7F2] lg:border-r border-[#1C1917] p-4 sm:p-6 lg:p-7 lg:overflow-y-auto space-y-6">
            {/* Guided 6-Step Lecture Study Path */}
            <div className="border-[1.5px] border-[#1C1917] bg-[#F5EFEB] p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono-meta text-[9.5px] uppercase tracking-[0.1em] font-bold text-[#8E1616]">
                  Guided Study Path · {completedSteps.length}/6
                </span>
                <span dir="rtl" className="font-arabic text-[11px] text-[#5A524B]">
                  اضغط لمتابعة خطوات المذاكرة
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {STUDY_STEPS.map((step) => {
                  const done = completedSteps.includes(step.id);
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => handleStudyStepClick(step.id)}
                      className={`min-h-[40px] px-1.5 py-1 border border-[#1C1917] flex flex-col items-center justify-center transition-colors cursor-pointer ${
                        done
                          ? 'bg-[#3E6259] text-[#FAF7F2] border-[#28423B]'
                          : 'bg-[#FAF7F2] text-[#1C1917] hover:bg-[#E8DFD5]'
                      }`}
                    >
                      <span className="font-mono-meta text-[8.5px] font-bold uppercase tracking-[0.02em] leading-tight">
                        {done ? '✓ ' : ''}
                        {step.label}
                      </span>
                      <span dir="rtl" className="font-arabic text-[10px] opacity-85 leading-none">
                        {step.ar}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Lecture 2-7 Interactive Diagram Plate */}
            {lesson.interactive !== 'british-isles' && (
              <div id="interactive-plate-anchor">{renderCenterInteractive()}</div>
            )}

            {/* Historical Quote */}
            {lesson.quote && (
              <blockquote className="border-y-[1.5px] border-[#1C1917] bg-[#F5EFEB] px-4 sm:px-5 py-4 space-y-2">
                <p className="font-mono-meta text-[9.5px] uppercase tracking-[0.12em] text-[#8E1616] font-bold">
                  From the Archive
                </p>
                <p className="font-display text-lg sm:text-[1.22rem] text-[#1C1917] italic leading-relaxed">
                  “{lesson.quote.text}”
                </p>
                <footer className="font-mono-meta text-[10px] uppercase tracking-[0.06em] text-[#5A524B]">
                  — {lesson.quote.source}
                </footer>
                <p
                  dir="rtl"
                  className="font-arabic text-sm text-[#8E1616] text-right pt-2 border-t border-dashed border-[#1C1917]/25"
                >
                  {lesson.quote.arabic}
                </p>
              </blockquote>
            )}

            {/* News Dispatches / Lesson Sections */}
            <div className="space-y-5">
              {lesson.sections.map((section, idx) => (
                <TranslationSection
                  key={section.id}
                  section={section}
                  index={idx}
                  showArabic={Boolean(expandedArabic[section.id])}
                  isCompleted={Boolean(
                    progress.completedSections[`${lesson.id}:${section.id}`]
                  )}
                  checkPassed={progress.sectionChecks[`${lesson.id}:${section.id}`]}
                  fontScale={progress.fontScale}
                  activeTermId={activeTermId}
                  onToggleArabic={() => onToggleSectionArabic(section.id)}
                  onToggleComplete={() =>
                    onToggleSectionComplete(lesson.id, section.id)
                  }
                  onSelectTerm={onSelectTerm}
                  onSectionCheckResult={(secId, passed) =>
                    onSectionCheckResult(lesson.id, secId, passed)
                  }
                />
              ))}
            </div>
          </section>

          {/* COLUMN 3: UNION SLIDER (Lec 1), KEY DATES CHRONICLE, AND COMPLETION LEDGER */}
          <aside className="bg-[#EFE8E1] border-t-[1.5px] lg:border-t-0 border-[#1C1917] p-4 sm:p-5 lg:overflow-y-auto space-y-4">
            {lesson.interactive === 'british-isles' && <BritishIslesUnionSlider />}

            {lesson.keyDates.length > 0 && (
              <section className="border-[1.5px] border-[#1C1917] bg-[#FAF7F2] p-4 plate-shadow">
                <div className="flex items-center justify-between gap-2 pb-1.5 mb-3 border-b-2 border-[#1C1917]">
                  <h2 className="font-display text-[1.05rem] font-extrabold uppercase tracking-[0.02em] text-[#1C1917]">
                    Key Dates to Remember
                  </h2>
                  <span className="font-mono-meta text-[9px] uppercase tracking-[0.08em] text-[#5A524B] tabular-nums">
                    {lesson.keyDates.length} entries
                  </span>
                </div>
                <ol className="space-y-0">
                  {lesson.keyDates.map((d) => (
                    <li
                      key={d.year + d.title}
                      className="py-2.5 first:pt-0 last:pb-0 border-b border-dashed border-[#1C1917]/25 last:border-b-0 grid grid-cols-[62px_minmax(0,1fr)] gap-2.5 items-start"
                    >
                      <span className="font-mono-meta text-[11px] font-bold text-[#8E1616] tabular-nums leading-snug">
                        {d.year}
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-[13px] font-bold text-[#1C1917] leading-snug">
                          {d.title}
                        </p>
                        <p className="text-[11.5px] text-[#26211E] leading-snug">
                          {d.detail}
                        </p>
                        <p
                          dir="rtl"
                          className="font-arabic text-[11.5px] text-[#8E1616] text-right leading-snug"
                        >
                          {d.titleAr}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* Completion Ledger */}
            <section className="border-[1.5px] border-[#1C1917] bg-[#FAF7F2] p-4 space-y-2.5 plate-shadow">
              <div className="font-mono-meta text-[9.5px] uppercase tracking-[0.1em] text-[#5A524B] pb-1.5 border-b border-[#1C1917]/20">
                Reader Progress
              </div>
              <button
                type="button"
                onClick={() => onMarkLessonComplete(lesson.id)}
                className={`w-full min-h-[42px] px-4 py-2 border-[1.5px] border-[#1C1917] font-mono-meta text-[10.5px] uppercase tracking-[0.06em] font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                  isLessonComplete
                    ? 'bg-[#3E6259] text-[#FAF7F2] border-[#28423B]'
                    : 'bg-[#1C1917] text-[#F5EFEB] hover:bg-[#8E1616] hover:border-[#8E1616]'
                }`}
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>
                  {isLessonComplete ? 'Lesson Completed' : 'Mark Lesson Complete'}
                </span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTab('quiz')}
                  className="min-h-[38px] px-2.5 border-[1.5px] border-[#1C1917] bg-transparent hover:bg-[#E8DFD5] text-[#1C1917] font-mono-meta text-[10px] uppercase tracking-[0.05em] font-bold transition-colors whitespace-nowrap cursor-pointer"
                >
                  Take Quiz
                </button>
                {lesson.id < 7 ? (
                  <button
                    type="button"
                    onClick={() => onNavigateLesson(lesson.id + 1)}
                    className="min-h-[38px] px-2.5 border-[1.5px] border-[#1C1917] bg-[#E8DFD5] hover:bg-[#1C1917] hover:text-[#FAF7F2] text-[#1C1917] font-mono-meta text-[10px] uppercase tracking-[0.05em] font-bold flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onBack}
                    className="min-h-[38px] px-2.5 border-[1.5px] border-[#1C1917] bg-[#E8DFD5] hover:bg-[#1C1917] hover:text-[#FAF7F2] text-[#1C1917] font-mono-meta text-[10px] uppercase tracking-[0.05em] font-bold transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Index
                  </button>
                )}
              </div>
            </section>
          </aside>
        </>
      ) : (
        <section className="bg-[#FAF7F2] p-4 sm:p-6 lg:p-8 lg:overflow-y-auto">
          <div className="max-w-3xl mx-auto">
            {tab === 'flashcards' && (
              <FlashcardsView
                terms={lessonVocab}
                learnedWords={progress.learnedWords}
                srsState={progress.srsState}
                onToggleLearned={onToggleLearned}
                onRateWord={onRateWord}
                title={`${lesson.code} Spaced Review`}
                defaultFilter="all"
              />
            )}

            {tab === 'quiz' && (
              <QuizView
                lesson={lesson}
                previousBest={progress.quizScores[lesson.id]}
                onCompleteQuiz={onCompleteQuiz}
              />
            )}
          </div>
        </section>
      )}
    </article>
  );
}
