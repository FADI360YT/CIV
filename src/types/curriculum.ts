export type VocabLevel = 'B1+' | 'B2' | 'C1' | 'Term';

export interface VocabTerm {
  id: string;
  word: string;
  level: VocabLevel;
  arabic: string;
  simpleEn: string;
  arabicNote: string;
  lessonId: number;
}

export interface LessonFact {
  label: string;
  value: string;
  arabicLabel: string;
}

export interface SectionMiniCheck {
  id: string;
  question: string;
  questionAr: string;
  options: string[];
  correctIndex: number;
  explanationAr: string;
}

export interface LessonSection {
  id: string;
  heading: string;
  headingAr: string;
  pdfPage?: string;
  /** Supports inline annotated vocabulary syntax: [[termId|display text]] */
  paragraphs: string[];
  arabicTranslation: string[];
  callout?: {
    title: string;
    text: string;
    arabicText: string;
  };
  facts?: LessonFact[];
  miniCheck?: SectionMiniCheck;
}

export type QuizCategory =
  | 'fact'
  | 'order'
  | 'cause'
  | 'comparison'
  | 'true-false'
  | 'map';

export interface QuizQuestion {
  id: string;
  category?: QuizCategory;
  sectionId?: string;
  question: string;
  questionAr: string;
  options: string[];
  correctIndex: number;
  /** Only for category === 'order': correct order of indices into `options` */
  correctOrder?: number[];
  explanationEn: string;
  explanationAr: string;
}

export interface KeyDateItem {
  year: string;
  title: string;
  titleAr: string;
  detail: string;
  detailAr: string;
}

export type InteractiveKind =
  | 'british-isles'
  | 'roman-britain'
  | 'nordic-invasions'
  | 'hastings-1066'
  | 'henry-vii'
  | 'henry-viii'
  | 'elizabeth-i';

export interface Lesson {
  id: number;
  code: string;
  title: string;
  titleAr: string;
  eraLabel: string;
  summaryEn: string;
  summaryAr: string;
  readMinutes: number;
  pdfUrl?: string;
  pdfPages?: number;
  quote?: {
    text: string;
    source: string;
    arabic: string;
  };
  image?: {
    src: string;
    alt: string;
    caption: string;
    captionAr: string;
    cropScale?: boolean;
  };
  interactive: InteractiveKind;
  keyDates: KeyDateItem[];
  sections: LessonSection[];
  quiz: QuizQuestion[];
}

export interface TimelineEntry {
  id: string;
  year: string;
  sortYear: number;
  era: 'ancient' | 'nordic-norman' | 'tudor' | 'union';
  lessonId: number;
  title: string;
  titleAr: string;
  summaryEn: string;
  summaryAr: string;
}

export type ReviewRating = 'hard' | 'good' | 'easy' | 'mastered';

export interface WordReviewState {
  intervalDays: number;
  ease: number;
  reps: number;
  lapses: number;
  lastReviewed: number;
  nextReview: number;
  lastRating: ReviewRating;
}

export interface MissedQuestionRecord {
  questionId: string;
  lessonId: number;
  sectionId?: string;
  question: string;
  questionAr: string;
  misses: number;
  lastMissed: number;
}

export interface ProgressState {
  completedLessons: number[];
  completedSections: Record<string, boolean>;
  sectionChecks: Record<string, boolean>;
  quizScores: Record<
    number,
    { bestScore: number; total: number; attempts: number; lastAttemptAt?: number }
  >;
  learnedWords: string[];
  srsState: Record<string, WordReviewState>;
  missedQuestions: Record<string, MissedQuestionRecord>;
  studyPathSteps: Record<number, string[]>;
  lastLessonId: number | null;
  lastReviewedAt: number | null;
  fontScale: 'sm' | 'md' | 'lg';
}
