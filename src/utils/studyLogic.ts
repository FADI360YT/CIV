import type {
  Lesson,
  ProgressState,
  QuizQuestion,
  ReviewRating,
  VocabTerm,
  WordReviewState,
} from '../types/curriculum';

export type TextSegment =
  | { type: 'text'; value: string }
  | { type: 'vocab'; termId: string; display: string };

const ANNOTATION_REGEX = /\[\[([a-z0-9-]+)\|([^\]]+)\]\]/gi;
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Splits an annotated English string like "The UK is a [[sovereign|sovereign]] state."
 * into plain text chunks and interactive vocabulary token descriptors.
 */
export function parseAnnotatedText(input: string): TextSegment[] {
  const segments: TextSegment[] = [];
  let lastIndex = 0;

  for (const match of input.matchAll(ANNOTATION_REGEX)) {
    const start = match.index ?? 0;
    if (start > lastIndex) {
      segments.push({ type: 'text', value: input.slice(lastIndex, start) });
    }
    segments.push({
      type: 'vocab',
      termId: match[1].toLowerCase(),
      display: match[2],
    });
    lastIndex = start + match[0].length;
  }

  if (lastIndex < input.length) {
    segments.push({ type: 'text', value: input.slice(lastIndex) });
  }

  return segments;
}

export function stripAnnotations(input: string): string {
  return input.replace(ANNOTATION_REGEX, '$2');
}

export function isOrderAnswerCorrect(
  correctOrder: number[] | undefined,
  chosenOrder: number[] | undefined
): boolean {
  if (!correctOrder || !chosenOrder) return false;
  if (correctOrder.length !== chosenOrder.length) return false;
  return correctOrder.every((val, idx) => val === chosenOrder[idx]);
}

export function calculateQuizScore(
  questions: QuizQuestion[],
  selectedAnswers: Record<string, number>,
  orderedAnswers: Record<string, number[]> = {}
): { score: number; total: number; percentage: number; missedIds: string[] } {
  const total = questions.length;
  if (total === 0) {
    return { score: 0, total: 0, percentage: 0, missedIds: [] };
  }
  let score = 0;
  const missedIds: string[] = [];
  for (const q of questions) {
    const correct =
      q.category === 'order' && q.correctOrder
        ? isOrderAnswerCorrect(q.correctOrder, orderedAnswers[q.id])
        : selectedAnswers[q.id] === q.correctIndex;
    if (correct) {
      score += 1;
    } else {
      missedIds.push(q.id);
    }
  }
  const percentage = Math.round((score / total) * 100);
  return { score, total, percentage, missedIds };
}

export function filterGlossaryTerms(
  terms: VocabTerm[],
  query: string,
  lessonFilter: number | 'all'
): VocabTerm[] {
  const normalized = query.trim().toLowerCase();
  return terms.filter((term) => {
    if (lessonFilter !== 'all' && term.lessonId !== lessonFilter) {
      return false;
    }
    if (!normalized) {
      return true;
    }
    return (
      term.word.toLowerCase().includes(normalized) ||
      term.arabic.toLowerCase().includes(normalized) ||
      term.simpleEn.toLowerCase().includes(normalized) ||
      term.arabicNote.toLowerCase().includes(normalized)
    );
  });
}

/**
 * Search across all 7 lectures' titles, summaries, sections, paragraphs, Arabic translations, and key dates.
 */
export interface LessonSearchHit {
  lessonId: number;
  lessonCode: string;
  lessonTitle: string;
  sectionId: string;
  sectionHeading: string;
  sectionHeadingAr: string;
  snippet: string;
  isArabic: boolean;
}

export function searchLectures(lessons: Lesson[], rawQuery: string): LessonSearchHit[] {
  const query = rawQuery.trim().toLowerCase();
  if (query.length < 2) return [];
  const hits: LessonSearchHit[] = [];

  for (const lesson of lessons) {
    for (const section of lesson.sections) {
      let matchedSnippet = '';
      let isArabic = false;

      if (section.heading.toLowerCase().includes(query)) {
        matchedSnippet = stripAnnotations(section.paragraphs[0] ?? section.heading);
      } else if (section.headingAr.toLowerCase().includes(query)) {
        matchedSnippet = section.arabicTranslation[0] ?? section.headingAr;
        isArabic = true;
      } else {
        for (const p of section.paragraphs) {
          const clean = stripAnnotations(p);
          if (clean.toLowerCase().includes(query)) {
            matchedSnippet = clean;
            break;
          }
        }
        if (!matchedSnippet) {
          for (const ar of section.arabicTranslation) {
            if (ar.toLowerCase().includes(query)) {
              matchedSnippet = ar;
              isArabic = true;
              break;
            }
          }
        }
      }

      if (matchedSnippet) {
        hits.push({
          lessonId: lesson.id,
          lessonCode: lesson.code,
          lessonTitle: lesson.title,
          sectionId: section.id,
          sectionHeading: section.heading,
          sectionHeadingAr: section.headingAr,
          snippet:
            matchedSnippet.length > 150
              ? `${matchedSnippet.slice(0, 150).trim()}…`
              : matchedSnippet,
          isArabic,
        });
      }
    }
  }
  return hits;
}

/**
 * Lightweight SM-2 inspired spaced repetition scheduler for vocabulary cards.
 */
export function scheduleWordReview(
  previous: WordReviewState | undefined,
  rating: ReviewRating,
  now: number = Date.now()
): WordReviewState {
  const prevInterval = previous?.intervalDays ?? 0;
  const prevEase = previous?.ease ?? 2.5;
  const prevReps = previous?.reps ?? 0;
  const prevLapses = previous?.lapses ?? 0;

  let intervalDays = 1;
  let ease = prevEase;
  let reps = prevReps;
  let lapses = prevLapses;

  if (rating === 'hard') {
    intervalDays = prevReps > 0 ? Math.max(0.25, Math.round(prevInterval * 0.5 * 10) / 10) : 0.01;
    ease = Math.max(1.3, Number((prevEase - 0.2).toFixed(2)));
    reps = 0;
    lapses = prevLapses + 1;
  } else if (rating === 'good') {
    if (prevReps === 0) intervalDays = 1;
    else if (prevReps === 1) intervalDays = 3;
    else intervalDays = Math.min(60, Math.round(prevInterval * ease));
    reps = prevReps + 1;
  } else if (rating === 'easy') {
    if (prevReps === 0) intervalDays = 4;
    else if (prevReps === 1) intervalDays = 10;
    else intervalDays = Math.min(90, Math.round(prevInterval * (ease + 0.35)));
    ease = Math.min(3.2, Number((prevEase + 0.15).toFixed(2)));
    reps = prevReps + 1;
  } else {
    // mastered
    if (prevReps === 0) intervalDays = 14;
    else if (prevReps === 1) intervalDays = 35;
    else intervalDays = Math.min(180, Math.round(Math.max(prevInterval, 14) * 2.5));
    ease = Math.min(3.4, Number((prevEase + 0.25).toFixed(2)));
    reps = prevReps + 1;
  }

  return {
    intervalDays,
    ease,
    reps,
    lapses,
    lastReviewed: now,
    nextReview: now + Math.round(intervalDays * DAY_MS),
    lastRating: rating,
  };
}

export function formatIntervalLabel(days: number): string {
  if (days < 0.05) return '10m';
  if (days < 1) return `${Math.max(1, Math.round(days * 24))}h`;
  if (days === 1) return '1d';
  if (days < 30) return `${Math.round(days)}d`;
  const months = Math.round(days / 30);
  return `${months}mo`;
}

export function getDueWordIds(
  terms: VocabTerm[],
  srsState: Record<string, WordReviewState>,
  now: number = Date.now()
): string[] {
  return terms
    .filter((t) => {
      const entry = srsState[t.id];
      return !entry || entry.nextReview <= now;
    })
    .map((t) => t.id);
}

export function getNextScheduledReviewAt(
  srsState: Record<string, WordReviewState>,
  now: number = Date.now()
): number | null {
  let earliest: number | null = null;
  for (const entry of Object.values(srsState)) {
    if (entry.nextReview > now) {
      if (earliest === null || entry.nextReview < earliest) {
        earliest = entry.nextReview;
      }
    }
  }
  return earliest;
}

export function getLectureSectionProgress(
  lesson: Lesson,
  completedSections: Record<string, boolean>
): { done: number; total: number; percentage: number } {
  const total = lesson.sections.length;
  if (total === 0) return { done: 0, total: 0, percentage: 0 };
  const done = lesson.sections.reduce(
    (acc, sec) => acc + (completedSections[`${lesson.id}:${sec.id}`] ? 1 : 0),
    0
  );
  return { done, total, percentage: Math.round((done / total) * 100) };
}

/**
 * Mastery combines reading sections (30%), best quiz score (45%), and vocabulary studied/reviewed (25%).
 */
export function computeLectureMastery(
  lesson: Lesson,
  lessonVocabIds: string[],
  progress: ProgressState
): number {
  const sec = getLectureSectionProgress(lesson, progress.completedSections);
  const quiz = progress.quizScores[lesson.id];
  const quizPct = quiz && quiz.total > 0 ? Math.round((quiz.bestScore / quiz.total) * 100) : 0;

  let vocabPct = 0;
  if (lessonVocabIds.length > 0) {
    const knownSet = new Set(progress.learnedWords);
    const knownCount = lessonVocabIds.filter(
      (id) => knownSet.has(id) || (progress.srsState[id]?.reps ?? 0) > 0
    ).length;
    vocabPct = Math.round((knownCount / lessonVocabIds.length) * 100);
  }

  return Math.round(sec.percentage * 0.3 + quizPct * 0.45 + vocabPct * 0.25);
}

export function computeProgressSummary(
  lessons: Lesson[],
  totalVocabCount: number,
  progress: ProgressState,
  allTerms: VocabTerm[] = [],
  now: number = Date.now()
) {
  const lessonsCompleted = progress.completedLessons.length;
  const totalLessons = lessons.length;
  const lessonPercent = totalLessons > 0 ? Math.round((lessonsCompleted / totalLessons) * 100) : 0;

  let quizzesAttempted = 0;
  let bestPercentSum = 0;
  for (const lesson of lessons) {
    const entry = progress.quizScores[lesson.id];
    if (entry && entry.total > 0) {
      quizzesAttempted += 1;
      bestPercentSum += Math.round((entry.bestScore / entry.total) * 100);
    }
  }
  const averageQuizPercent =
    quizzesAttempted > 0 ? Math.round(bestPercentSum / quizzesAttempted) : 0;

  const wordsLearned = progress.learnedWords.length;
  const wordsPercent =
    totalVocabCount > 0 ? Math.round((wordsLearned / totalVocabCount) * 100) : 0;

  const dueWordsCount =
    allTerms.length > 0
      ? getDueWordIds(allTerms, progress.srsState, now).length
      : Math.max(0, totalVocabCount - wordsLearned);

  const missedCount = Object.values(progress.missedQuestions).filter((m) => m.misses > 0).length;

  let overallMasteryPercent = 0;
  if (lessons.length > 0) {
    const sum = lessons.reduce((acc, l) => {
      const vocabIds = allTerms.filter((t) => t.lessonId === l.id).map((t) => t.id);
      return acc + computeLectureMastery(l, vocabIds, progress);
    }, 0);
    overallMasteryPercent = Math.round(sum / lessons.length);
  }

  return {
    lessonsCompleted,
    totalLessons,
    lessonPercent,
    quizzesAttempted,
    averageQuizPercent,
    wordsLearned,
    totalVocabCount,
    wordsPercent,
    dueWordsCount,
    missedCount,
    overallMasteryPercent,
  };
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const EMPTY_PROGRESS: ProgressState = {
  completedLessons: [],
  completedSections: {},
  sectionChecks: {},
  quizScores: {},
  learnedWords: [],
  srsState: {},
  missedQuestions: {},
  studyPathSteps: {},
  lastLessonId: null,
  lastReviewedAt: null,
  fontScale: 'md',
};

const STORAGE_KEY = 'britain-unfolded-progress-v1';

export function normalizeProgress(raw: unknown): ProgressState {
  if (!raw || typeof raw !== 'object') return EMPTY_PROGRESS;
  const parsed = raw as Partial<ProgressState>;
  return {
    completedLessons: Array.isArray(parsed.completedLessons)
      ? parsed.completedLessons.filter((n) => typeof n === 'number')
      : [],
    completedSections:
      parsed.completedSections && typeof parsed.completedSections === 'object'
        ? parsed.completedSections
        : {},
    sectionChecks:
      parsed.sectionChecks && typeof parsed.sectionChecks === 'object'
        ? parsed.sectionChecks
        : {},
    quizScores:
      parsed.quizScores && typeof parsed.quizScores === 'object' ? parsed.quizScores : {},
    learnedWords: Array.isArray(parsed.learnedWords)
      ? parsed.learnedWords.filter((id) => typeof id === 'string')
      : [],
    srsState: parsed.srsState && typeof parsed.srsState === 'object' ? parsed.srsState : {},
    missedQuestions:
      parsed.missedQuestions && typeof parsed.missedQuestions === 'object'
        ? parsed.missedQuestions
        : {},
    studyPathSteps:
      parsed.studyPathSteps && typeof parsed.studyPathSteps === 'object'
        ? parsed.studyPathSteps
        : {},
    lastLessonId: typeof parsed.lastLessonId === 'number' ? parsed.lastLessonId : null,
    lastReviewedAt: typeof parsed.lastReviewedAt === 'number' ? parsed.lastReviewedAt : null,
    fontScale:
      parsed.fontScale === 'sm' || parsed.fontScale === 'md' || parsed.fontScale === 'lg'
        ? parsed.fontScale
        : 'md',
  };
}

export function loadProgress(): ProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_PROGRESS;
    return normalizeProgress(JSON.parse(raw));
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function saveProgress(state: ProgressState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors on constrained devices
  }
}

export function speakEnglishWord(word: string): boolean {
  try {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return false;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = 'en-GB';
    utterance.rate = 0.88;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}
