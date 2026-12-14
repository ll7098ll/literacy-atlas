import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

// Keep the offline pair separate from the additional web documents.
const offline = JSON.parse(readFileSync('site/release.json', 'utf8'));
assert.deepEqual(offline, ['index.html', '[별책5] 국어과 교육과정.pdf']);
export const pages = [
  ...offline,
  'docs/성취기준-연결-검토표.html',
  'docs/성취기준-갈래별-사고기능-점검.html',
  'docs/lesson-notes.pdf',
];
