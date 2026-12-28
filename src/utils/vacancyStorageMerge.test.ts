import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_VACANCIES } from '../data/mockVacancies';
import { filterVacanciesByCategory } from './categoryFilter';
import { mergeStoredVacanciesWithInitial } from './vacancyStorageMerge';

test('stale cached Railway Group D news post does not overwrite updated latest_job post', () => {
  const freshPost = INITIAL_VACANCIES.find((v) => v.id === 'railway-group-d-35600-vacancy-2026-news');
  assert.ok(freshPost);

  const staleCachedPost = {
    ...freshPost,
    category: 'news' as const,
    status: 'upcoming' as const,
    titleHi: 'रेलवे ग्रुप-D के 35,600 पदों पर जल्द आएगी भर्ती',
    shortTitleHi: 'रेलवे ग्रुप-D 35,600 पदों पर जल्द भर्ती (मंजूरी मिली)',
    updatedAt: '2026-12-19',
    deletedSectionKeys: ['application_fee', 'how_to_apply'],
  };

  const merged = mergeStoredVacanciesWithInitial({
    stored: [staleCachedPost],
    initialVacancies: INITIAL_VACANCIES,
  });

  const resolved = merged.find((v) => v.id === 'railway-group-d-35600-vacancy-2026-news');
  assert.ok(resolved);
  assert.equal(resolved.category, 'latest_job');
  assert.equal(resolved.status, 'active');
  assert.equal(resolved.updatedAt, '2026-12-28');
  assert.equal((resolved as { deletedSectionKeys?: string[] }).deletedSectionKeys, undefined);

  const latestJobs = filterVacanciesByCategory(merged, 'latest_job');
  assert.equal(latestJobs[0].id, 'railway-group-d-35600-vacancy-2026-news');
});
