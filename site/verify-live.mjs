import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { pages } from './pages.mjs';

const hash = bytes => createHash('sha256').update(bytes).digest('hex');
const root = 'https://ll7098ll.github.io/literacy-atlas/';
const request = path => fetch(root + path, { redirect: 'error', signal: AbortSignal.timeout(30000) });
for (const file of pages) {
  const response = await request(file === 'index.html' ? '' : file.split('/').map(encodeURIComponent).join('/'));
  assert.equal(response.status, 200, file + ' HTTP ' + response.status);
  assert.equal(response.headers.get('content-type')?.split(';')[0], file.endsWith('.html') ? 'text/html' : 'application/pdf');
  const digest = hash(Buffer.from(await response.arrayBuffer()));
  assert.equal(digest, hash(readFileSync(file)), '로컬 파일과 배포본이 다릅니다. ' + file);
  console.log(file, digest);
}
for (const path of ['README.md', 'docs/maintenance.md', 'site/curriculum/official.json']) {
  const response = await request(path);
  await response.body?.cancel();
  assert.equal(response.status, 404, path + ' 공개 여부를 확인하세요.');
}
console.log(root, '배포 파일과 제외 경로 확인 완료');
