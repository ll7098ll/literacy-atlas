// Render one self-contained, indexed teacher edition from the same records as the site.
const { chromium } = require('playwright');
const { courses, standards, guidePage, areas } = require('./data.cjs');
const { glyph } = require('../../기획도구/lesson-marks.mjs');
const path = require('node:path');
const fs = require('node:fs');
const root=path.resolve(__dirname,'../..');
const esc = v => v.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const colors=['#2354b3','#00695d','#534293','#9b4b17','#006578'];
const tracks=[...new Set(courses.map(c=>c.track))];
const color=c=>colors[tracks.indexOf(c.track)];
const badge=k=>k.grade==='중학교'?'중학교 1~3학년':k.grade;
const sections=Object.groupBy(standards,k=>k.grade);
const pages=Object.groupBy(standards,k=>k.guidePage);
const head=`<header><b><i></i>문해력 도감</b><span>2022 개정 국어과 교육과정</span></header>`;
const foot=n=>`<footer><span>교육부 고시 제2022-33호 [별책 5] 국어과 교육과정</span><span>성취기준별 수업 활동　<b>${n}</b> / ${guidePage}</span></footer>`;
const toc=courses.map((c,i)=>{
  const rows=sections[c.grade];
  const start=rows[0],end=rows.at(-1);
  return `<a class="toc-row ${courses[i-1]?.track!==c.track?'new':''}" style="--accent:${color(c)}" href="#p${start.guidePage}">
   <span>${c.track}</span><strong>${badge(c)}</strong><span>${start.code} ~ ${end.code}</span><span>${rows.length}개</span><b>${start.guidePage}</b></a>`;
}).join('');
const row=(label,txt,cls='')=>`<div class="row ${cls}"><b>${label}</b><p>${esc(txt)}</p></div>`;
function card(k){
  const scope=areas.includes(k.domain) ? k.domain+' · ' : '';
  const thinking=k.thinking.filter(m=>!m.goal).map(m=>
    `<span><strong>${esc(m.skill)}</strong> ${esc(m.name)}</span>`).join(' ');
  return `<article><div class="top">${glyph(k.code)}<div><small>${k.code}　${scope}별책 5 본문 ${k.page-6}쪽</small>
   <h3>${esc(k.title)}</h3></div></div>
   ${row('성취기준',k.statement,'standard')}
   <div class="row thinking"><b>사고 기능</b><p>${thinking}</p></div>
   ${row('활동 자료',k.material)}${row('발문',k.prompt,'question')}${row('관찰 예시',k.check)}</article>`;
}
const content=Object.entries(pages).map(([n,rows])=>{
  const c=courses.find(c=>c.grade===rows[0].grade);
  return `<section id="p${n}" style="--accent:${color(c)}">${head}
    <div class="chapter"><h2>${badge(c)}</h2><span>${c.track}</span><a href="#index">차례로</a></div>
    <main class="n${rows.length}">${rows.map(card).join('')}</main>${foot(n)}</section>`;
}).join('');
const html=`<!doctype html><html lang="ko"><meta charset="UTF-8">
<title>문해력 도감 | 국어과 성취기준별 수업 활동</title>
<style>
@page {size:A4;margin:0}
*{box-sizing:border-box;margin:0}
body{font:11.2pt/1.55 "Noto Sans KR","Malgun Gothic",sans-serif;color:#142849;letter-spacing:-.025em;word-break:keep-all;-webkit-print-color-adjust:exact;--accent:#2354b3}
section{width:210mm;height:296.6mm;break-after:page;display:flex;flex-direction:column;padding:10mm 15mm 9mm}
section:last-child{break-after:auto}
header,footer,.chapter,.top,header b{display:flex;align-items:center;gap:10px}
header,footer{justify-content:space-between;color:#52627a;font-size:9pt}
header b{color:var(--accent);font-size:11pt;letter-spacing:-.04em;gap:7px}
header i{width:13px;height:13px;background:var(--accent);border-radius:3px 1px 1px 3px;border-right:4px solid #ffbe33}
footer{margin-top:auto;padding-top:10px;border-top:1px solid #abc0d8;font-size:8.7pt}
footer b{font-size:10pt;color:#142849}
a{color:inherit;text-decoration:none}
h1{font-size:27pt;line-height:1.2;letter-spacing:-.065em;margin:30px 0 14px}
.intro{color:#384e6c;font-size:11pt;line-height:1.65}
.summary{background:#ecf3ff;display:flex;justify-content:space-between;margin:21px 0 24px;padding:11px 19px;font-size:11pt;color:#1a489d;font-weight:650;border-radius:8px}
.toc-row{display:grid;grid-template-columns:105px 1fr 225px 47px 49px;align-items:center;min-height:39px;border-bottom:1px solid #dce4f0;letter-spacing:-.03em}
.toc-row>span:first-child,.toc-row>b{color:var(--accent);font-weight:650}
.toc-row>span{font-size:9.3pt;color:#505f76}
.toc-row>:nth-last-child(-n+2){text-align:right;padding-right:7px}
.toc-row.new{border-top:1px solid #96acc5}
.toc-row.labels{min-height:32px;font-size:9pt;color:#52617b;border-bottom:0}
.info{font-size:9.8pt;line-height:1.65;border-left:3px solid #2354b3;padding-left:13px;margin-top:24px;color:#415671}
.chapter{border-bottom:2px solid var(--accent);padding:12px 0 9px}
h2{font-size:18pt;letter-spacing:-.05em}
.chapter span{font-size:10pt;color:var(--accent);font-weight:650;margin-top:5px}
.chapter a{font-size:9pt;color:#516581;margin-left:auto}
main{flex:1;display:grid;grid-template-rows:repeat(3,1fr);min-height:0}
main.n2{grid-template-rows:repeat(2,1fr);font-size:11.2pt}
article{display:flex;flex-direction:column;justify-content:center;padding:10px 0;gap:6px;min-height:0}
article+article{border-top:1px solid #afbed1}
article>*{flex:none}
.top{gap:12px;margin:0 0 4px}
.top svg{width:43px;height:43px}
h3{font-size:13.4pt;line-height:1.35;letter-spacing:-.042em}
small{color:var(--accent);font-weight:700;font-size:9pt}
.row{display:grid;grid-template-columns:72px 1fr}
.row b{font-size:.92em;color:#4c607b;padding-top:1px}
.standard{background:#f0f4fa;margin:0 -8px;border-radius:5px;padding:5px 8px}
.thinking p{font-size:.92em;color:#254964}
.thinking span{display:inline-block;margin-right:9px}
.thinking strong{color:var(--accent);font-size:.94em}
.question,.question b{color:var(--accent);font-weight:650}
.n2 article{gap:13px}
.tight{font-size:10.5pt;line-height:1.48;gap:4px}
.tight .top{margin-bottom:1px}
.dense{font-size:10.1pt;line-height:1.43;gap:3px}
.dense .standard{padding-block:3px}
</style>
<section id="index">${head}<h1>국어과 성취기준별 수업 활동</h1>
<p class="intro">학년군이나 과목을 누르면 해당 활동으로 이동합니다. 도감에서 성취기준 코드를 검색하면<br>학생에게 활동 자료와 발문만 보여 주거나 인쇄할 수 있습니다.</p>
<div class="summary"><b>초등학교 87개</b><b>중학교 51개</b><b>고등학교 119개</b><b>전체 ${standards.length}개</b></div>
<div class="toc-row labels"><b>교육과정</b><b>학년군 · 과목</b><b>성취기준 코드</b><b>기준 수</b><b>쪽</b></div>${toc}
<p class="info">‘성취기준’은 교육부 고시 원문입니다. 제목, 사고 기능, 활동 자료, 발문과 관찰 예시는 교사용으로 편집했습니다. 사고 기능 앞의 영문과 숫자는 성장 지도의 상위 기능 코드입니다. 도감에서 성취기준을 열면 각 기능의 근거 구절과 학생에게서 관찰할 행동을 확인할 수 있습니다.</p>${foot(1)}</section>${content}</html>`;
(async()=>{
  const browser=await chromium.launch(process.env.BROWSER_BIN?{executablePath:process.env.BROWSER_BIN}:{channel:'msedge'});
  try{
    const page=await browser.newPage();
    await page.emulateMedia({media:'print'});
    await page.setContent(html);
    await page.evaluate(()=>document.fonts.ready);
    const check=await page.evaluate(()=>{
      const cards=[...document.querySelectorAll('article')];
      const tight=card=>card.lastChild.getBoundingClientRect().bottom>card.getBoundingClientRect().bottom-7;
      for(const card of cards)if(tight(card))card.classList.add('tight');
      for(const card of cards)if(tight(card))card.classList.add('dense');
      return {compact:cards.filter(c=>c.classList.contains('tight')).length,
        dense:cards.filter(c=>c.classList.contains('dense')).length,
        overflow:[...cards.filter(tight),...[...document.querySelectorAll('section,.row,.toc-row')].filter(c=>c.scrollHeight>c.clientHeight+1||c.scrollWidth>c.clientWidth+1)].map(c=>c.innerText.slice(0,35))};
    });
    if(check.overflow.length) throw Error(JSON.stringify(check));
    const out=path.join(root,'outputs/curriculum-activities.pdf');
    const buffer=await page.pdf({format:'A4',preferCSSPageSize:true,printBackground:true,outline:true,tagged:true});
    const count=buffer.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length;
    if(count!==guidePage) throw Error(count+' pages');
    fs.writeFileSync(out,buffer);
    console.log(out, count,check);
  }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
