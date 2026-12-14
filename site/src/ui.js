(() => {
  'use strict';
  const { books,marks }=window.ATLAS;
  const {byKey}=window.atlasSearch;
  const names={all:'전체 자료',k:'성취기준',o:'학생 반응',s:'사고 기능',r:'읽기 사례',w:'쓰기 과제',l:'통합 수업',t:'읽기·쓰기 연결',p:'쓰기 과정',b:'사고 작용',a:'과제 분석',f:'참고 문헌',i:'해외 교육과정'};
  const paths={
    map:'M2 5l6-2 8 3 6-2v15l-6 2-8-3-6 2Zm6-2v15m8-12v15',
    search:'M17 17L22 22M19 10.8a8 8 0 1 1-16 0 8 8 0 1 1 16 0Z',
    bookmark:'M6 3h12q1 0 1 1v17l-7-4.8L5 21V4q0-1 1-1Z',
    help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3 3 0 1 1 5.3 1.9C13 12 12 12 12 14m0 3h.02',
    all:'M12 3 2 8l10 5 10-5ZM2 12l10 5 10-5M2 16l10 5 10-5',
    grid:'M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z',
    list:'M8 5h13M8 12h13M8 19h13M3 5h.5M3 12h.5M3 19h.5',
    library:'M4 4v16m4-16v16m4-16v16M16 4l5 16',
    k:'M9 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3M9 3h6v4H9Zm-1 11 3 3 5-6',
    s:'M9 18c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Zm1 3h4m-2-4v-5l-2-2m2 2 2-2',
    r:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    w:'m4 16 13-13q1-1 2 0l2 2q1 1 0 2L8 20l-5 1Zm11-11 4 4M12 21h9',
    l:'M2 4h20v13H2Zm10 13v4m-5 0h10M7 13l4-4 3 2 3-3',
    o:'M21.5 11c0 4.5-4.2 8-9.5 8q-1.5 0-3-.4L4 21l.9-5.1a8 8 0 0 1-2.4-5c0-4.4 4.2-8 9.5-8s9.5 3.7 9.5 8.1ZM8 11h.1m4 0h.1m4 0h.1',
    t:'M3 7h18l-4-4m4 14H3l4 4',p:'M3 5h10m-10 7h14M3 19h18',
    a:'M3 20v-5h4v5Zm7 0V9h4v11Zm7 0V4h4v16Z',b:'M6 7h12M6 17h12M4 5h3v4H4Zm13 10h3v4h-3Z',
    i:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-6 6-6 14 0 20 6-6 6-14 0-20Z',
    f:'M6 3h12v18H6c-3 0-3-5 0-5h12M4 18V5q0-2 2-2m2 5h6m-6 4h3',
    right:'m9 5 7 7-7 7',down:'m5 9 7 7 7-7',back:'m10 5-7 7 7 7m-7-7h18',forward:'M3 12h18m-7-7 7 7-7 7',
    external:'M6 18 18 6M7 6h11v11',reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
    spark:'M10 3Q9 11 2 12q7 1 8 9 1-8 8-9-7-1-8-9ZM19 2v6m-3-3h6m-2 12v5m-2.5-2.5h5',
    x:'M6 6l12 12M6 18 18 6',check:'M4 12l6 6L20 6',
    compare:'M3 5h7v14H3Zm11 0h7v14h-7Z',
    link:'M10 13a4 4 0 0 0 6 .4l4-4a4 4 0 0 0-6-6l-2 2m2 6a4 4 0 0 0-6-.4l-4 4a4 4 0 0 0 6 6l2-2',
    filter:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7Zm6 10h4v4h-4Z',
    file:'M5 2h9l5 5v15H5ZM14 2v6h5M9 13h6m-6 4h4',
    print:'M6 9V3h12v6M6 17H2V9h20v8h-4m-12-3h12v7H6Zm12-2h.1',
    copy:'M9 8h11v13H9ZM5 16H3V3h11v2',
    clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
    info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 11v6m0-10h.01'
  };
  const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const icon=(name,size=19)=>`<svg aria-hidden="true" class="ico ico-${name}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
  const meta=x=>x.kind==='k'?[x.id,x.grades[0],x.areas[0]]:[names[x.kind],x.sub];
  const mark=x=>marks[x.id]||`<span class="stamp stamp-${x.kind}">${icon(x.kind,25)}</span>`;
  const jump=(key,label,step=0)=>{
    const x=byKey.get(key);
    if(!x) throw Error('잘못된 자료 연결 '+key);
    return `<a class="jump" href="#item=${encodeURIComponent(key)}${step?'&step='+step:''}" data-jump="${esc(key)}" data-to="${step}">${esc(label||x.title)}${icon('right',14)}</a>`;
  };
  const links=keys=>keys.length?`<div class="linkset">${keys.map(k=>jump(k)).join('')}</div>`:'';
  const paper=(type,start,end,label)=>{
    const [path,name,pages]=books[type];
    if(typeof end==='string' && !/^\d+$/.test(end)){ label=end; end=null; }
    if(start<1||start>pages||end>pages)throw Error([type,start,end].join(' '));
    const role=['ra','wb','tp'].includes(type)?'학생용':['pck','wt','rw'].includes(type)?'교사용':name;
    const page=start+(end&&end!==start?'~'+end:'')+'쪽';
    return `<a href="${path}#page=${start}" class="btn paper ${role==='학생용'?'primary':''}" target="_blank" rel="noopener" title="${name} ${page} 새 창에서 열기">${icon(role==='학생용'?'file':'r',18)}${esc(label||role+' '+page)}${icon('external',16)}</a>`;
  };
  const section=(title,html)=>html?`<section class="part"><h3>${esc(title)}</h3>${html}</section>`:'';
  const fold=(title,html,open=false)=>html?`<details class="fold" ${open?'open':''}><summary>${esc(title)}${icon('down',15)}</summary><div>${html}</div></details>`:'';
  const para=t=>t?`<p>${esc(t)}</p>`:'';
  const pair=(title,t)=>t?`<div class="pair"><b>${esc(title)}</b>${para(t)}</div>`:'';
  const quote=(label,t)=>`<div class="quote"><b>${icon('o',17)}${esc(label)}</b>${para(t)}</div>`;
  const steps=(labels,step)=>`<div class="steps">${labels.map((name,i)=>`<button data-step="${i+1}" aria-pressed="${step===i+1}">${esc(name)}</button>`).join('')}</div>`;
  const button=(action,name,label,iconOnly=false)=>`<button data-action="${action}" class="${iconOnly?'square':'btn'}" title="${esc(label)}" aria-label="${esc(label)}">${icon(name)}${iconOnly?'':esc(label)}</button>`;
  window.UI={names,esc,icon,mark,meta,jump,links,paper,section,fold,para,pair,quote,steps,button};
})();

