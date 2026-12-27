import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_VACANCIES } from './mockVacancies';
import { filterVacanciesByCategory } from '../utils/categoryFilter';
import { getPostLastDateMeta } from '../utils/lastDateFilter';
import { getCompactPostTitle } from '../utils/titleUtils';

const TARGET_ID = 'ugc-net-december-2026-answer-key';
const TARGET_LINK = 'https://examinationservices.nic.in/ExamSys27/Registration/Index.aspx';

test('UGC NET Answer Key post exists in INITIAL_VACANCIES with expected metadata', () => {
  const post = INITIAL_VACANCIES.find((v) => v.id === TARGET_ID);
  assert.ok(post, 'UGC NET Answer Key post should be present in INITIAL_VACANCIES');
  assert.equal(post.category, 'answer_key');
  assert.equal(post.status, 'answer_key_out');
  assert.equal(post.organization, 'UGC NET');
  assert.equal(post.createdAt, '2026-12-27');
  assert.equal(post.officialLinks.applyOnlineUrl, TARGET_LINK);
  assert.ok(
    Array.isArray(post.directLinks) && post.directLinks.some((l) => l.url === TARGET_LINK),
    'directLinks should contain the requested NIC Examination Services link'
  );
  assert.ok(
    getCompactPostTitle(post, 'hi').includes('UGC NET'),
    'Compact title should clearly identify UGC NET'
  );
});

test('UGC NET Answer Key post appears first in answer_key category and search', () => {
  const answerKeys = filterVacanciesByCategory(INITIAL_VACANCIES, 'answer_key');
  assert.ok(answerKeys.length >= 2, 'Expected at least 2 answer key posts');
  assert.equal(answerKeys[0].id, TARGET_ID, 'UGC NET Answer Key should sort first (newest)');

  const searched = filterVacanciesByCategory(INITIAL_VACANCIES, 'ALL', 'ugc net answer key');
  assert.ok(
    searched.some((v) => v.id === TARGET_ID),
    'Search for "ugc net answer key" should match the new post'
  );
});

test('getPostLastDateMeta handles non-fabricated objection deadline gracefully', () => {
  const post = INITIAL_VACANCIES.find((v) => v.id === TARGET_ID);
  assert.ok(post);
  const meta = getPostLastDateMeta(post, '2026-12-27');
  assert.equal(meta.state, 'none');
  assert.ok(meta.displayDate.length > 0);
});
