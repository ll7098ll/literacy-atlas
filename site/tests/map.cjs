const assert = require('node:assert/strict');
const start = require('./render.cjs');
const source = require('../../outputs/literacy-map.json');

// Only the manuscript's cross-skill prerequisite proposals are solid links.
const skillFor = new Map(source.subgoals.map(g => [g.id, g.skill]));
const prerequisites = source.edges.filter(e => e.relation === 'proposed_prerequisite')
  .map(e => [skillFor.get(e.source), skillFor.get(e.target)])
  .filter(([a,b]) => a !== b).map(pair => pair.join('-')).sort();
const allSkills = source.skills.map(s => s.id).sort();

// Map entry and hierarchy must work both in the offline file and on the local server.
(async () => {
  const {page, browser, shot, errors, url} = await start();
  const visible = selector => page.locator(selector + ':visible').first();
  const station = id => visible('[data-station="' + id + '"][aria-pressed]');
  const skill = id => visible('#mapPanel [data-skill="' + id + '"]');
  const activity = id => visible('#mapPanel [data-jump="s/' + id + '"]');
  const action = name => visible('[data-action="' + name + '"]');
  const selected = async id => {
    await page.locator('[data-station="' + id + '"][aria-pressed="true"]:visible').first().waitFor();
    await visible('#mapPanel').waitFor();
  };
  const settle = () => page.evaluate(() => new Promise(done =>
    requestAnimationFrame(() => requestAnimationFrame(() => done()))));
  const openHome = async fragment => {
    await page.goto(url + (fragment || '#view=map'));
    await visible('#atlasMap').waitFor();
    await settle();
  };
  const openStages = (query='') => openHome('#view=map&chart=stages' + query);
  const node = id => visible('#skillNetwork button[data-node="' + id + '"]');
  const networkLayout = async (width,height,name) => {
    await page.setViewportSize({width,height});
    await openHome(width===1280?'#kind=k':'');
    await node('A1').waitFor();
    const {ids,issues,edges} = await page.evaluate(() => {
      const area = document.querySelector('#skillNetwork');
      const buttons = [...area.querySelectorAll('button[data-node]')];
      const issues=[], placed=[];
      for (const button of buttons) {
        const id = button.dataset.node, rect = button.getBoundingClientRect();
        const {left, right, top, bottom, width, height} = rect;
        if (!width || !height || left < -1 || top < -1 || right > innerWidth+1 || bottom > innerHeight+1 ||
          getComputedStyle(button).visibility==='hidden') issues.push([id,'화면 밖',rect.toJSON()]);
        if (!button.innerText.trim()) issues.push([id,'기능 이름 누락']);
        for (const el of [button,...button.querySelectorAll('*')]) {
          if (el.clientWidth && el.clientHeight && !el.closest('svg,.sr') &&
              (el.scrollWidth>el.clientWidth+2 || el.scrollHeight>el.clientHeight+2)) {
            issues.push([id,'글자 잘림',el.className,el.scrollWidth,el.clientWidth,el.scrollHeight,el.clientHeight]);
          }
        }
        for (const [other,box] of placed) {
          const x = Math.min(right,box.right)-Math.max(left,box.left);
          const y = Math.min(bottom,box.bottom)-Math.max(top,box.top);
          if (x>1 && y>1) issues.push([id,other,'기능 겹침']);
        }
        placed.push([id,rect]);
      }
      const box = id => placed.find(([key]) => key===id)?.[1];
      if (!(box('A1')?.top>box('G4')?.bottom)) issues.push('기초에서 심화까지 위로 배치');
      const edges=[...area.querySelectorAll('svg path[data-edge]')].map(path => {
        const len=path.getTotalLength(), bounds=area.getBoundingClientRect();
        if (!len) issues.push([path.dataset.edge,'빈 연결선']);
        for(let i=0;i<len;i+=3) {
          const pt=path.getPointAtLength(i);
          const x=bounds.left+pt.x, y=bounds.top+pt.y;
          const inside=placed.find(([,b])=>x>b.left+1 && x<b.right-1 && y>b.top+1 && y<b.bottom-1);
          if(inside){issues.push([path.dataset.edge,'연결선이 기능을 가림',inside[0]]);break}
        }
        return {key:path.dataset.edge, origin:path.dataset.origin};
      });
      return {ids:placed.map(([id])=>id).sort(),issues,edges};
    });
    if (name) await shot('network-' + name);
    assert.deepEqual(ids,allSkills);
    assert.deepEqual(issues,[],width+'×'+height+' 기능 배치 '+JSON.stringify(issues));
    assert.equal(prerequisites.length,18);
    assert.deepEqual(edges.filter(e=>e.origin==='source').map(e=>e.key).sort(),prerequisites);
    assert(edges.every(e=>['source','practice'].includes(e.origin)));
    assert.equal(new Set(edges.map(e=>e.key)).size,edges.length);
    const paths=edges.map(e=>e.key.split('-'));
    assert.deepEqual([...new Set(paths.flat())].sort(),allSkills);
    // A revisit loop belongs in the goal detail, not in the prerequisite tree.
    const pending=new Set(allSkills);
    while (pending.size) {
      const next=[...pending].find(id=>!paths.some(([from,to])=>to===id && pending.has(from)));
      assert(next,'기능 위계에 순환 발생 '+[...pending].join(', '));
      pending.delete(next);
    }
  };
  const networkFlow = async mobile => {
    const selectedNode = id => visible('#skillNetwork [data-node="'+id+'"][aria-pressed="true"]').waitFor();
    if (mobile) await node('B2').click();
    else await node('B2').press('Enter');
    await selectedNode('B2');
    assert.equal(await node('B1').getAttribute('data-role'),'before');
    assert.equal(await node('B3').getAttribute('data-role'),'after');
    await settle();
    await shot(mobile?'network-mobile-select':'network-select');
    await action('clearNode').click();
    await settle();
    assert.equal(await page.locator('#skillNetwork button[data-node][aria-pressed=true]').count(),0);
    await node('B2').click();
    await selectedNode('B2');
    if (await action('showGoals').isVisible()) await action('showGoals').click();
    await activity('B2').click();
    assert.match(await visible('#detail h1').innerText(),/음절 조립/);
    await action('map').click();
    await selectedNode('B2');
  };
  const layout = async (width, height) => {
    await page.setViewportSize({width, height});
    await settle();
    const checks = await page.evaluate(() => {
      const overflow = [];
      for (const el of document.querySelectorAll('html,body,#app,#app>header,#atlasMap,#mapPanel')) {
        if(el.clientWidth && el.scrollWidth > el.clientWidth + 2) {
          overflow.push([el.id || el.tagName,el.clientWidth,el.scrollWidth]);
        }
      }
      const coords = {};
      for (const el of document.querySelectorAll('#atlasMap [data-station][aria-pressed]')) {
        const box = el.getBoundingClientRect();
        if (box.width && box.height) coords[el.dataset.station] = {
          center: box.y + box.height / 2, left:box.left, right:box.right,
          top:box.top, bottom:box.bottom
        };
      }
      return {overflow, coords};
    });
    assert.deepEqual(checks.overflow, [], width + 'px 페이지 가로 넘침');
    const points = checks.coords;
    const path = ['A','B','C','D','E','F','G'];
    for (const id of path) {
      assert(points[id], width + 'px 지도에 없는 지점 ' + id);
      assert(points[id].left >= -1 && points[id].right <= width + 1, width + 'px 지도 밖 지점 ' + id);
      assert(points[id].top >= 0 && points[id].bottom <= height - 6, width + '×' + height + ' 첫 화면에서 잘린 지점 ' + id);
    }
    for (const [a,b] of ['AB','BC','CD','CE','DF','EF','FG']) {
      assert(points[a].center > points[b].center, width + 'px 단계 순서 ' + a + ' → ' + b);
    }
    for (const [i,a] of path.entries()) for(const b of path.slice(i+1)) {
      const x = points[a], y = points[b];
      const overlapX = Math.min(x.right,y.right) - Math.max(x.left,y.left);
      const overlapY = Math.min(x.bottom,y.bottom) - Math.max(x.top,y.top);
      assert(overlapX <= 1 || overlapY <= 1, width + 'px 겹치는 지점 ' + a + ', ' + b);
    }
  };
  try {
    await networkLayout(1440,960,'home');
    await networkFlow(false);
    await networkLayout(1280,800,'laptop');
    await networkLayout(1920,1080);
    await networkLayout(1152,720);
    await networkLayout(1024,768);
    await networkLayout(900,710);
    await networkLayout(820,680);
    await networkLayout(759,689,'tablet');
    await networkLayout(672,670);
    await networkLayout(600,600);
    await networkLayout(320,568,'small');
    await networkLayout(430,890);
    await networkLayout(390,844,'mobile');
    await networkFlow(true);
    await action('zoomMap').click();
    assert.equal(await action('zoomMap').getAttribute('aria-pressed'),'true');
    await visible('#goalNetwork [data-cluster="B2"]').waitFor();
    await action('zoomMap').click();
    assert.equal(await action('zoomMap').getAttribute('aria-pressed'),'false');
    await openHome('#view=map&skill=F1');
    assert.equal(await node('F4').getAttribute('data-role'),'after');
    await action('showGoals').click();
    await visible('#mapPanel [data-node="F4"]').click();
    assert.equal(await node('F4').getAttribute('aria-pressed'),'true');
    await page.goBack();
    await visible('#skillNetwork [data-node="F1"][aria-pressed=true]').waitFor();
    await page.setViewportSize({width:1440,height:960});
    await openHome('#view=map&skill=B3');
    await visible('#skillNetwork [data-node="B3"][aria-pressed="true"]').waitFor();
    await openHome('');
    await action('stages').click();
    await station('A').waitFor();
    await action('network').click();
    await node('A1').waitFor();
    console.log('OK 한 화면에 36개 기능, 원고 선행 관계 18개, 기초·다음 기능 강조와 해제, 수업 복귀, 지도 전환');

    await openStages();
    await layout(1440,960);
    await shot('map-home');
    await openStages('&kind=k');
    await layout(1280,800);
    await shot('map-laptop');
    await layout(1440,960);
    const observed = [];
    for (const id of 'ABCDEFGHS') {
      const expected = [1,2,3,4].map(i => id+i);
      if (id==='C') expected.push('E1');
      if (id==='E') expected.shift();
      // The initial station can already be active on load.
      if(await station(id).getAttribute('aria-pressed') !== 'true') await station(id).click();
      await selected(id);
      for(const code of expected) {
        await skill(code).waitFor();
        observed.push(code);
      }
      if (id === 'D') { await settle(); await shot('map-branch'); }
    }
    assert.deepEqual(observed.sort(), await page.evaluate(() => ATLAS.d.skills.map(s=>s.id).sort()));
    console.log('OK 6단계, 읽기·쓰기 분기, 공통 기능 포함 36개');
    const checked=await page.evaluate(()=>{
      const goals=new Set(),selections=[];
      for(const s of ATLAS.d.skills) {
        const div=document.createElement('div');
        div.innerHTML=window.goalGraph(s.id);
        for(const el of div.querySelectorAll('a.gg-node')) {
          const id=el.querySelector('b').textContent;
          if(el.dataset.jump!=='s/'+s.id||s.subgoals[Number(el.dataset.to)-1]!==id)throw Error(id);
          goals.add(id);
        }
        for(const btn of div.querySelectorAll('[data-skill]')){
          if(!window.LiteracyMap.stationOf(btn.dataset.skill))throw Error(btn.dataset.skill);
          selections.push(btn.dataset.skill);
        }
      }
      return [goals.size,selections.length];
    });
    assert.deepEqual(checked,[108,48]);
    console.log('OK 세부 목표 108개, 기능 간 양방향 이동 48개');

    await station('C').focus();
    await page.keyboard.press('Enter');
    await selected('C');
    await skill('C4').click();
    await activity('C4').waitFor();
    await settle();
    await shot('map-skill');
    await page.reload();
    await selected('C');
    await activity('C4').click();
    await visible('#detail h1').waitFor();
    assert.match(await page.innerText('#detail h1'),/조건과 예외/);
    await action('map').click();
    await selected('C');
    await activity('C4').waitFor();
    await action('catalog').click();
    await visible('#catalog').waitFor();
    await action('home').click();
    await visible('.iq-main').waitFor();
    await action('map').click();
    await visible('#atlasMap').waitFor();
    await page.fill('#query','기사 30분');
    await visible('#detail h1').waitFor();
    assert.match(await page.innerText('#detail h1'),/기사 제목/);
    await openStages('&skill=B3');
    await selected('B');
    await page.locator('.gg-more summary').click();
    await page.locator('.gg-more [data-skill="B2"]').click();
    await activity('B2').waitFor();
    await page.goBack();
    await activity('B3').waitFor();
    await openStages('&station=C');
    await page.locator('[data-move="E"]').click();
    await selected('E');
    await page.locator('[data-move="F"]').click();
    await selected('F');
    await page.locator('[data-move="E"]').click();
    await selected('E');
    console.log('OK 키보드, 지도에서 수업 자료 열기, 지도 복귀, 자료 찾기와 통합 검색');

    // Fresh navigation at each width avoids reusing a scrolled panel from desktop.
    for (const [width,height] of [[1920,1080],[1100,780],[1024,768],[900,710],[820,1050],[768,1024],[759,689],[600,600],[430,890],[320,568],[320,700],[390,844]]) {
      await page.setViewportSize({width,height});
      await openStages();
      await layout(width,height);
      if (width===1024) await shot('map-tablet');
      if (width===320) await shot('map-small');
      if (width===390) await shot('map-mobile');
    }
    await station('B').click();
    await selected('B');
    await skill('B3').click();
    await activity('B3').waitFor();
    await settle();
    await shot('map-mobile-skill');
    await activity('B3').click();
    await visible('#detail h1').waitFor();
    assert.match(await page.innerText('#detail h1'),/소리와 표기/);
    assert.deepEqual(errors,[]);
    console.log('OK 지도 320–1920px, 모바일 기능 선택과 자료 이동');
  } finally {
    await browser.close();
  }
})().catch(error => { console.error(error); process.exitCode=1; });
