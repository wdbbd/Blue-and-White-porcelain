/* Cut-paper artwork. Coordinates are points on the stock, not screen pixels.
   The same plates can be printed on a folded leaf or mounted on real hinges. */
(() => {
'use strict';
const blue='#214f83', deep='#122f55', cream='#fff3d6', red='#a54134', gold='#c99d5c';
const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const group=(transform,ink)=>`<g transform="${transform}">${ink}</g>`;
const path=(d,fill='none',stroke='none',width=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const rect=(x,y,w,h,fill,stroke='none',r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
const circle=(x,y,r,fill,stroke='none')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
const escape=s=>s.replace(/[<>&]/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;'}[c]));
const text=(x,y,size,str,fill=deep,anchor='middle',weight=500)=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${fill}">${escape(str)}</text>`;
const defs=`<defs>
<linearGradient id="vellum" x1="0" x2=".38" y2="1"><stop stop-color="#f8f1df" stop-opacity=".81"/><stop offset=".63" stop-color="#faf4e6" stop-opacity=".91"/><stop offset="1" stop-color="#ebdfc7" stop-opacity=".95"/></linearGradient>
<linearGradient id="soffit" x2="0" y2="1"><stop stop-color="#291910"/><stop offset="1" stop-color="#422615" stop-opacity="0"/></linearGradient><linearGradient id="china"><stop stop-color="#7199ab"/><stop offset=".14" stop-color="#cededa"/><stop offset=".38" stop-color="#fffdf0"/><stop offset=".67" stop-color="#e3ede5"/><stop offset="1" stop-color="#7397af"/></linearGradient>
<linearGradient id="slate" x2=".2" y2="1"><stop stop-color="#37719a"/><stop offset="1" stop-color="#112e55"/></linearGradient>
<linearGradient id="wash" x2="0" y2="1"><stop stop-color="#f9edd0"/><stop offset="1" stop-color="#d7c29b"/></linearGradient>
<linearGradient id="beam" x2="0" y2="1"><stop stop-color="#fff6c9" stop-opacity=".84"/><stop offset="1" stop-color="#ffcc6b" stop-opacity=".04"/></linearGradient>
<radialGradient id="glow"><stop stop-color="#fff2af"/><stop offset=".4" stop-color="#ffbd59" stop-opacity=".78"/><stop offset="1" stop-color="#eb6729" stop-opacity="0"/></radialGradient>
<pattern id="tiles" width="9" height="9" patternUnits="userSpaceOnUse"><path d="M1 0L0 9 M3 0L2 9" stroke="#d5e8eb" opacity=".4" fill="none"/></pattern>
<pattern id="weft" width="13" height="15" patternUnits="userSpaceOnUse"><path d="M2 5l4 -1m2 6h2M1 12l1 1" stroke="#ac8f68" opacity=".18"/></pattern>
</defs>`;
// A single small, seeded rag stock sample. Apply it through each die silhouette
// once, not as a screen filter: the fibres move and foreshorten with the ink.
const fibres=(()=>{
 const c=document.createElement('canvas');c.width=c.height=112;
 const ctx=c.getContext('2d'),im=ctx.createImageData(112,112);let seed=2087;
 for(let j=0;j<im.data.length;j+=4){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const v=18+(seed>>>24)*.81;
  im.data.set([v+5,v,v-6,255],j);}
 ctx.putImageData(im,0,0);return c.toDataURL('image/webp',.63);
})();
function svg(w,h,ink){
 const grain=w*h>2700&&ink.length>0&&!(w===450&&h===600);
 const body=!grain?ink:`<defs><pattern id="rag" patternUnits="userSpaceOnUse" width="104" height="104"><image width="104" height="104" href="${fibres}"/></pattern>
 <g id="die">${ink}</g><mask id="sil" mask-type="alpha"><use href="#die"/></mask></defs>
 <use href="#die"/><rect width="100%" height="100%" fill="url(#rag)" mask="url(#sil)" opacity=".25" style="mix-blend-mode:soft-light"/>`;
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" font-family="STSong,SimSun,serif" stroke-linejoin="round" stroke-linecap="round">${defs}${body}</svg>`;
}
// Self-contained, including when the sheet texture is decoded as an SVG image.
const photo=(key,x,y,w,h)=>`<image x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="none" href="data:image/webp;base64,${window.FolioCuts[key]??window.GardenCuts[key]}"/>`;
const url=plate=>`url("data:image/svg+xml,${encodeURIComponent(plate)}")`;
function lotus(x,y,k=1,c=blue,light=cream){
 const petals=times(7,i=>group(`rotate(${(i-3)*23})`,path('M0 0Q-14 -9 0 -25Q14 -9 0 0',light,c,1.4)+path('M0 -3 Q-5 -9 0 -19 Q5 -10 0 -3',c)));
 return group(`translate(${x} ${y}) scale(${k})`,petals+path('M-17 0Q-10 -6 0 0Q8 -6 17 0 Q0 14 -17 0',c)+circle(0,0,3,gold));
}
function scroll(x,y,k=1,c=blue){return group(`translate(${x} ${y}) scale(${k})`,path('M-64 0C-38 16 -20 -8 -36 -14C-53 -20 -57 7 -40 0 Q-32 -3 -39 -7 M-28 -4 Q-19 -25 -2 -23 M-55 4Q-36 24 -18 7 Q-30 7 -38 11 M64 0C38 16 20 -8 36 -14C53 -20 57 7 40 0 Q32 -3 39 -7 M28 -4 Q19 -25 2 -23 M55 4Q36 24 18 7 Q30 7 38 11','none',c,2)+lotus(0,0,.85,c));}
const shapes=[
'M46 8H74L71 22Q71 26 89 33Q115 42 108 71C104 101 82 132 94 165H26C38 132 16 101 12 71Q5 42 31 33Q49 26 49 22Z',
'M39 8H81Q56 55 91 88C119 116 112 150 85 163L87 169H33L35 163C8 150 1 116 29 88Q64 55 39 8Z',
'M43 8H77L75 53Q75 61 94 70C118 82 115 135 95 150L91 167H29L25 150C5 135 2 82 26 70Q45 61 45 53Z'];
const shapeNames=['梅瓶','玉壶春瓶','长颈瓶'];
function vase(x,y,k=1,type=0,c=blue){
 const cy=[91,128,114][type],r=[14,21,17][type];
 const band=Y=>path(`M22 ${Y}q38 11 76 0m-76 4q38 11 76 0`,'none',c,1.8);
 const pattern=c?band(cy-36)+band(cy+14)+scroll(60,cy,.65,c)+path('M49 20q11 3 22 0M37 157q23 4 46 0','none',c,2.5):'';
 return group(`translate(${x} ${y}) scale(${k})`,path(shapes[type],'url(#china)','#456984',1.5)+pattern+`<ellipse cx="60" cy="8" rx="${r}" ry="3.4" fill="#617f8c" stroke="${c||'#919d9d'}" stroke-width="2"/>`+path('M30 165q30 5 60 0v5q-28 6 -60 0Z','#ccd9d2','#436486',1.5));
}
const wave=(x,y,k,c=blue)=>group(`translate(${x} ${y}) scale(${k})`,times(6,i=>path(`M0 ${i*4}q14 -12 29 0t29 0t29 0t29 0`,'none',c,1.6)));
function roof(x,y,k){
 const shape='M-111 -14Q-103 2 -61 -13L-33 -33H33L61 -13Q103 2 111 -14Q108 5 81 9Q0 18 -81 9Q-108 5 -111 -14Z';
 return group(`translate(${x} ${y}) scale(${k})`,path(shape,'url(#slate)',cream,1.6)+path(shape,'url(#tiles)')+path('M-109 -11Q-102 15 -42 6H42Q102 15 109 -11M-37 -36q37 4 74 0M-33 -31L-49 4M33 -31L49 4','none',gold,2.7)+path('M-94 6v9m188 -9v9','none',red,1.6)+circle(-94,16,2.6,gold)+circle(94,16,2.6,gold));
}
function pavilion(lit=false,projecting=false){
 const storey=(x,y,k,i)=>group(`translate(${x} ${y}) scale(${k})`,
  rect(-75,1,150,53,'#873e2f',gold)+rect(-67,9,134,38,lit?'#ffce74':'#f7dda3')+times(13,j=>rect(j*10-61,10,2,35,'#813e29'))+times(7,j=>rect(j*23-71,5,5,48,'#9c3828',gold))+
  path('M-79 33h158m-158 10h158M-82 49h164','none',cream,3)+times(11,j=>rect(j*15-76,30,2.5,19,cream))+
  (projecting?'':roof(0,0,1))+(i===2?rect(-35,10,70,21,deep,gold,1)+text(0,26,15,'龙珠阁','#ffe0a2'):''));
 return path('M17 260l6-33 44-23 26-9h85l29 12 30 12 15 41Z','#507a78',cream,2)+
  path('M33 230h200l13 30H17Z','#decba5',blue,1.7)+times(4,i=>path(`M${85-i*6} ${233+i*7}h${91+i*12}`,'none','#8a755b',2))+
  times(4,i=>storey(130,59+i*42,.72+.092*i,i))+
  path('M104 36L130 12L156 36Z',deep,gold,1.6)+path('M130 3v14','none',gold,2)+circle(130,10,5,gold,deep);
}
function mountains(){return circle(254,53,41,'#d88054')+circle(254,53,35,'none','#f0ad73')+path('M2 199V97L38 61L53 66L77 22L126 82L141 68L181 112L215 91L240 109L294 52L308 76L322 63L344 98V199Z','#88adac',cream,3)+path('M2 199V143L35 84L75 134L128 73L175 134L196 128L211 150L274 89L297 106L327 79L344 101V199Z','#456f81',cream,2)+path('M10 140L38 92L25 133L47 118M54 83l24 -55 -6 37 12 -6 18 19M268 118L292 65L292 83L300 81M309 110l18 -26 -2 21','none','#c4d7c8',2)+times(4,i=>group(`translate(${i*90} ${72+i%2*37})`,path('M1 0h75m-53 6h56M40 -7h38','none',cream,1.5)));}
function river(lit){return path('M1 104V69q32-29 63-7l28-12 27 14 52-9 24 6 54-34 28 9 50 19 16 11v38Z','#518084',cream,2)+
 path('M13 79V50Q15 27 42 29L51 8H65L67 37Q84 40 91 79Z','#ad6341',cream,2)+path('M29 78V62a16 16 0 1 1 32 0V78Z',deep,gold,2)+
 path('M38 74Q30 65 42 61L46 51Q61 67 51 74Z',lit?'#ffcc58':'#cf633a')+(lit?circle(45,64,43,'url(#glow)'):'')+
 path('M2 75Q62 84 96 72T209 74T344 71V104H2Z','#265785',cream,2)+times(3,i=>wave(4+i*113,85,.93,'#c0dad7'))+
 path('M184 61L265 61L252 75H200Z','#af6337',cream,2)+path('M223 61V5L193 53H222M228 53V18L253 53Z',cream,deep,1.5)+path('M204 42h17m-9-13h9m7 13h15','none',gold,2);}
// A real opening in the front wall. The case and the back wall stand on
// separate creases and are visible through the aperture from oblique angles.
function hall(){
 const d='M7 258V39H22L38 19H103L117 4H229L243 19H308L324 39H339V258H284V62H62V258Z';
 return path(d,'url(#slate)',cream,2)+path('M59 249V59H287V249','none',gold,4)+
 [13,289].map(x=>rect(x,52,44,197,blue,gold)+rect(x+4,60,36,180,'url(#tiles)',gold)+times(4,i=>lotus(x+22,98+i*39,.62,cream,deep))).join('')+rect(5,244,336,11,gold,deep)+rect(0,253,346,7,deep,gold)+rect(98,12,150,39,deep,gold,2)+text(173,40,24,'3D 展馆','#ffe5ad','middle',700)+scroll(57,39,.45,cream)+scroll(289,39,.45,cream);
}
function hallLights(){
 return rect(2,1,268,204,'#102539',gold)+rect(9,7,254,193,'#183549',gold)+
 [58,136,214].map(x=>posLamp(x)).join('');
}
function posLamp(x){return group(`translate(${x} 20)`,path('M-6 0H6L38 154H-38Z','url(#beam)')+rect(-9,0,18,5,cream,gold));}
function hallCases(){return times(3,j=>group(`translate(${42+j*74} 0)`,rect(-28,115,56,49,'#ae8a59',deep)+rect(-31,112,62,7,cream,gold)+photo(['flower','cloud','plum'][j],-27,119-[119,90,77][j],54,[119,90,77][j])));}
function potNiche(){return path('M2 209V52A48 48 0 0 1 98 52V209Z','#447286',cream,2)+path('M7 201V52A43 43 0 0 1 93 52V201Z','url(#slate)',gold,1.8)+times(7,j=>path(`M10 ${60+j*18}h5M85 ${60+j*18}h5`,'none',gold,1.4))+lotus(50,34,.8,'#e2be7f',deep);}
const door=side=>rect(0,0,111,181,'url(#slate)',gold)+rect(6,6,99,169,'none',cream)+rect(12,13,87,155,'none',gold)+times(6,i=>path(`M${19+i*14} 14v154`,'none','#5a839e',1))+circle(55,81,33,cream,gold)+lotus(55,91,1.25)+scroll(55,144,.62,cream)+circle(side?13:98,106,7,gold,cream)+circle(side?13:98,113,6,'none',gold);
const steps=['素坯','拉坯利坯','画青花','施釉','入窑','成品'];
const stepPlate=i=>rect(0,0,130,43,i%2?'#e5d5b1':'#fff4d7',gold)+text(17,27,15,`0${i+1}`,red)+text(77,28,19,steps[i],deep,'middle',700)+path('M31 9V34','none',gold);
const tag=(w,label)=>rect(0,0,w,35,red,'#ffd792',3)+rect(3,3,w-6,29,'none','#dc9a69')+text(w/2,24,17,label,cream,'middle',700);
const brushes=()=>path('M27 222l-8-71H85L74 222Z','#396887',gold,2)+times(4,i=>group(`translate(${31+i*14} 163) rotate(${i*10-15})`,rect(-4,-100,8,89,'#992e29',gold)+rect(-5,-114,10,17,deep,gold)+path('M-5-114Q-13-130 3-156Q13-128 5-114Z',cream,deep,1.8)))+rect(16,152,73,16,deep,cream)+lotus(51,205,1.2,cream,blue)+path('M252 181H339Q337 224 294 224Q253 222 252 181Z','url(#china)',deep,2)+`<ellipse cx="295" cy="180" rx="44" ry="9" fill="${blue}" stroke="${cream}" stroke-width="4"/>`+scroll(295,209,.38)+times(3,i=>circle(266+i*28,151,14,cream,blue)+circle(266+i*28,151,10,['#4a8e98',blue,'#273965'][i]));
const table=()=>path('M3 5H343L337 23H316L306 55H289L285 23H61L57 55H39L29 23H9Z',deep,gold,2)+rect(1,2,344,10,'#b48b57',cream,2)+rect(96,10,154,38,deep,gold,3)+path('M59 22h36M61 27h34M251 22h36M251 27h34','none',gold,2);
// The same catalogue photograph travels from the scroll to the repaired pot.
const patterns=[
 ['清','缠枝莲','枝蔓相接 · 生生不息','lotusVine'],
 ['清','海水江崖','山石长立 · 江海安澜','seaCliff'],
 ['明','云龙','腾云行雨 · 风调雨顺','cloudHead'],
 ['明','花鸟','繁花鸣禽 · 春意常在','bird']
];
function fan(i){const [era,name,meaning,cut]=patterns[i];return path('M5 33Q69-12 133 33L93 191L70 219L45 191Z',i%2?'#e4e9dc':'#fcf1d2',blue,2)+path('M12 37Q69-2 126 37L91 177L69 205L48 177Z','none',gold,1.5)+text(69,51,17,era+' · '+name,blue,'middle',700)+`<clipPath id="medallion"><circle cx="69" cy="90" r="33"/></clipPath><g clip-path="url(#medallion)">${photo(cut,35,56,68,68)}</g>`+circle(69,90,33,'none',gold)+text(69,136,12,meaning.split(' · ')[1],red)+lotus(69,172,.58)+circle(69,199,5,gold);}
window.FolioArt={photo,deep,blue,red,gold,cream,times,group,path,rect,circle,text,svg,url,lotus,scroll,vase,shapeNames,wave,pavilion,roof,mountains,river,hall,hallCases,hallLights,door,stepPlate,tag,potNiche,brushes,table,patterns,fan};
})();
