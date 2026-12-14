// The stage labels are real HTML buttons laid over this shared coordinate space.
// Terrain, river and trail use the same projection so paths stay anchored on resize.
(() => {
  const points={A:[365,741],B:[658,620],C:[490,502],D:[251,387],E:[737,387],F:[465,268],G:[550,150]};
  const paths=[
    ['A','B','M365 741 C553 742 508 620 658 620',526,680,-44],
    ['B','C','M658 620 C802 524 445 600 490 502',630,563,-175],
    ['C','D','M490 502 C365 484 308 498 251 387',314,465,-147],
    ['C','E','M490 502 C601 472 668 504 737 387',660,466,-26],
    ['D','F','M251 387 C213 291 437 361 465 268',344,325,-6],
    ['E','F','M737 387 C779 270 566 361 465 268',632,317,-177],
    ['F','G','M465 268 C423 186 636 237 550 150',520,212,-13]
  ];
  const palette=['#68b76e','#419b78','#9dc66b','#29886e','#99bf59','#4bac87'];
  function symbol(id,x,y,s=1,flip=false){
    return `<g transform="translate(${x} ${y})"><g class="terrain-sprite"><use href="#mt-${id}" transform="scale(${flip?-s:s} ${s})"/></g></g>`;
  }
  function trees(){
    let seed=839221;
    const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
    const groups=[
      [15,233,70,14,.58],[256,236,71,9,.62],[373,270,39,6,.53],
      [765,222,80,16,.68],[951,258,87,22,.8],[899,373,63,8,.67],
      [85,372,66,8,.81],[51,460,79,19,.94],[540,394,50,6,.56],[424,397,20,3,.62],
      [863,445,78,6,.68],[994,553,40,8,.84],[747,526,46,5,.74],
      [102,613,68,10,.86],[346,581,66,9,.95],[20,706,73,12,1.22],
      [164,800,79,10,1.14],[981,756,49,11,1.16],[840,744,51,8,.72],
      [426,827,37,6,.74],[71,843,71,15,1.26],[957,842,90,14,1.38]
    ];
    const things=[];
    for(const [cx,cy,r,n,sz] of groups){
      for(let i=0;i<n;i++){
        const x=Math.round(cx+(rand()*2-1)*r),y=Math.round(cy+(rand()*2-1)*r*.44);
        const type=rand()>.47?'pine':rand()>.43?'tree':'bush';
        const factor=(.56+.58*rand())*sz;
        const color=palette[Math.floor(rand()*palette.length)];
        things.push({y,svg:`<g style="color:${color}">${symbol(type,x,y,factor.toFixed(2))}</g>`});
      }
    }
    return things.sort((a,b)=>a.y-b.y).map(t=>t.svg).join('');
  }
  const sprites=`<defs>
    <linearGradient id="mt-sky" x2="0" y2="1"><stop stop-color="#cdeefe"/><stop offset="1" stop-color="#f6fcff"/></linearGradient>
    <linearGradient id="mt-land" x2=".25" y2="1"><stop stop-color="#b4dc9a"/><stop offset=".6" stop-color="#c9e897"/><stop offset="1" stop-color="#a6d787"/></linearGradient>
    <linearGradient id="mt-peak" x2=".1" y2="1"><stop stop-color="#5595bb"/><stop offset="1" stop-color="#b7d8c3"/></linearGradient>
    <linearGradient id="mt-water" x2=".1" y2="1"><stop stop-color="#81d9ed"/><stop offset="1" stop-color="#58bfdf"/></linearGradient>
    <g id="mt-pine">
      <ellipse cy="0" rx="18" ry="5" fill="#2e8954" opacity=".23"/>
      <path d="M0-21V-2" stroke="#885f3f" stroke-width="5" stroke-linecap="round"/>
      <path d="M0-57l13 26-5-1 9 13-6-1 9 11q-21 6-40 0l9-11-6 1 9-13-5 1Z" fill="currentColor"/>
      <path d="M0-57l13 26-5-1 9 13-6-1 9 11Q9-6 0-6Z" fill="#064f58" opacity=".2"/>
    </g>
    <g id="mt-tree">
      <ellipse cx="2" cy="-1" rx="21" ry="5" fill="#3e8048" opacity=".21"/>
      <path d="M0-24V-1" stroke="#895e3e" stroke-width="5" stroke-linecap="round"/>
      <path d="M-2-11C-35-14-14-58 1-58c20 1 34 49-3 47Z" fill="currentColor"/>
      <path d="M3-57c19 7 28 46-5 46q-10 0-14-8C7-11 17-41 3-57Z" fill="#075342" opacity=".2"/>
      <path d="M-12-34q1-7 7-13" fill="none" stroke="#e8f8ac" opacity=".46" stroke-linecap="round" stroke-width="4"/>
    </g>
    <g id="mt-bush" fill="currentColor">
      <ellipse cy="-4" rx="24" ry="6" fill="#317d47" opacity=".2"/>
      <path d="M-22-3q-7-15 8-14 5-20 21-9l4 10q15-3 11 13Z"/>
      <path d="M-12-15q2-7 7-7" stroke="#e9f589" stroke-width="3" fill="none" opacity=".46" stroke-linecap="round"/>
    </g>
    <g id="mt-cloud" fill="#fff"><path d="M-58 0C-75-4-67-22-53-21q4-17 22-15C-12-77 24-51 25-33q22-6 28 15C80-24 80 1 66 1Z"/></g>
    <g id="mt-bird" stroke="#477b9c" stroke-width="3.3" stroke-linecap="round" fill="none"><path d="M-13-5Q-5-6 0 2Q4-5 13-5"/></g>
    <g id="mt-grass" stroke="#6cb761" stroke-width="3" stroke-linecap="round" opacity=".72"><path d="M-6-2l-4-5M0-1l2-10M6-2l4-4"/></g>
    <g id="mt-stone"><ellipse rx="17" ry="3.5" fill="#489365" opacity=".3"/><path d="M-14-1q3-14 13-13 10-1 14 13Z" fill="#91a897"/><path d="M-14-1q3-14 13-13l-5 13Z" fill="#c5d4b5"/></g>
    <g id="mt-flower"><path d="M0 0v-8m0 7-5-3" stroke="#51965c" stroke-width="2.3" stroke-linecap="round"/><circle cy="-10" r="6" fill="#fffdf5"/><circle cy="-10" r="2.8" fill="#ffbb32"/></g>
    <g id="mt-school" stroke-linejoin="round" stroke-width="3">
      <ellipse cy="0" rx="95" ry="12" fill="#52864d" opacity=".21"/>
      <path d="M-74-56H72V-2H-74Z" fill="#fff6d8" stroke="#ab704c"/>
      <path d="M-69-85H66l21 33H-88Z" fill="#ed7b4b" stroke="#9a5141"/>
      <path d="M-84-55H83" stroke="#bc4938" stroke-width="5"/>
      <path d="M-28 0V-70L0-95l28 25V0Z" fill="#f7cc80" stroke="#ad7043"/>
      <path d="M-38-64 0-99l38 35" stroke="#a44c39" fill="none" stroke-linecap="round" stroke-width="8"/>
      <path d="M0-103v-27" stroke="#595763"/>
      <path d="M2-130q9-6 23 0v15q-8-6-23 0" fill="#ff6955"/>
      <circle cy="-58" r="13" fill="#fffef4" stroke="#865637"/>
      <path d="M0-68v10l6 3" stroke="#4c5060" fill="none"/>
      <path d="M-13 0v-31h26V0" fill="#466f88" stroke="#755536"/>
      <path d="M0-29V0" stroke="#d7c19d"/>
      <g fill="#69aace" stroke="#50819f" stroke-width="2">
        <path d="M-65-38h11v19h-11Zm20 0h10v19h-10Zm81 0h10v19H36Zm20 0h10v19H56Z"/>
      </g>
      <path d="M-21 2h42" stroke="#f9f5dc" stroke-width="7"/>
    </g>
    <g id="mt-mill" stroke-linejoin="round">
      <ellipse rx="54" ry="8" fill="#36784c" opacity=".21"/>
      <path d="M-35-3l12-93h43L37-3Q0 3-35-3Z" fill="#fff7dc" stroke="#987656" stroke-width="3"/>
      <path d="M36-4H9L4-86h14Z" fill="#e8c69d"/>
      <path d="M-38-85l36-36 38 36Z" fill="#e97748" stroke="#ad553c" stroke-width="4"/>
      <path d="M-10-2v-19a10 10 0 0 1 20 0v19" fill="#927055"/>
      <path d="M-5-59H6v14H-5Z" fill="#5688aa"/>
      <g transform="translate(0 -88) rotate(31)">
        ${[0,90,180,270].map(a=>`<g transform="rotate(${a})"><path d="M0-2V-66" stroke="#835940" stroke-width="5"/><path d="M2-64h14l-3 43H2Z" fill="#fffdf1" stroke="#cf9d70" stroke-width="2"/></g>`).join('')}
        <circle r="9" fill="#ffd286" stroke="#955638" stroke-width="4"/>
      </g>
    </g>
    <g id="mt-house">
      <ellipse rx="49" ry="7" fill="#377347" opacity=".2"/>
      <path d="M-37-4v-36l17-15 22 8h30v43Z" fill="#ffebbd" stroke="#9e704f" stroke-width="3"/>
      <path d="M1-4v-33l-18-18-19 19v32" fill="#fffbe5"/>
      <path d="M23-51v-17H12v12" fill="#8e604d"/>
      <path d="M-46-34l28-27h40l22 27H1l-19-20-21 20Z" fill="#d96c48" stroke="#a9523d" stroke-width="3" stroke-linejoin="round"/>
      <path d="M-23-4v-21h12v21" fill="#915835"/><path d="M9-26h14v12H9Z" fill="#538dad"/>
    </g>
    <g id="mt-bridge" stroke-linejoin="round" stroke-linecap="round">
      <path d="M-60 0H60" stroke="#27798b" stroke-width="25" opacity=".28" transform="translate(3 5)"/>
      <rect x="-61" y="-13" width="122" height="26" fill="#dba15d" stroke="#9f5e31" stroke-width="3" rx="2"/>
      <path d="M-51-11v22m10 0v-22m10 0v22m10 0v-22m10 0v22m10 0v-22m10 0v22m10 0v-22m10 0v22m10 0v-22m10 0v22" stroke="#b3763c" stroke-width="2.4"/>
      <path d="M-61-12h122M-61 12h122" stroke="#f5c882" stroke-width="4"/>
      <path d="M-61-15h122M-61 15h122" stroke="#98572a" stroke-width="2"/>
    </g>
    <g id="mt-flag">
      <path d="M0 0v-75" stroke="#304e72" stroke-linecap="round" stroke-width="5"/>
      <path d="M2-73c19-10 37 10 61 1l-10 15 10 13c-18 12-43-10-61-1Z" fill="#fb5d4c"/>
      <path d="M2-51c20-9 31 9 57 3l4 4c-19 12-41-10-61-1Z" fill="#dc4140"/>
      <circle cy="-77" r="4.5" fill="#ffb73c"/>
    </g>
  </defs>`;
  function landscape(){
    const river='M1036 468 C825 490 762 547 855 599 C1032 686 756 677 616 676 S476 790 739 868';
    const flowers=[[203,427],[771,472],[410,548],[826,474],[192,692],[432,804],[303,781],[882,410],[569,349],[63,529],[583,599],[965,604],[93,763]];
    return `<svg class="map-art" viewBox="0 0 1000 840" preserveAspectRatio="none" aria-hidden="true" focusable="false">
      ${sprites}
      <path fill="url(#mt-sky)" d="M0 0H1000V320H0Z"/>
      <g fill="#ffdf84"><circle cx="818" cy="99" r="61" opacity=".25"/><circle cx="818" cy="99" r="43"/></g>
      ${symbol('cloud',359,107,.75)}${symbol('cloud',745,71,.54)}${symbol('cloud',892,122,.9)}
      ${symbol('cloud',100,148,.65)}${symbol('cloud',11,168,.36)}
      ${symbol('bird',673,104,.8)}${symbol('bird',646,86,.6)}${symbol('bird',291,156,.65)}
      <path d="M0 197Q49 128 110 175L148 196 238 127Q262 111 287 132L362 188 440 119 598 202 701 131Q715 116 731 129L799 182 944 104Q957 94 975 119L1000 140V332H0Z" fill="#b3d9df"/>
      <path fill="#e9fafb" d="M210 149l28-22q24-16 49 5l23 17-39-8-12 9-12-9Zm665-7 69-38q13-10 31 15l20 18-27-9-8 7-16-14-16 16-16-6Z"/>
      <path d="M0 253L114 178Q131 166 148 176L287 233 389 140Q407 118 431 141L593 231 746 158Q762 150 781 168L841 209 952 147 1000 183V324H0Z" fill="#87bdcd"/>
      <path fill="url(#mt-peak)" d="M263 287L533 91Q549 76 565 92L821 293Z"/>
      <path d="M548 84L508 218l-71 16-94 7Z" fill="#6da6c2"/>
      <path d="M548 84l117 92 82 63-143-48Z" fill="#87b4ce"/>
      <path fill="#f6fbff" d="M444 156L533 91Q549 76 565 92l82 66-39-14-14 11-36-31-20 18-15-6-37 34 7-27Z"/>
      ${symbol('flag',549,89,.85)}
      <path fill="#78bb9c" d="M0 204Q154 160 273 215T518 240Q610 167 773 207T1000 177V369H0Z"/>
      <path fill="#93ce91" d="M0 228Q189 193 321 237T560 244Q761 246 898 206T1000 234V400H0Z"/>
      <path fill="url(#mt-land)" d="M0 264Q164 193 306 257T629 254Q758 190 1000 278V840H0Z"/>
      <path fill="#e3efac" opacity=".69" d="M-4 352Q113 396 286 309T585 301Q709 352 799 339T1016 313L1020 443Q908 407 704 444T315 421Q113 390-4 470Z"/>
      <path fill="#d9eea6" d="M0 535Q165 466 383 502T687 498Q862 421 1000 456V519Q876 501 730 550T345 549Q232 523 0 592Z"/>
      <path d="M0 616Q125 520 313 611T632 588Q811 536 1000 613V747Q845 641 710 707T300 708Q136 661 0 746Z" fill="#9ed580" opacity=".65"/>
      <path d="M0 725Q146 650 349 711T648 723Q869 656 1000 728V840H0Z" fill="#c9e99a"/>
      <path d="M0 789Q148 732 338 805T722 796Q851 715 1000 750V840H0Z" fill="#94cf7a"/>
      <g fill="none">
        <path d="${river}" stroke="#76be8b" stroke-width="66"/>
        <path d="${river}" stroke="#f8f4cc" stroke-width="57"/>
        <path d="${river}" stroke="url(#mt-water)" stroke-width="48"/>
        <path stroke="#cff8fc" stroke-linecap="round" stroke-width="4" d="M908 498l22-6m-24 26-10 4m-47 60 11 9m29 43 14 4m-11 11 8-2m-67 11-41 5m-39 19-20-1m-30-13-28 1m-94 31 14-4m-40 21 17-8m7 55 20 17m53 37-14-11"/>
      </g>
      <g fill="none" stroke="#faf5cc" stroke-width="15" stroke-linecap="round">
        <path d="M136 311Q120 341 253 387M826 295Q851 322 737 387M132 597Q239 672 365 741M902 751Q774 706 673 635"/>
      </g>
      <use href="#mt-bridge" transform="translate(745 677) rotate(29)"/>
      ${trees()}
      ${symbol('school',134,312,1.02)}
      ${symbol('mill',167,601,1.07)}
      ${symbol('house',825,297,.96)}${symbol('house',889,313,.7)}
      ${symbol('house',902,753,1.22)}
      ${[[254,247],[607,261],[465,440],[920,430],[86,508],[240,548],[483,611],[346,684],[792,595],[45,659],[870,785],[254,802],[601,740],[944,332],[707,245],[523,309],[326,367],[101,409],[918,531],[531,550],[203,635],[477,773],[732,767],[728,801],[983,675],[367,497]].map(([x,y],i)=>symbol('grass',x,y,i%2?.81:1)).join('')}
      ${[[315,284],[56,406],[533,421],[398,543],[73,630],[940,401],[954,578],[318,657],[272,759],[486,795],[774,715],[34,784]].map(([x,y],i)=>symbol('stone',x,y,i%2?.85:.55)).join('')}
      ${flowers.map(([x,y])=>symbol('flower',x-10,y,.8)+symbol('flower',x+1,y+5,.67)+symbol('flower',x+8,y-5,.52)).join('')}
      ${symbol('bush',119,326,.94)}${symbol('bush',174,324,.65)}${symbol('bush',866,757,.88)}
      <g class="map-trails" fill="none" stroke-linejoin="round" stroke-linecap="round">
        ${['#ceaa64','#fff5ce'].map((color,i)=>`<path stroke="${color}" stroke-width="${i?34:39}" d="${paths.map(p=>p[2]).join(' ')}"/>`).join('')}
        ${paths.map(([a,b,path,x,y,angle])=>`<g class="map-link" data-road="${a}${b}"><path d="${path}" stroke="currentColor" stroke-width="5.4" stroke-dasharray="4 13" />
          <g transform="translate(${x} ${y}) rotate(${angle})"><circle r="12.5" fill="#fff5ce"/><path d="M-4-7L4 0-4 7" stroke="currentColor" stroke-width="5.5"/></g></g>`).join('')}
      </g>
    </svg>`;
  }
  // Quieter terrain behind the full network leaves the connectors legible.
  function backdrop(){
    return `<svg class="net-hills" aria-hidden="true" viewBox="0 0 1200 700" preserveAspectRatio="none">
      ${sprites}
      <g opacity=".48">
        <circle cx="245" cy="68" r="44" fill="#ffe2a1"/>
        ${symbol('cloud',345,62,.68)}${symbol('cloud',563,80,.78)}${symbol('cloud',1080,44,.78)}
        <path fill="#b8dee8" d="M0 130 121 68 192 127 335 55 472 115 600 30 718 126 840 51 986 145 1110 55 1200 111V254H0Z"/>
        <path fill="#fff" d="M506 93 600 30 682 97 636 80 627 90 602 64 575 84 550 76ZM266 90 335 55 402 85 353 80 336 68 327 82 305 77Z"/>
        <path fill="#9dcedc" d="M0 136 90 76 179 162 309 112 423 166 513 108 596 191 763 120 849 173 916 123 976 166 1130 106 1200 156V297H0Z"/>
        <path fill="#b5ded1" d="M0 162Q168 241 285 188T598 203T922 172T1200 198V389H0Z"/>
      </g>
      <path fill="#dcf1e9" d="M0 282Q166 196 346 273T653 246T962 265T1200 235V700H0Z"/>
      <path fill="#eaf6de" d="M0 400Q180 305 389 393T693 365T981 370T1200 380V700H0Z"/>
      <path fill="#ddefce" d="M0 516Q146 394 332 492T611 476T916 485T1200 435V700H0Z"/>
      <path fill="#cbe7b5" d="M0 604Q150 547 317 583T623 565T921 568T1200 516V700H0Z"/>
      <path fill="#b3dd97" d="M0 634Q108 574 293 637T651 638T945 646T1200 602V700H0Z"/>
      <path fill="#a3d283" d="M0 668Q173 624 288 684T615 669T920 677T1200 643V700H0Z"/>
      ${[[31,348],[51,371],[10,374],[921,638],[874,665],[897,649],[850,670],[1166,541],[1033,563],[109,701],[80,698],[1187,699],[1150,682],[992,697]].map(([x,y],i)=>`<g style="color:${palette[i%6]}">${symbol(i%3?'pine':'tree',x,y,i%2?.82:.6)}</g>`).join('')}
      ${symbol('school',1088,546,.66)}${symbol('bush',1117,552,.78)}
      ${symbol('house',887,681,.64)}${symbol('house',932,684,.48)}
      ${[[954,694],[966,698],[1144,567],[1157,559],[1026,578],[194,696],[370,671],[728,698],[773,696],[750,680],[434,658]].map(([x,y])=>symbol('flower',x,y,.83)).join('')}
    </svg>`;
  }
  window.mapTerrain={points,landscape,backdrop};
})();

