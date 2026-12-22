/* Original block-print plates for the second spread. Shared by the physical
   paper pieces and the two folded faces of the curling leaf; the architectural cutout is mounted separately, from a bundled licensed photograph. */
(() => {
  'use strict';
  // One continuous sheet, measured from its glued heel to its die-cut peaks.
  // Only the two short scores at the heel gather when the theatre stands.
  const box={x:34,y:87,w:362,h:249}, heel=25, faceDepth=box.h-2*heel;
  const env={x:68,y:169,w:298,h:182};
  const ink='#652f32', red='#ad3f31';
  const rect=(x,y,w,h,fill,extra='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${extra}/>`;
  const path=(d,fill,stroke='none',sw=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const text=(x,y,size,ink,str,attrs='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${ink}" ${attrs}>${str}</text>`;
  const defs=`<defs><linearGradient id="sleeveInk" x1="0" y1="0" x2="1" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#aa5a49"/><stop offset=".44" stop-color="#a15142"/><stop offset=".78" stop-color="#a95745"/><stop offset="1" stop-color="#934839"/></linearGradient><pattern id="redStock" width="33" height="29" patternUnits="userSpaceOnUse"><path d="M2 8l2-.3m7 13 3 .2m7-17 1 .6m6 10 2-.7M6 27l1.5-.4" fill="none" stroke="#f6d5ad" stroke-width=".62" opacity=".38"/><path d="M1 17l2 .2m14-9 3-.9m2 19 2-.4m4-24 1.8-.4" fill="none" stroke="#603f32" opacity=".40" stroke-width=".55"/></pattern><pattern id="weave" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M1 7l2-1m3-5h1" stroke="#8d6958" opacity=".14" stroke-width=".7"/></pattern><pattern id="hatch" width="5" height="7" patternUnits="userSpaceOnUse"><path d="M-2 7l7-7m-2 9l4-4" stroke="#f0e6ce" opacity=".37" stroke-width=".8"/></pattern><pattern id="key" width="17" height="8" patternUnits="userSpaceOnUse"><path d="M0 7V1h13v4H5v2h12" fill="none" stroke="#966b54" stroke-width="1.1"/></pattern></defs>`;
  const svg=(w,h,body,top=0)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 ${top} ${w} ${h}" width="${w}" height="${h}" font-family="'Songti SC','SimSun',serif">${defs}${body}</svg>`;
  const cssURL=s=>`url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const far='M0 113L23 97 37 100 64 73 75 77 99 55 111 66 133 61 155 85 173 79 187 64 196 68 217 43 231 57 243 48 266 70 279 66 304 88 327 69 343 74 362 61V199H0Z';
  const ridge='M0 145l32-24 14 6 33-27 14 5 20-21 30 22 18-8 27 17 16-6 26-25 14 8 15-13 37 28 13-5 26 16 27-20v101H0Z';
  const mountainLines='M21 112l39-31-8 14 22-15m11 13 16-28-3 17 13-8m51 21 27-23-9 16 16-8m14-15 8-15 9 10m14-3 11 13m30 22 20 7m13-14 13-11-4 11';
  // The die is cut once. An ordinate is the bite measured inward from the longest tip.
  const cut=[[0,0],[13,1],[30,5],[52,1],[73,10],[96,3],[116,7],[143,0],[161,4],[180,1],[201,9],[224,2],[238,6],[264,0],[283,5],[307,1],[328,8],[348,3],[362,0]];
  const chain=(outer,shift=0)=>cut.map(([x,d])=>`${x},${outer?box.h-d-shift:d+shift}`).join(' L');
  const trimmed=(body,outer)=>{const id=outer?'coverDie':'insideDie',base=outer?0:box.h;
    return `<defs><clipPath id="${id}"><path d="M0 ${base} L${chain(outer)} L${box.w} ${base}Z"/></clipPath></defs><g clip-path="url(#${id})">${body}${path('M'+chain(outer,.7),'none',outer?'#d6b38b':'#9d795d',1.3)}</g>`;};
  const inside=rect(0,0,box.w,box.h,'#e9d7b8')+rect(0,0,box.w,box.h,'url(#weave)')+
    '<circle cx="271" cy="42" r="17.5" fill="#b96648"/>'+path('M18 53q26 3 51-1m145-12q13 2 30-1m26 6q18 2 41-2','none','#f8e8cc',2)+
    path(far,'#c7a692','#e9d6b9',1.6)+path(mountainLines,'none','#e1c5a1',1.8)+path(ridge,'#ad7f70','#d8b59a',1.8)+path(ridge,'url(#hatch)')+
    path(`M0 165q38-21 65-17t59-18q47-18 89 1t74-3q37-15 75-18V${box.h}H0Z`,'#8c5e56')+
    path('M12 164q46-20 86-17m56-12q27-4 55 4m72-9q26-13 55-15','none','#cba286',2);
  // The title, paper fade and facade are one print across the three scores.
  // Crop its UVs, not the image: a window never jumps when its hinge moves.
  const cover='assets/img/hall/folio/jiangxi-hotel-photocard.webp?v=left-print12';
  function coverPanel(face,y){face.style.backgroundImage=`url("${cover}")`;
    face.style.backgroundSize=`${box.w}px ${box.h}px`;face.style.backgroundPosition=`0 ${-y}px`;}
  // The photo cut is a separate alpha layer: when the lid rises the sky is
  // visible around the cornice and through the balustrade, not inside a box.
  const town=path('M2 162q26-9 55-7l26 3q50-10 92-4t87-6q42-7 98 4v14H2Z','#86584c','#dec9a6',1.5);
  const walker=(x,y,s,lean=0)=>`<g transform="translate(${x} ${y}) scale(${s}) rotate(${lean})" fill="#783f3f" stroke="#f4e4cb" stroke-width="1.3" stroke-linejoin="round"><path d="M-6-39q-1-6 5-8l5 1 3 4-2 5-3 2 1 3 6 4 7 1 5-5 2 3-6 8-11-1-3 9 5 7 7 7-2 3-10-5-7-8-6 7-9 7-3-2 10-12 4-10-1-8-6 8-5 3-1-3 7-9 4-8 5-2Z"/><path d="M-6-44l3-4 7 1 4 4-2 1Z" fill="#9d6251"/><path d="M-2-33l6 13m-10-1 9 3" fill="none" stroke="#dfb99a" stroke-width="1.5"/></g>`;
  const parade=path('M0 82q36-14 64-10t49 1q43-9 75-4t57-1q43-11 70-10l47-12v60H0Z','#ba8170','#f1e8d1',2)+path('M42 82L33 5','none','#e8dfc7',5)+path('M42 82L33 5','none',ink,2.3)+path('M34 8c21-10 33 6 55-1l-8 11 13 7c-24 7-40-8-57 1Z',red,'#f6e4c7',1.7)+path('M41 12q9-2 19 2m4 1 9 1','none','#cf9276',1.4)+walker(49,85,1.12,-6)+walker(86,88,.79,7)+walker(282,79,.83,2)+walker(315,72,.68,-7)+path('M0 92q32-12 58-6t50 0q63-10 103-3t82-8q38-12 69-12v44H0Z','#91514b')+path('M6 90q32-8 48-3m116-4q20-1 33 2m94-8q24-8 42-10','none','#e1bc9d',1.5);
  const frame=path('M0 25l7 7 4 19 9 10 25 4 22-2 31 3 35-2 49 3 51-3 24 2 39-5 28-8 16-11 10-20 12-13v65H0Z','#7a4841','#eedbb5',2)+path('M12 58l12 7 20 2m209-1 34-3 19-4m25-6 16-14','none','#bb8b6f',1.7);
  const arch=path('M1 6l7 9 3 21 9 13 19 10-5 3-16-6 8 11-4 5-13-14 4 27 10 14 15 11-5 5-18-11 1 15 12 17H1ZM328 138l9-14 7-21 1-23 4-21 6-10 7-4v93Z','#936653','#e8cfaa',1.5)+path('M6 39q2 26 11 43m330 25 5-29','none','#b58a6e',1.2);
  const stock={arch:svg(362,139,arch),town:svg(362,166,town),parade:svg(362,106,parade),frame:svg(362,74,frame)};
  // Each interval is a piece of the same stock. The inside is read in the
  // opposite direction because its face is physically turned over about X.
  for(const [name,y,h] of [['heel',0,heel],['return',heel,heel],['board',2*heel,faceDepth]]){
    stock[name+'In']=svg(box.w,h,trimmed(inside,false),box.h-y-h);
  }
  // A right-opening sleeve, with the seam, postmark and address printed on
  // its stock. There is no easel: only the flap ever leaves the page.
  const envBase=rect(1,1,296,180,'#a36350','stroke="#945e49" stroke-width="1"')+rect(4,3,290,176,'url(#redStock)');
  const outline='M1 1H297V52q-15 10-15 38t15 38v53H1Z';
  const pocket=path(outline,'url(#sleeveInk)','#764139',1.7)+path(outline,'url(#redStock)')+path('M5 6l110 81-111 88m2-6 96-80','none','#82483d',1.6)+path('M9 8l98 72m-96 91 84-73','none','#c8896b',1)+rect(41,40,187,81,'#eddbb7','stroke="#c19672"')+rect(46,45,177,71,'none','stroke="#a77b61" stroke-width=".8"')+text(55,61,8,red,'青 花 有 章   /   策 展 室')+text(134,91,23,ink,'观展人亲启','font-weight="700" text-anchor="middle" letter-spacing="3"')+path('M79 101h111','none','#b49574',.9)+text(20,162,8,'#f0d5ad','景 德 镇   /   手 递')+path('M189 151q17 6 36 2t29-1m-64 5q17 6 36 2t28-1','none','#d29672',1.4);
  // Local hinge is at x=69; the lip points left over the closed pocket.
  const flap=path('M69 0v182h-3L4 102q-8-11 0-22L65 1Z','#b2604c','#864336',1.5)+path('M63 8L9 81q-6 9 0 17l54 76','none','#dfac82',1.6)+'<circle cx="24" cy="91" r="15" fill="#874338" stroke="#ebc797"/><circle cx="24" cy="91" r="11.8" fill="none" stroke="#cb9670"/>'+text(24,96,13,'#f4dbb5','邀','text-anchor="middle"');
  const lining=path('M69 0v182h-3L4 102q-8-11 0-22L65 1Z','#d2a684','#a77f66',1.4)+path('M62 10L10 83q-5 7 0 14l52 75','none','#efcfaa',1.8);
  const note=rect(1,1,256,153,'#f2e5ca','stroke="#ac9376" stroke-width="2"')+rect(5,4,248,145,'none','stroke="#c0aa87"')+rect(8,8,242,136,'url(#weave)')+path('M10 142h236m-234 4h230','none','#c0a17e',1.2)+text(20,34,10,red,'青 花 有 章   /   私 函')+text(21,73,23,ink,'山河入瓷','font-weight="bold" letter-spacing="2"')+text(22,97,10,ink,'展 馆 邀 请 函')+path('M18 119h98m-98 5h68','none','#ba9a77',1)+path('M186 12v126','none','#ceb99a',1)+path('M188 12v126','none','#fff0d3',1)+text(219,53,9,red,'笺 · 贰','text-anchor="middle"');
  Object.assign(stock,{envBase:svg(298,182,envBase),pocket:svg(298,182,pocket),flap:svg(69,182,flap),lining:svg(69,182,`<g transform="translate(69 0) scale(-1 1)">${lining}</g>`),note:svg(258,155,note)});
  // Shared page coordinates: below the closed card (y=336), above the notes.
  const dragLabel=raised=>raised?'向下拖动合上':'向上拖动翻开';
  function dragCue(raised){const colour='#844735';return `<g data-paper-cue="scenery" transform="translate(153 369)"><g${raised?' transform="rotate(180 7 -6)"':''}>${path('M7 2v-16m-5 6 5-6 5 6','none',colour,1.7)}</g>${text(24,0,18,colour,dragLabel(raised),'letter-spacing="1.2"')}</g>`;}
  const tilt=-4;
  function impression(right){const lines=right?'M44 342Q155 373 288 325t131-89m-374 113q121 28 232-9t146-96':'M14 334q65-21 112-8t91-2q65-25 112-19t106-26m-421 61q72-22 122-7t90-3q66-25 112-19t95-26';
    return rect(0,0,450,600,'#f1e6cc','fill-opacity=".86"')+`<g fill="none" stroke="#b79572" opacity=".42"><path d="${lines}"/><path transform="translate(0 5)" d="${lines}" stroke-width=".55"/></g>`+(right?`<g transform="rotate(-12 315 194)" fill="none" stroke="#ae6751" opacity=".70"><circle cx="315" cy="194" r="34"/><circle cx="315" cy="194" r="29.5" stroke-width=".6"/><path d="M281 190h68m-66 12h63m6-11q12-5 23 0t25 0m-48 8q12-5 23 0t25 0"/></g>`+text(315,198,10,'#99604c','景 德 镇','text-anchor="middle" transform="rotate(-12 315 194)"')+text(74,86,11,'#925846','笺   /   策展来信')+path('M74 95h29','none','#b89470'):'');}
  function plate(right){if(!right)return '';const q=env;const contents=`<g transform="rotate(${tilt} 149 91)">${envBase}<g transform="translate(26 14)">${note}</g>${pocket}<g transform="translate(228 1) scale(1 .98901)">${flap}</g></g>`;return `<svg x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" overflow="${right?'visible':'hidden'}" viewBox="0 0 ${q.w} ${q.h}" font-family="SimSun,serif">${defs}${contents}</svg>`;}
  const pavement=rect(0,0,box.w,box.h,'#e0cba7')+rect(0,0,box.w,box.h,'url(#weave)')+
    Array.from({length:12},(_,j)=>path(`M0 ${j*20+6} Q148 ${j*20+2} 362 ${j*20-2}`,'none','#b89b78',.75)).join('')+
    path('M10 224q88-14 159-7t177-12m-324 24q82-12 151-6t168-11','none','#c2a17e',1.1);
  const paving=Array.from({length:5},(_,j)=>{
    const w=65+j*10,x=179-w/2,y=124+22*j;
    return path(`M${x} ${y}h${w}l4 17h-${w+7}Z`,'#c3aa83','#efdeba',1.4)+
     path(`M${x+5} ${y+4}l${w-8} -1`,'none','#dbbe96',1.4);
  }).join('');
  const deckTop=svg(box.w,box.h,pavement+paving+`<g opacity=".67">${path('M20 213q13-15 26 0t30-5m190 8q17-9 25-4t22-9m-187 14l9-6m-17 14l-9 5','none','#9a6542',2.5)}</g>`);
  window.PorcelainGalleryPrint={box,heel,faceDepth,cut,env,tilt,impression,dragCue,dragLabel,plate,cover,coverPanel,deckTop,stamp:name=>stock[name],
    hotel:'assets/img/hall/folio/jiangxi-hotel-cut.webp',texture:name=>cssURL(stock[name])};
})();
