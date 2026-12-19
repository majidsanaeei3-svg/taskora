import { test } from 'node:test';
import assert from 'node:assert/strict';
import fa from '../../frontend/assets/js/locales/fa.js';
import en from '../../frontend/assets/js/locales/en.js';
import { ALL_ROUTES, NAVIGATION } from '../../frontend/assets/js/navigation.js';

test('fa and en dictionaries define exactly the same keys', () => {
  assert.deepEqual(Object.keys(fa).sort(), Object.keys(en).sort());
});

test('no translation value is empty', () => {
  for (const dict of [fa, en]) {
    for (const [key, value] of Object.entries(dict)) {
      assert.ok(typeof value === 'string' && value.trim().length > 0, `empty value for ${key}`);
    }
  }
});

test('placeholder tokens match between languages', () => {
  const tokens = (s) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
  for (const key of Object.keys(fa)) {
    assert.deepEqual(tokens(fa[key]), tokens(en[key]), `placeholder mismatch for ${key}`);
  }
});

test('every navigation route has a title, description, and group label in both languages', () => {
  for (const item of ALL_ROUTES) {
    for (const dict of [fa, en]) {
      assert.ok(dict[`nav.${item.id}`], `missing nav.${item.id}`);
      assert.ok(dict[`view.${item.id}.desc`], `missing view.${item.id}.desc`);
    }
  }
  for (const group of NAVIGATION) {
    assert.ok(fa[`nav.group.${group.id}`] && en[`nav.group.${group.id}`], `missing group ${group.id}`);
  }
});

test('navigation route ids are unique', () => {
  const ids = ALL_ROUTES.map((r) => r.id);
  assert.equal(new Set(ids).size, ids.length);
});
