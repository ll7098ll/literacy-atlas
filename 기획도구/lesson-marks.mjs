// 대상 그림과 행동 표시를 같은 좌표계에 조합한다. 영문 키는 도형 제작용이다.
const blue='#85baff',lime='#b5df70',butter='#ffda53',coral='#ff8769',pink='#ffacc1',purple='#c1afff',teal='#6ddcc8',white='#fffefa',ink='#142648';
const P=(d,f='none')=>'<path d="'+d+'" fill="'+f+'"/>',R=(x,y,w,h,f=white,r=3)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'"/>', C=(x,y,r,f=white)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"/>',T=(x,y,size,ch)=>'<text x="'+x+'" y="'+y+'" font-family="Noto Sans KR,Malgun Gothic,sans-serif" fill="'+ink+'" stroke="none" font-weight="900" font-size="'+size+'" text-anchor="middle">'+ch+'</text>';
const page=(bg=white)=>P('M10 6H39L49 16V49H10Z',bg)+P('M39 6V16H49',white);
const bubble=bg=>P('M11 8H42Q51 8 51 17V33Q51 41 43 41H26L13 51V41H11Q4 41 4 33V16Q4 8 11 8Z',bg);
const lines=P('M17 25H41M17 32H36M17 39H28');
const book=bg=>P('M4 10Q17 7 28 14Q38 7 52 10V45Q39 42 28 49Q17 42 4 45Z',bg)+P('M28 14V49M10 18L21 20M10 25L21 27M10 32L18 34M35 20L46 18M35 27L46 25');
const face=bg=>C(25,24,18,bg)+P('M17 23v2m12-2v2m-10 6q5 4 10 0');
const ear=P('M10 23C9 1 45 0 45 22C45 32 36 34 33 40C27 55 12 49 15 39',pink)+P('M18 23C18 10 37 12 37 23C37 32 26 36 24 29');
const one={
 object:P('M8 22Q5 12 20 13H40V28Q40 40 25 43Q8 41 8 22ZM40 18C55 12 55 32 40 30',coral)+P('M15 7Q18 3 24 7T33 7M6 45H38'),
 genres:page(purple)+R(5,13,25,31,white)+P('M10 19h12M10 25h9M10 31h13')+P('M26 16Q38 20 51 16Q51 37 38 43Q26 37 26 16Z',butter)+P('M31 24h4M41 24h4M34 31Q38 35 42 31'),
 narrator:C(18,28,13,butter)+P('M12 26v2M21 26v2M14 33q3 3 6 0M5 48Q17 35 31 48Z',teal)+P('M26 5H50V21H36L30 28V21H26Z',white)+P('M32 12h12'),
 voice:bubble(butter)+P('M13 23v4m7-10v16m7-19v21m7-15v10m7-8v5'),
 talk:bubble(blue)+P('M14 19H41M14 26H32M14 33H24'),
 speak:ear+P('M3 12L1 10M5 34L2 36'),
 book:book(blue),story:book(butter),journal:book(pink),
 text:page()+R(15,21,29,9,butter,1)+P('M16 14H31M19 25.5H40M16 35H40M16 41H26'),
 form:page(blue)+lines+R(16,11,16,6,white,1),
 structure:R(7,5,40,12,blue)+R(7,22,16,22,white)+R(29,22,18,22,lime)+P('M13 29H17M13 35H17M35 29H41M35 35H41'),
 source:R(5,13,37,37,blue)+R(13,6,36,36,white)+P('M20 15H41M20 22H39M20 29H33'),
 news:R(5,9,45,36,white)+R(11,23,15,14,coral,1)+P('M11 16H42M32 24H43M32 30H43M32 36H39'),
 draft:R(8,7,39,43,pink)+R(12,10,35,40,white)+P('M17 18H39M17 25H41M17 32H33M17 39H28M6 16H14M6 27H14M6 38H14'),
 heart:P('M27 49Q-5 26 9 12Q18 3 27 15Q38 2 47 13Q59 25 27 49Z',pink),
 letter:R(4,11,46,33,butter)+P('M5 13L27 29L49 13M6 43L20 25M48 43L34 25'),
 face:face(butter)+P('M9 16Q22 0 31 11L23 16Q34 13 40 19',coral),
 people:C(33,19,12,lime)+P('M17 45C17 28 48 25 48 45Z',lime)+C(17,22,11,white)+P('M3 46Q3 33 17 33Q31 33 30 46Z',blue)+P('M12 21v2m8-2v2m10-6v2m8-2v2'),
 claim:P('M8 49V8L43 14L36 24L43 34L8 28',coral)+P('M16 16L27 18M16 22L32 25'),
 media:R(4,7,46,34,purple)+R(9,12,36,24,white,1)+P('M10 34L21 23L26 27L33 20L44 32',teal)+C(17,19,3,butter)+P('M25 41V48M16 48H37'),
 mobile:R(11,4,31,47,teal,5)+R(15,12,23,28,white,1)+P('M24 8h5M25 45h3M20 21h13M20 27h10'),
 hangul:R(6,8,42,41,butter,6)+T(27,37,27,'가'),
 spell:R(5,6,42,43,white,5)+T(26,35,25,'꽃')+P('M14 39Q21 36 34 39'),
 words:R(5,6,25,27,lime)+R(30,13,24,25,white)+R(11,32,24,21,white)+T(17,26,18,'가')+T(42,31,16,'나')+T(23,48,14,'다'),
 word:R(8,8,37,41,lime)+T(26,35,21,'말'),
 phrase:bubble(teal)+T(27,31,19,'그곳'),
 stop:page(lime)+T(27,36,24,'!?'),
 grammar:R(5,8,18,16,white)+R(30,8,18,16,teal)+R(16,34,22,15,butter)+P('M14 24V29H39V24M26 29V34'),
 sound:bubble(pink)+P('M15 28C11 28 12 35 17 33Q19 32 19 29V19L35 15V27C29 24 28 34 34 32Q36 31 36 27'),
 poem:page(purple)+P('M17 15h12M17 22h22M17 29h15M17 36h21M17 43h7'),
 actor:P('M7 9Q27 16 48 9V22Q46 42 27 49Q6 42 7 22Z',pink)+P('M13 24Q17 19 22 24M31 24Q36 19 40 24M19 32Q28 37 35 32Q28 46 19 32Z',white),
 time:C(26,26,21,white)+P('M26 12V26L37 32M5 26H10M42 26H46M26 43V47'),
 report:R(9,8,37,42,white)+R(17,5,20,9,teal)+R(16,31,5,11,blue,0)+R(24,25,5,17,blue,0)+R(32,19,5,23,blue,0),
 life:P('M26 49V25Q9 26 6 10Q25 7 26 25Q29 7 47 7Q46 24 26 25',lime)+P('M12 49Q23 37 41 49Z',butter),
 search:C(23,22,16,teal)+P('M34 34L48 48L43 52L29 37Z',white)+P('M14 21Q16 14 21 14'),
 data:R(7,7,41,41,white)+P('M7 20H48M7 33H48M21 7V48M35 7V48')+R(7,7,41,12,butter,1),
 history:P('M5 15Q7 4 17 6H49V42H11Z',butter)+P('M12 11Q13 6 8 7Q4 9 6 14L10 44Q15 52 20 44L17 14Q17 7 12 7',white)+P('M23 15h19M23 22h12M23 29h14'),
 lab:P('M16 6H35V11H31V23L46 43Q48 49 42 49H9Q3 49 6 43L21 23V11H16Z',white)+P('M16 31L36 31L46 44Q48 49 42 49H9Q3 49 6 43Z',teal)+C(22,38,2)+C(29,27,2),
 dictionary:R(8,6,39,45,lime)+P('M15 6V51M40 6V19L35 16L30 19V6',white)+T(29,38,17,'ㄱ'),
 read:C(24,24,19,white)+P('M5 25Q24 4 43 25Q24 45 5 25Z',blue)+C(24,25,6,ink)+C(22,23,1,white)
};
const dot=(bg,inner)=>C(45,45,14,bg)+inner;
const pen=P('M29 59L31 48L51 28Q54 25 58 30L60 32Q62 34 59 37L39 57Z',butter)+P('M31 48L39 57L29 59Z',white)+P('M49 31L57 39M34 56L31 53');
const two={
 write:pen,draw:pen.replaceAll(butter,pink),speak:dot(white,P('M37 43H41L46 39V51L41 47H37ZM50 40Q55 45 50 50',coral)),
 find:C(42,41,11,butter)+P('M50 49L60 59M38 41Q39 38 42 37'),
 heart:P('M44 60Q22 44 31 36Q37 31 44 38Q51 30 57 36Q66 44 44 60Z',coral),
 compare:dot(white,P('M36 41H53L49 37M53 49H36L40 53')),
 check:dot(lime,P('M37 45L43 51L53 39')),
 join:dot(butter,P('M37 39L42 45H53L49 41M37 51L42 45M53 45L49 49')),
 edit:dot(white,P('M37 44Q41 33 51 40L52 36M51 40H46M53 46Q49 57 39 50L38 54M39 50H43')),
 chat:P('M34 31H55Q60 31 60 36V48Q60 54 54 54H49L40 60V54H34Q29 54 29 48V37Q29 31 34 31Z',white)+P('M36 40H53M36 46H47'),
 ask:dot(butter,T(45,53,22,'?')),
 infer:dot(purple,P('M40 48Q32 36 45 36Q56 36 50 48L49 50H41ZM43 54H47',white)),
 focus:dot(white,P('M37 42H53M37 48H47')),
 listen:dot(butter,P('M38 43Q38 36 45 36Q56 36 50 46L46 52Q40 56 40 50M43 43Q44 38 47 42Q49 44 45 47')),
 shine:P('M44 27Q45 42 61 44Q46 46 44 61Q42 46 27 44Q42 42 44 27Z',butter),
 link:dot(white,P('M43 39Q47 31 53 38Q57 43 49 47M48 44L42 49M47 51Q42 59 36 51Q33 45 41 42')),
 feel:dot(butter,P('M40 40v3M50 40v3M39 48Q45 55 51 48')),
 share:dot(white,P('M39 51L51 39M41 39H51V49')),
 align:dot(white,P('M37 39H53M37 45H49M37 51H53')),
 seek:dot(white,P('M35 45Q45 33 55 45Q45 57 35 45Z',blue)+C(45,45,3,ink)),
 next:dot(blue,P('M37 45H53L46 38M53 45L46 52')),
 order:dot(teal,P('M37 39h6M37 45h10M37 51h16')),
 balance:dot(butter,P('M45 36V53M38 53H52M36 42L54 39M37 42V46M53 39V43')),
 pause:dot(white,R(39,39,3,12,ink,1)+R(48,39,3,12,ink,1)),
 goal:dot(white,C(45,45,8,coral)+C(45,45,3,white)),
 fix:dot(teal,P('M36 49L44 40L52 49M38 53H51')),
 safe:P('M44 30L58 36V44Q58 54 44 61Q30 54 30 44V36Z',blue)+P('M37 45L42 50L51 39')
};
// 순서는 교육과정 코드에 고정한다. 다른 배열 정렬을 적용해도 같은 기준의 그림은 유지된다.
const defs={
 '2국02':'hangul.speak text.pause text.find face.heart book.feel',
 '2국03':'hangul.write heart.write object.write journal.share',
 '4국02':'book.speak text.focus book.ask claim.compare source.check book.check',
 '4국03':'structure.edit report.write claim.join letter.heart draft.feel',
 '6국02':'structure.focus text.infer text.balance source.join book.goal',
 '6국03':'source.find claim.link journal.write media.write draft.align draft.share',
 '9국02':'people.book form.focus read.infer media.balance claim.balance source.compare book.find book.edit',
 '9국03':'form.write source.write claim.write people.write heart.draw poem.share media.order people.edit draft.safe',
 '10공국1-02':'claim.edit source.share','10공국1-03':'claim.align people.draw',
 '10공국2-02':'media.seek source.goal people.chat','10공국2-03':'draft.check claim.order report.join',
 '2국04':'hangul.listen spell.write stop.write','4국04':'words.link dictionary.find grammar.join phrase.link',
 '6국04':'... grammar.check time.write spell.fix','9국04':' . words.join ... spell.check',
 '2국05':'sound.feel story.chat face.draw','4국05':'story.next .. poem.shine story.heart',
 '6국05':'.. actor.find text.chat genres.write journal.link',
 '9국05':'poem.draw .. narrator.seek . life.draw . story.balance',
 '2국01':'voice.order','4국01':'voice.focus','6국01':'. speak.balance talk.ask',
 '4국06':'.. media.safe','6국06':'search.goal news.check mobile.share',
 '12독작01':'journal.chat source.ask read.find read.balance structure.write draft.edit actor.write history.write lab.write data.write claim.focus heart.edit book.write mobile.write people.safe',
 '2국06':'mobile.feel journal.draw',
 '9국01':'speak.infer voice.balance people.listen face.listen talk.edit report.order talk.join claim.check heart.chat voice.safe speak.fix',
 '9국06':'media.compare mobile.chat media.share media.check news.find news.balance',
 '10공국1-01':'talk.check claim.goal',
 '10공국1-04':'people.compare hangul.check grammar.edit',
 '10공국1-05':'poem.chat genres.seek story.link',
 '10공국1-06':'news.seek media.draw',
 '10공국2-01':'voice.ask talk.balance speak.safe',
 '10공국2-04':'history.next hangul.fix',
 '10공국2-05':'history.book story.check',
 '10공국2-06':'media.edit mobile.next',
 '12화언01':'time.compare sound.speak grammar.find words.focus word.speak talk.align phrase.balance face.chat voice.shine voice.goal talk.find claim.ask talk.compare word.fix people.heart',
 '12문학01':'life.heart genres.find history.seek history.link book.compare poem.link poem.balance story.draw media.shine face.book life.chat book.heart',
 '12주탐01':'search.ask book.order source.seek search.check book.join book.share life.book',
 '12문영01':'actor.compare actor.seek actor.link actor.draw genres.compare actor.share actor.goal life.seek actor.shine actor.safe',
 '12직의01':'form.chat people.ask search.focus data.order report.align talk.fix people.join mobile.link data.safe life.goal',
 '12독토01':'book.infer book.chat talk.write life.infer lab.chat news.chat book.next',
 '12매의01':'time.next mobile.balance media.infer mobile.seek media.focus mobile.draw mobile.safe',
 '12언탐01':'word.find data.share grammar.seek phrase.chat news.link phrase.check word.shine'
};
// Fill the unassigned positions in the original selection.
const additions={
 '2국01':'. heart.listen speak.next face.speak speak.feel',
 '2국05':'... sound.heart',
 '4국01':'. voice.infer face.shine talk.heart report.speak talk.share',
 '4국04':'.... word.heart',
 '4국05':'. story.compare story.share',
 '4국06':'search.find media.align',
 '6국01':'talk.infer .. speak.ask data.speak people.balance claim.speak',
 '6국04':'voice.compare people.speak word.chat',
 '6국05':'narrator.infer poem.feel',
 '6국06':'... mobile.check',
 '9국04':'hangul.find . grammar.focus grammar.align phrase.infer . words.compare word.balance',
 '9국05':'. story.order life.feel . history.find . genres.link . story.join'
};
two.book=P('M29 35L44 38L59 35V55L44 59L29 55Z',butter)+P('M44 38V59');
const names={};
for(const [code,keys] of [...Object.entries(defs),...Object.entries(additions)]){
 let n=1;
 for(const k of keys.trim().split(' ')){
  if(/^\.+$/.test(k)){n+=k.length;continue}
  names[code+'-'+String(n++).padStart(2,'0')]=k
 }
}
export function glyph(code){
 if(!names[code])throw Error('No mark '+code);
 const [o,v]=names[code].split('.');
 if(!one[o]||!two[v])throw Error(names[code]);
 return '<svg class="mark" viewBox="0 0 64 64" fill="none" stroke="'+ink+'" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" data-symbol="'+names[code]+'">'+one[o]+two[v]+'</svg>';
}
