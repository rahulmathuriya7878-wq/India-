import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_VACANCIES } from './mockVacancies';
import { filterVacanciesByCategory } from '../utils/categoryFilter';
import { resolveJobDates } from '../utils/dateUtils';
import { getPostLastDateMeta } from '../utils/lastDateFilter';
import { getCompactPostTitle } from '../utils/titleUtils';

const TARGET_ID = 'railway-group-d-35600-vacancy-2026-news';

test('Railway Group D 35,600 post is updated under latest_job with 10th pass qualification', () => {
  const post = INITIAL_VACANCIES.find((v) => v.id === TARGET_ID);
  assert.ok(post, 'Railway Group D post should exist in INITIAL_VACANCIES');
  assert.equal(post.category, 'latest_job');
  assert.equal(post.status, 'active');
  assert.equal(post.organization, 'Railway Board');
  assert.equal(post.updatedAt, '2026-12-28');
  assert.ok(post.qualification.includes('10th'), 'Qualification must include 10th pass');
  assert.ok(String(post.totalPosts).includes('35,600'), 'Total posts must show 35,600');
  assert.ok(
    getCompactPostTitle(post, 'hi').includes('35,600'),
    'Compact title should mention 35,600 posts'
  );
});

test('Railway Group D 35,600 post appears first in latest_job and is removed from news', () => {
  const latestJobs = filterVacanciesByCategory(INITIAL_VACANCIES, 'latest_job');
  assert.ok(latestJobs.length > 0, 'latest_job list must not be empty');
  assert.equal(latestJobs[0].id, TARGET_ID, 'Updated Railway Group D post should sort first in latest_job');

  const newsPosts = filterVacanciesByCategory(INITIAL_VACANCIES, 'news');
  assert.ok(
    !newsPosts.some((v) => v.id === TARGET_ID),
    'Post should no longer remain in news category after moving to latest_job'
  );
});

test('Railway Group D 35,600 apply dates resolve to 05 Jan 2027 - 03 Feb 2027', () => {
  const post = INITIAL_VACANCIES.find((v) => v.id === TARGET_ID);
  assert.ok(post);
  const dates = resolveJobDates(post);
  assert.equal(dates.applyStartDate, '2027-01-05');
  assert.equal(dates.applyLastDate, '2027-02-03');
  assert.equal(dates.feeLastDate, '2027-02-03');

  const meta = getPostLastDateMeta(post, '2026-12-28');
  assert.equal(meta.isoDate, '2027-02-03');
  assert.equal(meta.displayDate, '03/02/2027');
  assert.equal(meta.state, 'open');
});
