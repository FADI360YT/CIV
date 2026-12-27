import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseAnnotatedText,
  stripAnnotations,
  calculateQuizScore,
  isOrderAnswerCorrect,
  filterGlossaryTerms,
  searchLectures,
  scheduleWordReview,
  getDueWordIds,
  getLectureSectionProgress,
  computeLectureMastery,
  computeProgressSummary,
  normalizeProgress,
  EMPTY_PROGRESS,
} from './studyLogic';
import { LESSONS } from '../data/curriculum';
import { GLOSSARY_TERMS, GLOSSARY_MAP } from '../data/glossary';

test('parseAnnotatedText splits plain text and interactive vocabulary markers', () => {
  const result = parseAnnotatedText(
    'The UK is a [[sovereign|sovereign state]] with a clear [[distinction|distinction]].'
  );
  assert.equal(result.length, 5);
  assert.deepEqual(result[0], { type: 'text', value: 'The UK is a ' });
  assert.deepEqual(result[1], { type: 'vocab', termId: 'sovereign', display: 'sovereign state' });
  assert.deepEqual(result[2], { type: 'text', value: ' with a clear ' });
  assert.deepEqual(result[3], { type: 'vocab', termId: 'distinction', display: 'distinction' });
  assert.deepEqual(result[4], { type: 'text', value: '.' });
});

test('stripAnnotations returns clean readable text without markup', () => {
  assert.equal(
    stripAnnotations('A [[decisive|decisive]] victory in [[cavalry|cavalry]].'),
    'A decisive victory in cavalry.'
  );
});

test('every inline vocab marker across all 7 lessons resolves to an entry in GLOSSARY_MAP', () => {
  const missing: string[] = [];
  for (const lesson of LESSONS) {
    for (const section of lesson.sections) {
      for (const p of section.paragraphs) {
        const segments = parseAnnotatedText(p);
        for (const seg of segments) {
          if (seg.type === 'vocab' && !GLOSSARY_MAP[seg.termId]) {
            missing.push(`L${lesson.id}:${seg.termId}`);
          }
        }
      }
    }
  }
  assert.deepEqual(missing, [], `Missing glossary entries: ${missing.join(', ')}`);
});

test('all 7 lectures include PDF links, section page refs, mini-checks, and valid ordering quizzes', () => {
  assert.equal(LESSONS.length, 7);
  for (const lesson of LESSONS) {
    assert.ok(lesson.pdfUrl && lesson.pdfUrl.endsWith('.pdf'), `Missing pdfUrl on L${lesson.id}`);
    assert.ok(lesson.quiz.length >= 8, `Expected >=8 quiz questions on L${lesson.id}, got ${lesson.quiz.length}`);
    for (const sec of lesson.sections) {
      assert.ok(sec.pdfPage, `Missing pdfPage on ${sec.id}`);
      assert.ok(sec.miniCheck, `Missing miniCheck on ${sec.id}`);
      assert.ok(sec.miniCheck.correctIndex >= 0 && sec.miniCheck.correctIndex < sec.miniCheck.options.length);
    }
    for (const q of lesson.quiz) {
      if (q.category === 'order') {
        assert.ok(q.correctOrder, `Missing correctOrder on ${q.id}`);
        assert.equal(q.correctOrder.length, q.options.length);
        const sorted = [...q.correctOrder].sort((a, b) => a - b);
        assert.deepEqual(sorted, q.options.map((_, i) => i));
      }
    }
  }
});

test('calculateQuizScore supports MCQ, chronological ordering, and missedIds tracking', () => {
  const l1 = LESSONS[0];
  assert.equal(isOrderAnswerCorrect([2, 1, 3, 0], [2, 1, 3, 0]), true);
  assert.equal(isOrderAnswerCorrect([2, 1, 3, 0], [1, 2, 3, 0]), false);

  const mcq: Record<string, number> = {};
  const ord: Record<string, number[]> = {};
  for (const q of l1.quiz) {
    if (q.category === 'order' && q.correctOrder) ord[q.id] = q.correctOrder;
    else mcq[q.id] = q.correctIndex;
  }
  const full = calculateQuizScore(l1.quiz, mcq, ord);
  assert.equal(full.percentage, 100);
  assert.deepEqual(full.missedIds, []);

  // Break one order answer
  const orderQ = l1.quiz.find((q) => q.category === 'order')!;
  ord[orderQ.id] = [0, 1, 2, 3];
  const partial = calculateQuizScore(l1.quiz, mcq, ord);
  assert.equal(partial.score, l1.quiz.length - 1);
  assert.deepEqual(partial.missedIds, [orderQ.id]);
});

test('scheduleWordReview schedules escalating intervals and handles hard lapses', () => {
  const now = 1_700_000_000_000;
  const hard = scheduleWordReview(undefined, 'hard', now);
  assert.equal(hard.reps, 0);
  assert.equal(hard.lapses, 1);
  assert.ok(hard.nextReview > now);

  const g1 = scheduleWordReview(undefined, 'good', now);
  assert.equal(g1.intervalDays, 1);
  const g2 = scheduleWordReview(g1, 'good', now);
  assert.equal(g2.intervalDays, 3);
  const g3 = scheduleWordReview(g2, 'good', now);
  assert.ok(g3.intervalDays >= 7);

  const mastered = scheduleWordReview(undefined, 'mastered', now);
  assert.equal(mastered.intervalDays, 14);

  const dueNow = getDueWordIds(
    GLOSSARY_TERMS.slice(0, 2),
    { [GLOSSARY_TERMS[0].id]: mastered },
    now
  );
  assert.deepEqual(dueNow, [GLOSSARY_TERMS[1].id]);
});

test('filterGlossaryTerms and searchLectures work for English and Arabic', () => {
  const byEn = filterGlossaryTerms(GLOSSARY_TERMS, 'armada', 'all');
  assert.equal(byEn.length, 1);
  assert.equal(byEn[0].id, 'armada');

  const byAr = filterGlossaryTerms(GLOSSARY_TERMS, 'أسطول', 'all');
  assert.ok(byAr.some((t) => t.id === 'armada'));

  const hitsEn = searchLectures(LESSONS, 'Domesday');
  assert.ok(hitsEn.some((h) => h.lessonId === 4));

  const hitsAr = searchLectures(LESSONS, 'الأرمادا');
  assert.ok(hitsAr.some((h) => h.lessonId === 7));
});

test('progress helpers compute mastery and normalize legacy localStorage payloads', () => {
  const legacy = normalizeProgress({
    completedLessons: [1],
    completedSections: { '1:l1-intro': true },
    learnedWords: ['sovereign'],
  });
  assert.deepEqual(legacy.srsState, {});
  assert.deepEqual(legacy.missedQuestions, {});
  assert.equal(legacy.fontScale, 'md');

  const l1 = LESSONS[0];
  const secProgress = getLectureSectionProgress(l1, {
    '1:l1-intro': true,
    '1:l1-isles': true,
  });
  assert.equal(secProgress.done, 2);

  const l1Vocab = GLOSSARY_TERMS.filter((t) => t.lessonId === 1).map((t) => t.id);
  const fullState = {
    ...EMPTY_PROGRESS,
    completedLessons: [1],
    completedSections: Object.fromEntries(l1.sections.map((s) => [`1:${s.id}`, true])),
    quizScores: { 1: { bestScore: l1.quiz.length, total: l1.quiz.length, attempts: 1 } },
    learnedWords: l1Vocab,
  };
  assert.equal(computeLectureMastery(l1, l1Vocab, fullState), 100);

  const summary = computeProgressSummary(LESSONS, GLOSSARY_TERMS.length, fullState, GLOSSARY_TERMS);
  assert.equal(summary.lessonsCompleted, 1);
  assert.equal(summary.averageQuizPercent, 100);
  assert.ok(summary.overallMasteryPercent > 0);
});
