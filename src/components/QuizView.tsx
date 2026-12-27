import { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, RotateCcw, EyeOff, Eye } from 'lucide-react';
import type { Lesson, QuizCategory, QuizQuestion } from '../types/curriculum';
import { calculateQuizScore, isOrderAnswerCorrect } from '../utils/studyLogic';

interface QuizViewProps {
  lesson: Lesson;
  previousBest?: { bestScore: number; total: number; attempts: number };
  onCompleteQuiz: (lessonId: number, score: number, total: number, missedQuestions: QuizQuestion[]) => void;
}

const CATEGORY_LABELS: Record<QuizCategory, { en: string; ar: string }> = {
  fact: { en: 'Fact Recall', ar: 'استرجاع حقيقة' },
  order: { en: 'Chronological Order', ar: 'ترتيب زمني' },
  cause: { en: 'Cause & Effect', ar: 'السبب والنتيجة' },
  comparison: { en: 'Comparison', ar: 'مقارنة' },
  'true-false': { en: 'True / False', ar: 'صح أم خطأ' },
  map: { en: 'Map & Geography', ar: 'خرائط ومواقع' },
};

export function QuizView({ lesson, previousBest, onCompleteQuiz }: QuizViewProps) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [orderedAnswers, setOrderedAnswers] = useState<Record<string, number[]>>({});
  const [submitted, setSubmitted] = useState(false);
  const [examMode, setExamMode] = useState(false);

  useEffect(() => {
    setAnswers({});
    setOrderedAnswers({});
    setSubmitted(false);
  }, [lesson.id]);

  const totalQuestions = lesson.quiz.length;

  const isQuestionAnswered = (q: QuizQuestion) => {
    if (q.category === 'order' && q.correctOrder) {
      return (orderedAnswers[q.id]?.length ?? 0) === q.options.length;
    }
    return answers[q.id] !== undefined;
  };

  const answeredCount = lesson.quiz.filter(isQuestionAnswered).length;
  const result = calculateQuizScore(lesson.quiz, answers, orderedAnswers);

  const handleSelect = (qId: string, optionIdx: number) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: optionIdx }));
  };

  const handleOrderPick = (qId: string, optionIdx: number) => {
    if (submitted) return;
    setOrderedAnswers((prev) => {
      const current = prev[qId] ?? [];
      if (current.includes(optionIdx)) {
        return { ...prev, [qId]: current.filter((idx) => idx !== optionIdx) };
      }
      return { ...prev, [qId]: [...current, optionIdx] };
    });
  };

  const handleOrderReset = (qId: string) => {
    if (submitted) return;
    setOrderedAnswers((prev) => ({ ...prev, [qId]: [] }));
  };

  const handleSubmit = () => {
    if (answeredCount < totalQuestions) return;
    setSubmitted(true);
    const missedQuestions = lesson.quiz.filter((q) => result.missedIds.includes(q.id));
    onCompleteQuiz(lesson.id, result.score, result.total, missedQuestions);
  };

  const handleRetry = () => {
    setAnswers({});
    setOrderedAnswers({});
    setSubmitted(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3 pb-3 border-b-2 border-[#1C1917]">
        <div>
          <p className="font-mono-meta text-[10px] uppercase tracking-[0.14em] text-[#8E1616] font-bold">
            Examination Desk · {lesson.code} · {totalQuestions} Questions
          </p>
          <h3 className="font-display text-2xl font-bold text-[#1C1917] leading-tight mt-0.5">
            Mastery Check: {lesson.title}
          </h3>
          {!examMode && (
            <p dir="rtl" className="font-arabic text-xs text-[#5A524B] text-right sm:text-left">
              أسئلة متنوعة (حقائق، ترتيب زمني، سبب ونتيجة، مقارنة، صح أم خطأ، خرائط) مع شرح فوري
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={() => setExamMode((v) => !v)}
            aria-pressed={examMode}
            className={`min-h-[36px] px-3 py-1 border-[1.5px] border-[#1C1917] font-mono-meta text-[10px] uppercase tracking-[0.06em] font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
              examMode ? 'bg-[#8E1616] text-[#FAF7F2] border-[#8E1616]' : 'bg-[#FAF7F2] text-[#1C1917] hover:bg-[#E8DFD5]'
            }`}
          >
            {examMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>{examMode ? 'Exam Mode: English Only' : 'Exam Mode'}</span>
          </button>

          {previousBest && (
            <p className="font-mono-meta text-[11px] font-bold text-[#1C1917] tabular-nums border border-[#1C1917] px-2.5 py-1.5 bg-[#F3ECE6]">
              Best: {previousBest.bestScore}/{previousBest.total}
            </p>
          )}
        </div>
      </div>

      {submitted && (
        <div
          className={`p-5 border-2 border-[#1C1917] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${
            result.percentage >= 75 ? 'bg-[#E6ECE9] text-[#1C1917]' : 'bg-[#F3ECE6] text-[#1C1917]'
          }`}
        >
          <div>
            <p className="font-mono-meta text-[10px] font-bold uppercase tracking-[0.12em] text-[#8E1616]">
              Quiz Result {examMode ? '· English Only Exam' : ''}
            </p>
            <p className="font-display text-3xl font-extrabold tabular-nums mt-0.5">
              {result.score} / {result.total} ({result.percentage}%)
            </p>
            <p dir="rtl" className="font-arabic text-sm mt-1 text-[#2F3E46]">
              {result.percentage === 100
                ? 'ممتاز! أجبت عن جميع الأسئلة المتنوعة بشكل صحيح.'
                : result.missedIds.length > 0
                  ? `أُضيفت الأسئلة التي أخطأت فيها (${result.missedIds.length}) تلقائياً إلى قائمة المراجعة في صفحة التقدم.`
                  : 'نتيجة رائعة!'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRetry}
            className="min-h-[44px] px-5 py-2 border-[1.5px] border-[#1C1917] bg-[#1C1917] text-[#FAF7F2] font-mono-meta text-[11px] uppercase font-bold flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Retry Quiz</span>
          </button>
        </div>
      )}

      <div className="space-y-4">
        {lesson.quiz.map((q, qIndex) => {
          const cat = q.category ? CATEGORY_LABELS[q.category] : CATEGORY_LABELS.fact;
          const isOrder = q.category === 'order' && Boolean(q.correctOrder);
          const chosenOrder = orderedAnswers[q.id] ?? [];
          const orderIsRight = isOrder ? isOrderAnswerCorrect(q.correctOrder, chosenOrder) : false;

          return (
            <fieldset
              key={q.id}
              className="bg-[#FAF7F2] border-[1.5px] border-[#1C1917] p-4 sm:p-5 space-y-3 plate-shadow"
            >
              <legend className="sr-only">{q.question}</legend>
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                  <p className="font-mono-meta text-[10px] uppercase tracking-[0.1em] text-[#8E1616] font-bold tabular-nums">
                    Question {String(qIndex + 1).padStart(2, '0')} of {String(totalQuestions).padStart(2, '0')}
                  </p>
                  <span className="font-mono-meta text-[9px] uppercase tracking-[0.06em] border border-[#1C1917]/40 px-1.5 py-0.5 bg-[#F3ECE6] text-[#1C1917]">
                    {cat.en}
                    {!examMode ? ` · ${cat.ar}` : ''}
                  </span>
                </div>
                <p className="font-display text-lg font-bold text-[#1C1917] leading-snug">
                  {q.question}
                </p>
                {!examMode && (
                  <p dir="rtl" className="font-arabic text-sm text-[#5A524B] text-right mt-1">
                    {q.questionAr}
                  </p>
                )}
              </div>

              {isOrder ? (
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between font-mono-meta text-[10px] text-[#5A524B]">
                    <span>Click items in order (1 → {q.options.length})</span>
                    {!submitted && chosenOrder.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleOrderReset(q.id)}
                        className="underline text-[#8E1616] cursor-pointer"
                      >
                        Reset order
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {q.options.map((option, optIdx) => {
                      const pos = chosenOrder.indexOf(optIdx);
                      const picked = pos !== -1;
                      let stateClasses = 'border-[#1C1917]/40 bg-[#F5EFEB] text-[#1C1917] hover:bg-[#E8DFD5]';
                      if (submitted) {
                        stateClasses = orderIsRight
                          ? 'border-[#2F3E46] bg-[#DDE6E2] text-[#1C1917] font-bold'
                          : 'border-[#8E1616] bg-[#F2DFDF] text-[#1C1917]';
                      } else if (picked) {
                        stateClasses = 'border-[#1C1917] bg-[#1C1917] text-[#FAF7F2] font-bold';
                      }

                      return (
                        <button
                          key={option}
                          type="button"
                          disabled={submitted}
                          onClick={() => handleOrderPick(q.id, optIdx)}
                          className={`min-h-[44px] w-full text-left px-3.5 py-2.5 border text-sm flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:cursor-default ${stateClasses}`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-6 h-6 shrink-0 border flex items-center justify-center font-mono-meta text-[11px] font-bold tabular-nums ${
                                picked
                                  ? 'border-current bg-[#8E1616] text-[#FAF7F2]'
                                  : 'border-[#1C1917]/40 text-[#5A524B]'
                              }`}
                            >
                              {picked ? pos + 1 : '–'}
                            </span>
                            <span>{option}</span>
                          </span>
                          {submitted && orderIsRight && (
                            <CheckCircle2 className="w-4 h-4 text-[#2F3E46] shrink-0" />
                          )}
                          {submitted && !orderIsRight && (
                            <XCircle className="w-4 h-4 text-[#8E1616] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-2 pt-1">
                  {q.options.map((option, optIdx) => {
                    const isSelected = answers[q.id] === optIdx;
                    const isCorrectOption = optIdx === q.correctIndex;

                    let stateClasses = 'border-[#1C1917]/40 bg-[#F5EFEB] text-[#1C1917] hover:bg-[#E8DFD5] hover:border-[#1C1917]';
                    if (submitted) {
                      if (isCorrectOption) {
                        stateClasses = 'border-[#2F3E46] bg-[#DDE6E2] text-[#1C1917] font-bold';
                      } else if (isSelected && !isCorrectOption) {
                        stateClasses = 'border-[#8E1616] bg-[#F2DFDF] text-[#8E1616]';
                      } else {
                        stateClasses = 'border-[#1C1917]/15 bg-[#FAF7F2] text-[#7A7169]';
                      }
                    } else if (isSelected) {
                      stateClasses = 'border-[#1C1917] bg-[#1C1917] text-[#FAF7F2] font-bold';
                    }

                    return (
                      <button
                        key={option}
                        type="button"
                        disabled={submitted}
                        onClick={() => handleSelect(q.id, optIdx)}
                        aria-pressed={isSelected}
                        className={`min-h-[44px] w-full text-left px-4 py-2.5 border text-sm flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:cursor-default ${stateClasses}`}
                      >
                        <span>{option}</span>
                        {submitted && isCorrectOption && (
                          <CheckCircle2 className="w-4 h-4 text-[#2F3E46] shrink-0" />
                        )}
                        {submitted && isSelected && !isCorrectOption && (
                          <XCircle className="w-4 h-4 text-[#8E1616] shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {submitted && (
                <div className="mt-3 pt-3 border-t border-dashed border-[#1C1917]/30 text-xs space-y-1">
                  <p className="text-[#26211E] italic leading-relaxed">{q.explanationEn}</p>
                  <p dir="rtl" className="font-arabic text-[#8E1616] text-right">
                    {q.explanationAr}
                  </p>
                </div>
              )}
            </fieldset>
          );
        })}
      </div>

      {!submitted && (
        <div className="flex items-center justify-between gap-3 flex-wrap pt-2 border-t border-[#1C1917]">
          <p className="font-mono-meta text-[11px] uppercase tracking-[0.06em] text-[#5A524B] tabular-nums">
            Answered {answeredCount} of {totalQuestions}
          </p>
          <button
            type="button"
            disabled={answeredCount < totalQuestions}
            onClick={handleSubmit}
            className="min-h-[46px] px-6 py-2.5 border-[1.5px] border-[#1C1917] bg-[#1C1917] text-[#FAF7F2] font-mono-meta text-[11px] uppercase tracking-[0.1em] font-bold hover:bg-[#8E1616] hover:border-[#8E1616] disabled:opacity-35 transition-colors whitespace-nowrap cursor-pointer"
          >
            Check Answers
          </button>
        </div>
      )}
    </div>
  );
}
