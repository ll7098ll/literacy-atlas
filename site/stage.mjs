// Refuse to publish unexpected files, including leftovers from other builds.
import assert from 'node:assert/strict';
import { copyFileSync, lstatSync, mkdirSync, readdirSync, readFileSync } from 'node:fs';

const files = JSON.parse(readFileSync('site/release.json', 'utf8'));
assert.deepEqual(files, ['index.html', '[별책5] 국어과 교육과정.pdf']);
mkdirSync('dist', { recursive: true });
assert(lstatSync('dist').isDirectory(), '배포 폴더가 올바르지 않습니다.');
for (const entry of readdirSync('dist', { withFileTypes: true })) {
  assert(entry.isFile() && files.includes(entry.name), '배포 목록 외 항목을 확인하세요. dist/' + entry.name);
}
for (const file of files) copyFileSync(file, 'dist/' + file);
console.log('배포 준비 완료', files);
