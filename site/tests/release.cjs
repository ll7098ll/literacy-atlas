const test = require('node:test');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const publish = require('../publish-release.cjs');

function fixture(annotated = true) {
  const repo = {owner: 'example', repo: 'atlas'};
  const tag = 'v12.30.4', commit = 'a'.repeat(40);
  const zip = Buffer.from('test offline bundle');
  const sha256 = createHash('sha256').update(zip).digest('hex');
  const releases = [], writes = [];
  const state = {sha: commit};
  const git = {
    async getRef({ref}) {
      assert.equal(ref, 'tags/' + tag);
      const object = annotated ? {type: 'tag', sha: 'tag-object'} : {type: 'commit', sha: state.sha};
      return {data: {object}};
    },
    async getTag({tag_sha}) {
      assert.equal(tag_sha, 'tag-object');
      return {data: {object: {type: 'commit', sha: state.sha}}};
    }
  };
  const repos = {
    listReleases() {},
    async createRelease(options) {
      assert.equal(options.draft, true);
      assert.equal(options.tag_name, tag);
      assert.equal(options.target_commitish, commit);
      assert(options.body.includes(commit) && options.body.includes(sha256));
      writes.push('draft');
      releases.push({...options, id: 1, assets: []});
      return {data: releases[0]};
    },
    async uploadReleaseAsset({release_id, name, data, headers}) {
      assert.equal(release_id, 1);
      assert.equal(name, 'literacy-atlas-v12.30.4.zip');
      assert.equal(headers['content-type'], 'application/zip');
      assert.deepEqual(data, zip);
      writes.push('upload');
      const asset = {name, size: data.length, digest: 'sha256:' + sha256, state: 'uploaded'};
      releases[0].assets.push(asset);
      return {data: asset};
    },
    async updateRelease({release_id, draft, prerelease}) {
      assert.equal(release_id, 1);
      assert.equal(releases[0].assets.length, 1);
      assert.equal(draft, false);
      assert.equal(prerelease, false);
      writes.push('publish');
      return {data: Object.assign(releases[0], {draft, prerelease})};
    }
  };
  const github = {rest: {git, repos}, paginate: async () => releases};
  const run = options => publish({github, repo, ref: 'refs/tags/' + tag, commit, zip, sha256, ...options});
  return {run, state, writes, releases, repos, github};
}

for (const annotated of [true, false]) {
  test((annotated ? '주석' : '경량') + ' 태그로 한 번만 게시', async () => {
    const {run, writes} = fixture(annotated);
    await run();
    await run();
    assert.deepEqual(writes, ['draft', 'upload', 'publish']);
  });
}

test('브랜치, 사전 버전, 잘못된 해시, 변경된 태그를 차단', async () => {
  const {run, state, writes} = fixture();
  for (const ref of ['refs/heads/main', 'refs/tags/v1.0.0-rc.1', 'refs/tags/v1.0', 'refs/tags/v1x0x0']) {
    await assert.rejects(run({ref}));
  }
  await assert.rejects(run({sha256: 'invalid'}));
  state.sha = 'b'.repeat(40);
  await assert.rejects(run(), /커밋이 바뀌었습니다/);
  assert.deepEqual(writes, []);
});

test('업로드 도중 태그가 이동하면 초안을 공개하지 않고 재실행 시 첨부를 재사용', async () => {
  const {run, state, repos, writes} = fixture();
  const upload = repos.uploadReleaseAsset;
  repos.uploadReleaseAsset = async args => {
    state.sha = 'b'.repeat(40);
    return upload(args);
  };
  await assert.rejects(run(), /커밋이 바뀌었습니다/);
  assert.deepEqual(writes, ['draft', 'upload']);
  state.sha = 'a'.repeat(40);
  await run();
  assert.deepEqual(writes, ['draft', 'upload', 'publish']);
});

test('동일 이름의 다른 파일과 수동 초안은 보존', async () => {
  const {run, releases, writes} = fixture();
  const release = await run();
  release.assets[0].digest = 'sha256:other';
  await assert.rejects(run(), /SHA-256/);
  releases[0] = {tag_name: release.tag_name, draft: true, name: '직접 작성', assets: []};
  await assert.rejects(run(), /초안/);
  assert.deepEqual(writes, ['draft', 'upload', 'publish']);
});

test('이미 공개된 릴리스 조회 중 태그가 이동하면 이전 ZIP을 첨부하지 않음', async () => {
  const {run, releases, state, github, writes} = fixture();
  releases.push({tag_name: 'v12.30.4', id: 1, draft: false, prerelease: false, assets: []});
  github.paginate = async () => {
    state.sha = 'b'.repeat(40);
    return releases;
  };
  await assert.rejects(run(), /커밋이 바뀌었습니다/);
  assert.deepEqual(writes, []);
});
