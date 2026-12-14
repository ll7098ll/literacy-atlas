const assert = require('node:assert/strict');
const start = require('./render.cjs');
const source = require('../../outputs/literacy-map.json');

// Test the complete world, including goals outside the current scroll window.
(async () => {
  const {page, browser, errors, shot, url} = await start();
  const action = key => page.locator('[data-action="'+key+'"]:visible').first();
  const goal = id => page.locator('#goalNetwork [data-goal="'+id+'"]');
  const pressed = id => page.locator('#goalNetwork [data-goal="'+id+'"][aria-pressed=true]').waitFor();
  const settle = () => page.evaluate(() => new Promise(resolve =>
    requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  const onScreen = async id => {
    await settle();
    assert(await goal(id).evaluate(el => {
      const b=el.getBoundingClientRect(), box=el.closest('.gm-window').getBoundingClientRect();
      return b.left>=box.left-1 && b.right<=box.right+1 && b.top>=box.top-1 && b.bottom<=box.bottom+1;
    }),id+' 선택 위치');
  };
  const geometry = async () => {
    await page.selectOption('#gmScope','all');
    await settle();
    const actual = await page.evaluate(() => {
      const board=document.querySelector('#goalNetwork');
      const issues=[], pairs=[], links=[], boxes=new Map();
      const clusters=[...board.querySelectorAll('[data-cluster]')];
      for (const el of board.querySelectorAll('button[data-goal]')) {
        const id=el.dataset.goal, rect=el.getBoundingClientRect();
        const group=el.closest('[data-cluster]'), frame=group.getBoundingClientRect();
        pairs.push(group.dataset.cluster+'/'+id);
        if (!rect.width || !rect.height || !el.querySelector('span').innerText.trim() ||
            rect.left<frame.left-1 || rect.right>frame.right+1 ||
            rect.top<frame.top-1 || rect.bottom>frame.bottom+1) issues.push([id,'위치 또는 제목']);
        for (const part of [el,...el.children]) {
          if (part.clientWidth && part.clientHeight &&
            (part.scrollHeight>part.clientHeight+2 || part.scrollWidth>part.clientWidth+2))
            issues.push([id,'글자 잘림',part.tagName]);
        }
        for (const [other,b] of boxes) {
          if (Math.min(rect.right,b.right)-Math.max(rect.left,b.left)>1 &&
              Math.min(rect.bottom,b.bottom)-Math.max(rect.top,b.top)>1)
            issues.push([id,other,'목표 겹침']);
        }
        boxes.set(id,rect);
      }
      for (const path of board.querySelectorAll('path[data-link]')) {
        const key=path.dataset.link, [from,to]=key.split('-');
        links.push(key+'/'+path.dataset.relation);
        const matrix=path.getScreenCTM(), size=path.getTotalLength();
        if(!size || !matrix){issues.push([key,'연결선 없음']);continue}
        const point=length=>path.getPointAtLength(length).matrixTransform(matrix);
        for(const [id,pt] of [[from,point(0)],[to,point(size)]]){
          const b=boxes.get(id);
          if (!b || pt.x<b.left-5 || pt.x>b.right+5 || pt.y<b.top-5 || pt.y>b.bottom+5)
            issues.push([key,id,'연결선 끝점']);
        }
        for(let i=2;i<size;i+=3){
          const {x,y}=point(i);
          const hit=[...boxes].find(([,b])=>x>b.left+1 && x<b.right-1 && y>b.top+1 && y<b.bottom-1);
          if(hit){issues.push([key,hit[0],'목표 관통']);break}
        }
      }
      return {clusters:clusters.length,pairs:pairs.sort(),links:links.sort(),issues};
    });
    assert.equal(actual.clusters,36);
    assert.equal(actual.pairs.length,108);
    assert.equal(actual.links.length,90);
    assert.deepEqual(actual.pairs,source.subgoals.map(g=>g.skill+'/'+g.id).sort());
    assert.deepEqual(actual.links,source.edges.map(e=>e.source+'-'+e.target+'/'+e.relation).sort());
    assert.deepEqual(actual.issues,[]);
    await page.selectOption('#gmScope','base');
    assert.equal(await page.locator('.gm-edge[data-kind=step_before]:visible').count(),0);
    await page.selectOption('#gmScope','normal');
  };
  try {
    for(const [width,height,name] of [[1440,960,'home'],[759,689,'tablet'],[390,844,'mobile']]){
      await page.setViewportSize({width,height});
      await page.goto(url+'#view=map&skill=B2');
      await action('zoomMap').click();
      await goal('B2c').waitFor();
      await onScreen('B2c');
      await shot('goals-'+name);
      await geometry();
      await goal('B2c').click();
      await pressed('B2c');
      for(const [id,role] of [['B2b','before'],['B3b','after'],['C2a','after']])
        assert.equal(await goal(id).getAttribute('data-role'),role,id);
      await settle();
      await shot('goals-select-'+name);
      await action('goalActivity').click();
      await page.locator('#detail h1:visible').waitFor();
      const params=new URLSearchParams(new URL(page.url()).hash.slice(1));
      assert.equal(params.get('item'),'s/B2');
      assert.equal(params.get('step'),'3');
      await action('map').click();
      await pressed('B2c');
      await page.locator('.gm-summary [data-goal="C2a"]').click();
      await pressed('C2a');
      await onScreen('C2a');
      await page.goBack();
      await pressed('B2c');
      await action('network').click();
      await page.locator('#skillNetwork [data-node="B2"][aria-pressed=true]').waitFor();
    }
    await page.goto(url+'#view=map&chart=goals&goal=B2c');
    await page.reload();
    await pressed('B2c');
    const boardWidth=()=>page.locator('#goalNetwork').evaluate(el=>el.getBoundingClientRect().width);
    const original=await boardWidth();
    await page.locator('[data-gm=plus]').click();
    assert(await boardWidth()>original);
    await page.locator('[data-gm=minus]').click();
    assert(Math.abs(await boardWidth()-original)<1);
    await page.selectOption('#gmLocate','C4');
    await onScreen('C4c');
    await goal('C4c').click();
    for(const id of ['C4a','C4b'])assert.equal(await goal(id).getAttribute('data-role'),'before');
    await page.selectOption('#gmLocate','S1');
    await goal('S1a').click();
    assert.equal(await page.locator('.gm-summary [data-goal]').count(),0);
    await page.setViewportSize({width:1280,height:720});
    await page.goto(url+'#view=map');
    const zoomNode=page.locator('#skillNetwork [data-node="G3"]');
    await zoomNode.dispatchEvent('wheel',{ctrlKey:true,deltaY:-100,bubbles:true,cancelable:true});
    await onScreen('G3a');
    await action('network').click();
    await page.locator('#skillNetwork [data-node="A1"]').press('=');
    await onScreen('A1a');
    await page.goto(url+'#view=map');
    await action('zoomMap').click();
    await settle();
    await shot('goals-start');
    await page.goto(url+'#view=map&chart=goals&goal=B2c');
    await page.locator('.gm-fit-path').click();
    await onScreen('B1c');await onScreen('B3c');await onScreen('C2c');
    await shot('goals-path');
    await page.goto(url+'#view=map&chart=goals&goal=E1b');
    await pressed('E1b');
    await page.locator('.gm-fit-path').click();
    await onScreen('G4b');await onScreen('S2a');await onScreen('E1a');
    await page.locator('[data-gm=fit]').click();
    await settle();
    await shot('goals-whole');
    await page.locator('[data-gm=fit]').click();
    await onScreen('E1b');
    const offset=()=>page.locator('.gm-window').evaluate(el=>el.scrollTop);
    const y=await offset();
    await page.mouse.move(620,370);
    await page.mouse.down();
    await page.mouse.move(620,440,{steps:8});
    await page.mouse.up();
    await settle();
    assert(y>await offset()+40);
    await pressed('E1b');
    await page.setViewportSize({width:320,height:568});
    await page.goto(url+'#view=map&chart=goals&goal=C4c');
    await onScreen('C4c');
    await shot('goals-small');
    assert.deepEqual(await page.evaluate(()=>[...document.querySelectorAll('.gm-bar,.net-top,.gm-summary,.gm-footer')]
      .filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.className)),[]);
    assert.deepEqual(errors,[]);
    console.log('OK 36개 기능, 세부 목표 108개, 원고의 연결 90개, 관계 필터와 배율, 수업 복귀와 목표 이동');
  } finally {await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1});
