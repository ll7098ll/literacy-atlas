// Refuse to publish unexpected files, including leftovers from other builds.
import assert from 'node:assert/strict';
import { copyFileSync, lstatSync, mkdirSync, readdirSync } from 'node:fs';
import { pages } from './pages.mjs';

for (const prefix of ['', 'docs/']) {
  const dir = prefix ? 'dist/docs' : 'dist';
  mkdirSync(dir, { recursive: true });
  assert(lstatSync(dir).isDirectory(), '배포 폴더가 올바르지 않습니다. ' + dir);
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!prefix && entry.name === 'docs' && entry.isDirectory()) continue;
    assert(entry.isFile() && pages.includes(prefix + entry.name), '배포 목록 외 항목을 확인하세요. ' + dir + '/' + entry.name);
  }
}
for (const file of pages) copyFileSync(file, 'dist/' + file);
console.log('배포 준비 완료', pages);
