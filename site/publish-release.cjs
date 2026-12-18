// Called only for a version tag. Never move a tag or replace a published file.
const {createHash} = require('node:crypto');
const assert = require('node:assert/strict');

module.exports = async function publish({github, repo, ref, commit, sha256, zip}) {
  assert.match(ref, /^refs\/tags\/v[0-9]+\.[0-9]+\.[0-9]+$/);
  assert.equal(createHash('sha256').update(zip).digest('hex'), sha256, '빌드한 ZIP과 내려받은 ZIP이 다릅니다.');
  const tag = ref.slice('refs/tags/'.length);
  const {git, repos} = github.rest;
  const checkTag = async () => {
    const {data} = await git.getRef({...repo, ref: 'tags/' + tag});
    let object = data.object;
    while (object.type === 'tag') {
      object = (await git.getTag({...repo, tag_sha: object.sha})).data.object;
    }
    assert.equal(object.type, 'commit');
    assert.equal(object.sha, commit, '빌드 중 태그의 대상 커밋이 바뀌었습니다.');
  };

  const name = `literacy-atlas-${tag}.zip`;
  const title = '문해력 도감 교사판 ' + tag;
  const body = [
    '## 오프라인에서 열기',
    '아래 **Assets**에서 **문해력 도감 교사판 오프라인 ZIP** (`' + name + '`)을 내려받아 압축을 모두 풉니다.',
    '`index.html`과 `[별책5] 국어과 교육과정.pdf`를 같은 폴더에 두고 `index.html`을 브라우저로 여세요. 외부 자료 링크는 인터넷 연결이 필요합니다.',
    '## 파일 확인',
    `- 기준 커밋 [${commit.slice(0, 7)}](https://github.com/${repo.owner}/${repo.repo}/commit/${commit})\n` +
    '- ZIP 크기 ' + zip.length.toLocaleString('ko-KR') + '바이트\n- SHA-256 `' + sha256 + '`'
  ].join('\n\n');

  // A previous run may have stopped after creating a draft or uploading its ZIP.
  const all = await github.paginate(repos.listReleases, {...repo, per_page: 100});
  let release = all.find(item => item.tag_name === tag);
  await checkTag();
  if (!release) {
    release = (await repos.createRelease({
      ...repo, tag_name: tag, target_commitish: commit, name: title, body, draft: true, prerelease: false
    })).data;
  }
  assert(!release.prerelease, '기존 사전 릴리스는 자동으로 변경하지 않습니다.');
  if (release.draft) {
    assert(release.name === title && release.body?.replaceAll('\r\n', '\n') === body, '다른 릴리스 초안이 있습니다. 내용을 확인하세요.');
  }
  const target = {...repo, release_id: release.id};
  let asset = release.assets.find(file => file.name === name);
  if (!asset) {
    await checkTag();
    asset = (await repos.uploadReleaseAsset({
      ...target, name, label: '문해력 도감 교사판 오프라인 ZIP',
      headers: {'content-type': 'application/zip'}, data: zip
    })).data;
  }
  assert.equal(asset.state, 'uploaded');
  assert.equal(asset.size, zip.length);
  assert.equal(asset.digest, 'sha256:' + sha256, '첨부 파일의 SHA-256이 다릅니다. 기존 파일은 보존합니다.');
  await checkTag();
  if (release.draft) {
    release = (await repos.updateRelease({...target, draft: false, prerelease: false})).data;
  }
  assert(!release.draft && !release.prerelease, '정식 릴리스 게시 여부를 확인하세요.');
  return release;
};
