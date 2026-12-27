import { useState, useRef } from 'react';
import { RotateCcw, ArrowRight, Download, Upload, AlertTriangle, CheckCircle2, CalendarClock } from 'lucide-react';
import { LESSONS } from '../data/curriculum';
import { GLOSSARY_TERMS } from '../data/glossary';
import type { ProgressState } from '../types/curriculum';
import {
  computeLectureMastery,
  computeProgressSummary,
  getLectureSectionProgress,
  getNextScheduledReviewAt,
  normalizeProgress,
} from '../utils/studyLogic';

interface ProgressViewProps {
  progress: ProgressState;
  onOpenLesson: (lessonId: number, tab?: 'read' | 'flashcards' | 'quiz') => void;
  onOpenDueReview: () => void;
  onImportProgress: (next: ProgressState) => void;
  onResetProgress: () => void;
}

function formatDateShort(ts: number | null | undefined): string {
  if (!ts) return 'Not yet';
  try {
    return new Intl.DateTimeFormat('en-GB', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(ts));
  } catch {
    return '—';
  }
}

export function ProgressView({
  progress,
  onOpenLesson,
  onOpenDueReview,
  onImportProgress,
  onResetProgress,
}: ProgressViewProps) {
  const [confirmReset, setConfirmReset] = useState(false);
  const [backupNotice, setBackupNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const summary = computeProgressSummary(LESSONS, GLOSSARY_TERMS.length, progress, GLOSSARY_TERMS);
  const nextReviewAt = getNextScheduledReviewAt(progress.srsState);
  const missedList = Object.values(progress.missedQuestions)
    .filter((m) => m.misses > 0)
    .sort((a, b) => b.misses - a.misses);

  // Aggregate weak sections across lectures
  const weakSections = Object.entries(
    missedList.reduce<Record<string, { lessonId: number; sectionId: string; misses: number }>>(
      (acc, item) => {
        const key = `${item.lessonId}:${item.sectionId ?? 'general'}`;
        if (!acc[key]) {
          acc[key] = { lessonId: item.lessonId, sectionId: item.sectionId ?? '', misses: 0 };
        }
        acc[key].misses += item.misses;
        return acc;
      },
      {}
    )
  ).sort((a, b) => b[1].misses - a[1].misses);

  const handleExport = () => {
    try {
      const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `britain-unfolded-progress-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setBackupNotice({ type: 'ok', text: 'Backup downloaded. Keep this file to restore on another device.' });
    } catch {
      setBackupNotice({ type: 'err', text: 'Could not export backup file.' });
    }
  };

  const handleImportFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const normalized = normalizeProgress(parsed);
        onImportProgress(normalized);
        setBackupNotice({ type: 'ok', text: 'Progress restored successfully from backup.' });
      } catch {
        setBackupNotice({ type: 'err', text: 'Invalid JSON backup file. Nothing was changed.' });
      }
    };
    reader.readAsText(file);
  };

  return (
    <section className="max-w-5xl mx-auto space-y-6">
      {/* Header & Backup Actions */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b-2 border-[#1C1917]">
        <div>
          <p className="font-mono-meta text-[10px] font-bold uppercase tracking-[0.15em] text-[#8E1616] mb-1">
            Scholar Ledger · Mastery &amp; Spaced Review
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#1C1917] tracking-[-0.02em]">
            Your Progress &amp; Review Queue
          </h2>
          <p dir="rtl" className="font-arabic text-xs text-[#5A524B] mt-1">
            لوحة إتقان الدروس وقائمة الكلمات والأسئلة التي تحتاج لمراجعة قريبة
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={handleExport}
            className="min-h-[38px] px-3 border-[1.5px] border-[#1C1917] bg-[#FAF7F2] text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF7F2] font-mono-meta text-[10px] uppercase font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[38px] px-3 border-[1.5px] border-[#1C1917] bg-[#FAF7F2] text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF7F2] font-mono-meta text-[10px] uppercase font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Restore</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              handleImportFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />

          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="min-h-[38px] px-3 border-[1.5px] border-[#8E1616] bg-transparent font-mono-meta text-[10px] uppercase font-bold text-[#8E1616] hover:bg-[#8E1616] hover:text-[#FAF7F2] flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Inline two-step Reset Confirmation (never uses window.confirm) */}
      {confirmReset && (
        <div className="border-2 border-[#8E1616] bg-[#F2DFDF] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-[#8E1616] shrink-0 mt-0.5" />
            <div>
              <p className="font-display text-base font-bold text-[#1C1917]">
                Clear all saved lessons, scores, and spaced-repetition intervals?
              </p>
              <p dir="rtl" className="font-arabic text-xs text-[#8E1616]">
                هل أنت متأكد من حذف جميع بيانات التقدّم؟ لا يمكن التراجع بعد التأكيد إلا عبر نسخة احتياطية.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="min-h-[38px] px-4 border-[1.5px] border-[#1C1917] bg-[#FAF7F2] text-[#1C1917] font-mono-meta text-[10px] uppercase font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
                setBackupNotice({ type: 'ok', text: 'All local progress has been reset.' });
              }}
              className="min-h-[38px] px-4 border-[1.5px] border-[#8E1616] bg-[#8E1616] text-[#FAF7F2] font-mono-meta text-[10px] uppercase font-bold cursor-pointer"
            >
              Yes, Reset All
            </button>
          </div>
        </div>
      )}

      {backupNotice && (
        <div
          className={`border-[1.5px] px-4 py-2.5 text-xs flex items-center justify-between gap-3 ${
            backupNotice.type === 'ok'
              ? 'border-[#3E6259] bg-[#E6ECE9] text-[#1C1917]'
              : 'border-[#8E1616] bg-[#F2DFDF] text-[#8E1616]'
          }`}
        >
          <span className="flex items-center gap-1.5 font-mono-meta text-[10.5px]">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            {backupNotice.text}
          </span>
          <button
            type="button"
            onClick={() => setBackupNotice(null)}
            className="underline font-mono-meta text-[10px] cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Top KPI Strip */}
      <dl className="grid grid-cols-2 lg:grid-cols-4 border-[1.5px] border-[#1C1917] bg-[#FAF7F2] divide-y lg:divide-y-0 lg:divide-x divide-[#1C1917] plate-shadow">
        <div className="p-4 sm:p-5">
          <dt className="font-mono-meta text-[9.5px] uppercase tracking-[0.1em] text-[#5A524B]">
            Overall Mastery
          </dt>
          <dd className="font-display text-3xl font-extrabold text-[#1C1917] tabular-nums mt-1">
            {summary.overallMasteryPercent}%
          </dd>
          <div className="h-2 border border-[#1C1917] bg-[#E8E2D8] mt-2.5">
            <div className="h-full bg-[#1C1917]" style={{ width: `${summary.overallMasteryPercent}%` }} />
          </div>
        </div>
        <div className="p-4 sm:p-5 border-l border-[#1C1917] lg:border-l-0">
          <dt className="font-mono-meta text-[9.5px] uppercase tracking-[0.1em] text-[#5A524B]">
            Quiz Average ({summary.quizzesAttempted}/7)
          </dt>
          <dd className="font-display text-3xl font-extrabold text-[#8E1616] tabular-nums mt-1">
            {summary.averageQuizPercent}%
          </dd>
          <div className="h-2 border border-[#1C1917] bg-[#E8E2D8] mt-2.5">
            <div className="h-full bg-[#8E1616]" style={{ width: `${summary.averageQuizPercent}%` }} />
          </div>
        </div>
        <div className="p-4 sm:p-5">
          <dt className="font-mono-meta text-[9.5px] uppercase tracking-[0.1em] text-[#5A524B]">
            Due Words Now
          </dt>
          <dd className="font-display text-3xl font-extrabold text-[#2F3E46] tabular-nums mt-1">
            {summary.dueWordsCount}
          </dd>
          <button
            type="button"
            onClick={onOpenDueReview}
            className="mt-2 font-mono-meta text-[9.5px] uppercase font-bold text-[#8E1616] underline cursor-pointer"
          >
            Review due cards →
          </button>
        </div>
        <div className="p-4 sm:p-5 border-l border-[#1C1917] lg:border-l-0">
          <dt className="font-mono-meta text-[9.5px] uppercase tracking-[0.1em] text-[#5A524B]">
            Lessons Completed
          </dt>
          <dd className="font-display text-3xl font-extrabold text-[#3E6259] tabular-nums mt-1">
            {summary.lessonsCompleted} / {summary.totalLessons}
          </dd>
          <p className="font-mono-meta text-[9.5px] text-[#5A524B] mt-2 tabular-nums">
            {summary.wordsLearned}/{summary.totalVocabCount} learned
          </p>
        </div>
      </dl>

      {/* Review Schedule Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="border-[1.5px] border-[#1C1917] bg-[#F3ECE6] p-4 flex items-center justify-between gap-3">
          <div>
            <p className="font-mono-meta text-[9.5px] uppercase tracking-[0.1em] text-[#5A524B]">
              Last Review Session
            </p>
            <p className="font-display text-lg font-bold text-[#1C1917] mt-0.5 tabular-nums">
              {formatDateShort(progress.lastReviewedAt)}
            </p>
          </div>
          <CalendarClock className="w-5 h-5 text-[#1C1917] shrink-0" />
        </div>
        <div className="border-[1.5px] border-[#1C1917] bg-[#F3ECE6] p-4 flex items-center justify-between gap-3">
          <div>
            <p className="font-mono-meta text-[9.5px] uppercase tracking-[0.1em] text-[#5A524B]">
              Next Scheduled Card
            </p>
            <p className="font-display text-lg font-bold text-[#8E1616] mt-0.5 tabular-nums">
              {nextReviewAt ? formatDateShort(nextReviewAt) : summary.dueWordsCount > 0 ? 'Ready now' : '—'}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenDueReview}
            className="min-h-[34px] px-3 border border-[#1C1917] bg-[#FAF7F2] hover:bg-[#1C1917] hover:text-[#FAF7F2] font-mono-meta text-[9.5px] uppercase font-bold cursor-pointer whitespace-nowrap"
          >
            Start Review
          </button>
        </div>
      </div>

      {/* Missed Questions & Weak Sections Queue */}
      {(missedList.length > 0 || weakSections.length > 0) && (
        <div className="border-[1.5px] border-[#1C1917] bg-[#FAF7F2] p-5 space-y-4 plate-shadow">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b-2 border-[#1C1917]">
            <h3 className="font-display text-xl font-extrabold text-[#1C1917]">
              Items to Revisit ({missedList.length})
            </h3>
            <span dir="rtl" className="font-arabic text-xs text-[#8E1616] font-bold">
              الأقسام والأسئلة التي تكررت فيها الأخطاء
            </span>
          </div>

          <ul className="divide-y divide-dashed divide-[#1C1917]/30">
            {missedList.slice(0, 6).map((item) => {
              const lesson = LESSONS.find((l) => l.id === item.lessonId);
              const sec = lesson?.sections.find((s) => s.id === item.sectionId);
              return (
                <li
                  key={item.questionId}
                  className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="font-mono-meta text-[9.5px] uppercase tracking-[0.08em] text-[#8E1616] font-bold tabular-nums">
                      Lecture {item.lessonId}
                      {sec ? ` · ${sec.heading}` : ''} · Missed ×{item.misses}
                    </p>
                    <p className="text-sm font-bold text-[#1C1917]">{item.question}</p>
                    <p dir="rtl" className="font-arabic text-xs text-[#5A524B] text-right sm:text-left">
                      {item.questionAr}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenLesson(item.lessonId, 'quiz')}
                    className="min-h-[34px] px-3 border border-[#1C1917] bg-[#F5EFEB] hover:bg-[#1C1917] hover:text-[#FAF7F2] font-mono-meta text-[9.5px] uppercase font-bold whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Re-test →
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {/* Per-Lecture Mastery Table */}
      <div className="border-[1.5px] border-[#1C1917] bg-[#FAF7F2] divide-y divide-dashed divide-[#1C1917]/30 plate-shadow">
        {LESSONS.map((lesson) => {
          const sec = getLectureSectionProgress(lesson, progress.completedSections);
          const quiz = progress.quizScores[lesson.id];
          const vocabIds = GLOSSARY_TERMS.filter((t) => t.lessonId === lesson.id).map((t) => t.id);
          const mastery = computeLectureMastery(lesson, vocabIds, progress);

          return (
            <div
              key={lesson.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 font-mono-meta text-[10px] uppercase tracking-[0.08em] text-[#8E1616] font-bold tabular-nums">
                  <span>{lesson.code}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#1C1917]">Mastery {mastery}%</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#5A524B] font-normal">
                    {sec.done}/{sec.total} read
                  </span>
                  {quiz && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#2F3E46]">
                        Quiz {quiz.bestScore}/{quiz.total}
                      </span>
                    </>
                  )}
                </div>
                <h3 className="font-display text-lg font-bold text-[#1C1917] leading-snug">
                  {lesson.title}
                </h3>
                <div className="h-2 max-w-md border border-[#1C1917] bg-[#E8E2D8]">
                  <div
                    className={`h-full transition-all duration-300 ${
                      mastery >= 80 ? 'bg-[#3E6259]' : mastery >= 40 ? 'bg-[#2F3E46]' : 'bg-[#8E1616]'
                    }`}
                    style={{ width: `${mastery}%` }}
                  />
                </div>
                <p dir="rtl" className="font-arabic text-xs text-[#5A524B] text-right sm:text-left">
                  {lesson.titleAr}
                </p>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenLesson(lesson.id, 'quiz')}
                  className="min-h-[38px] px-3 border border-[#1C1917] bg-transparent hover:bg-[#E8DFD5] text-[#1C1917] font-mono-meta text-[10px] uppercase font-bold whitespace-nowrap cursor-pointer"
                >
                  Quiz
                </button>
                <button
                  type="button"
                  onClick={() => onOpenLesson(lesson.id, 'read')}
                  className="min-h-[38px] px-3.5 border border-[#1C1917] bg-[#F5EFEB] text-[#1C1917] hover:bg-[#1C1917] hover:text-[#FAF7F2] font-mono-meta text-[10px] uppercase font-bold flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                >
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
