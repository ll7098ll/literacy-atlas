// Keep the official course and domain values intact. Electives use the
// domain field for the selection type, not for one of the six areas.
const StandardIndex = ({courses:source, areas, standards, readingTypes={}}) => {
  const schools={all:'전체',primary:'초등학교',middle:'중학교',high:'고등학교'};
  const courses=source.map(c=>({
    ...c,
    school:c.grade.startsWith('초등')?'primary':c.grade==='중학교'?'middle':'high',
    elective:c.counts.length===1
  }));
  const tracks=[...new Set(courses.filter(c=>c.elective).map(c=>c.track))];
  const byGrade=new Map(courses.map(c=>[c.grade,c]));
  const byPrefix=new Map(courses.map(c=>[c.prefix,c]));
  const total=c=>c.counts.reduce((n,x)=>n+x,0);
  const sum=cs=>cs.reduce((n,c)=>n+total(c),0);
  const atSchool=s=>courses.filter(c=>!s||s==='all'||c.school===s);
  const gradeLabel=c=>c.school==='middle'?'1~3학년':c.grade.replace(/^초등 /,'');
  const nameOf=c=>schools[c.school]+' '+gradeLabel(c);
  function meta(k){
    const c=byGrade.get(k.grade);
    return c.elective?'고등학교 · '+c.track+' · '+c.grade:nameOf(c)+' · '+k.domain;
  }

  function normalizeScope(input={}){
    const course=byPrefix.get(input.grade);
    const grade=course?.prefix||'';
    const track=!course&&tracks.includes(input.track)?input.track:'';
    const area=!course?.elective&&!track&&areas.includes(input.area)?input.area:'';
    const school=course?.school||(track?'high':Object.hasOwn(schools,input.school)?input.school:'all');
    return {school,grade,track,area};
  }
  function scopeText(input){
    const {school,grade,track,area}=normalizeScope(input);
    const c=byPrefix.get(grade);
    const parts=[school==='all'?'전체 학교급':schools[school]];
    if(c?.elective)parts.push(c.track);
    if(c)parts.push(gradeLabel(c));
    if(track)parts.push(track);
    if(area)parts.push(area+' 영역');
    return parts.join(' › ');
  }
  function within(k,{school,grade,track,area}={}){
    const c=byGrade.get(k.grade);
    return (!school||school==='all'||school===c.school)&&(!grade||grade===c.prefix)&&
      (!track||track===c.track)&&(!area||area===k.domain);
  }

  const norm=t=>String(t).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]/gu,'');
  const readingLabels=new Map(Object.entries({...readingTypes,...readingTypes.evaluative?.branches}).flatMap(([key,t])=>
    [t.name,...t.aliases].filter(label=>/(이해|읽기|독해)$/.test(label)).map(label=>[norm(label),key])));
  const rows=standards.map(k=>({k,c:byGrade.get(k.grade),code:norm(k.code),text:norm(k.statement)}));
  const codes=new Map(rows.map(r=>[r.code,r.k.code]));
  const exactCode=q=>codes.get(norm(q))||'';

  // An individual grade is a way to look up its band, never a new assignment
  // of an achievement standard to a particular year.
  const grades=new Map();
  for(const c of courses.filter(c=>c.school!=='high')){
    const [first,last]=gradeLabel(c).match(/\d+/g).map(Number);
    for(const label of c.school==='primary'?['초','초등','초등학교']:['중','중등','중학교']){
      grades.set(label+first+last,c);
      for(let i=first;i<=last;i++)grades.set(label+i,c);
    }
  }
  const high=courses.filter(c=>c.school==='high');
  const subjects=new Map(high.map(c=>[norm(c.grade),c]));
  const domains=new Map(areas.map(a=>[norm(a),a]));
  const names=[...new Set([...subjects.keys(),...domains.keys()])].sort((a,b)=>b.length-a.length);
  const levels={초등학교:'primary',초등:'primary',중학교:'middle',중등:'middle',고등학교:'high',고등:'high'};

  function find(input={},query=''){
    const scope=normalizeScope(input);
    let term=norm(query);
    if(!term&&String(query).trim())return [];
    const band=term.match(/^(?:초등학교|초등|초|중학교|중등|중)(?:\d+)(?:학년군?)?/);
    let school='',course,track;
    if(band){
      course=grades.get(band[0].replace(/학년군?$/,''));
      if(!course)return [];
      term=term.slice(band[0].length);
    }else{
      const level=Object.keys(levels).find(key=>term.startsWith(key));
      if(level){school=levels[level];term=term.slice(level.length);}
      track=tracks.find(t=>term.startsWith(norm(t)));
      if(track)term=term.slice(norm(track).length);
    }
    // Prefer the full name '문학과 영상' to '문학'. The latter can denote
    // either an area or a course and must always respect the selected scope.
    const name=names.find(n=>term.startsWith(n));
    const subject=subjects.get(name), area=domains.get(name);
    const rest=name?term.slice(name.length):'';
    const subarea=subject&&!subject.elective&&[...domains.keys()].find(a=>rest.startsWith(a));
    const needle=subarea?rest.slice(subarea.length):rest;
    const process=readingLabels.get(name?needle:term);
    const hits=[];
    for(const {k,c,code,text} of rows){
      if(!within(k,scope)||(course&&c!==course)||(school&&c.school!==school)||(track&&c.track!==track))continue;
      if(process){
        if(name&&c!==subject&&k.domain!==area)continue;
        if(subarea&&k.domain!==domains.get(subarea))continue;
        if(k.reading?.includes(process))hits.push(k);
        continue;
      }
      if(!name){
        if(!term||code.includes(term)||text.includes(term))hits.push(k);
        continue;
      }
      // A longer phrase starting with an area may itself be official wording.
      if(rest&&text.includes(term)){hits.push(k);continue;}
      if(c!==subject&&k.domain!==area)continue;
      if(subarea&&k.domain!==domains.get(subarea))continue;
      if(!needle||code.includes(needle)||text.includes(needle))hits.push(k);
    }
    return hits;
  }
  return {schools,courses,tracks,byGrade,total,sum,atSchool,gradeLabel,nameOf,meta,scopeText,normalizeScope,find,within,exactCode};
};
