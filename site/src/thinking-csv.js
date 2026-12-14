// The downloadable and packaged CSVs must contain the same published rows.
(() => {
  'use strict';
  function thinkingCSV({d, curriculum}) {
    const rows=[['상위 기능 코드','사고 기능','연결 구분','연습 목표 코드','세부 사고 기능','학년군·과목',
      '영역·선택 유형','성취기준 코드','연결한 원문 구절','도감의 관찰 행동·연습 방법','성취기준 원문',
      '국어과 교육과정 PDF 쪽','교사용 활동집 쪽','활동·연습 자료']];
    const materials=new Map(d.teaching.cards.map(c=>[c.skill,c.material]));
    const links=new Map(d.skills.map(s=>[s.id,[]]));
    for(const k of curriculum.standards){
      for(const m of k.thinking)links.get(m.skill).push({k,m});
    }
    for(const s of d.skills){
      for(const {k,m} of links.get(s.id)){
        rows.push([s.id,s.title,m.goal?'성장 지도 연습 목표':'성취기준별 수행',
          m.goal||'',m.name,k.grade,k.domain,k.code,m.phrase,m.action,k.statement,k.page,k.guidePage,
          m.goal?materials.get(s.id):k.material]);
      }
    }
    return encode(rows);
  }

  // Mirrors the teacher view. A pilot can split one original action into two questions.
  thinkingCSV.questions=({d,curriculum,pilots,checks})=>{
    const titles=new Map(d.skills.map(s=>[s.id,s.title]));
    const rows=[['학년군·과목','영역·선택 유형','성취기준 코드','성취기준 원문','교육과정 PDF 쪽',
      '연결한 원문 구절','기능 코드','사고 기능','학생이 할 판단','도감 수업 자료','교사 질문','학생의 말 예시',
      '관찰할 행동','후속 질문','단서를 찾으면','더 도움이 필요하면','더 확인할 점','도감 제안 구분','교과 검토 상태','검토 메모']];
    for(const k of curriculum.standards){
      const pilot=pilots[k.code], follow=pilot||checks[k.code];
      const parts=pilot?.parts||k.thinking.filter(m=>!m.goal);
      for(const m of parts){
        rows.push([k.grade,k.domain,k.code,k.statement,k.page,m.phrase,m.skill,titles.get(m.skill),
          m.decision||m.name,k.material,m.prompt||k.prompt,m.answer||'',m.action||k.check,
          follow.ask,follow.yes||'',follow.no||'',follow.limit,pilot?'구절별 시범':'기준별 수업','검토 전','']);
      }
    }
    return encode(rows);
  };

  function encode(rows){
    const cell=v=>'"'+String(v).replaceAll('"','""')+'"';
    return '\uFEFF'+rows.map(row=>row.map(cell).join(',')).join('\r\n');
  }

  if(typeof window!=='undefined')window.thinkingCSV=thinkingCSV;
  if(typeof module!=='undefined' && module.exports)module.exports=thinkingCSV;
})();
