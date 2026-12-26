/* Three independent paper scenes, using the book's inks, dies and rag stock.
   The museum links below are visual references, not hotlinked page assets. */
(()=>{
 'use strict';
 const {circle,rect,path,group,times,svg,cream,deep,blue,gold,red,pavilion,mountains,river,wave,vase,lotus}=FolioArt;
 const bone='#f6e9c9',teal='#35666b',clay='#ad5d38',brick='#743e30';
 const at=(x,y,k,ink)=>group(`translate(${x} ${y}) scale(${k})`,ink);
 const line=(d,c=bone,w=2)=>path(d,'none',c,w);
 const leaf=(ink,fold,kind='')=>({ink,fold,kind});
 const swifts=(x,y,k)=>at(x,y,k,line('M0 0q10 -1 13 7q2 -7 11 -10M31 16q8 0 10 6q2 -6 8 -7M51 -9q6 -2 10 5q1 -6 9 -8',deep,2.6));
 const pine=(x,y,k)=>at(x,y,k,line('M-4 1Q4 -23 0 -72M1 -34l-18 -16M3 -53l14 -7','#583f2d',5)+
  [[-14,-40,1],[14,-55,.9],[-4,-71,.82]].map(([a,b,s])=>at(a,b,s,path('M-26 1Q-30 -8 -14 -12Q-3 -30 11 -14Q24 -15 28 -3L17 2H-19Z',teal,bone,2)+line('M-20 -6l14 -4m5 -7 12 9m0 0 7 1','#a7bf98',2))).join(''));
 const houses=(x,y,k)=>at(x,y,k,times(5,i=>at(i*29,[1,8,-6,5,0][i],1,
  rect(0,0,32,38,bone,teal)+path('M-5 3L6 -10H28L36 3Z',deep,bone)+rect(5,10,9,21,brick)+rect(19,10,8,10,teal)+line('M-2 6h34M2 28h27',gold,1.4))));
 function tower(){
  return [leaf(at(4,26,1.36,mountains())+swifts(20,85,.86),297),
   leaf(houses(20,259,.88)+pine(65,264,1.12)+houses(342,260,.81)+pine(411,257,.85),274),
   leaf(at(62,1,1.37,pavilion(true)),356),leaf(at(4,241,1.36,river(true)),382)];
 }
 function sails(){
  const mast=line('M241 317V19M347 317V88','#603825',6)+line('M101 301L240 36L377 290M342 106L403 277','#705348',1.8);
  const flag=path('M239 23C210 32 198 4 151 23Q168 23 179 32L162 43Q191 31 210 40L239 42Z',red,bone,2)+line('M226 33Q208 33 194 25',gold);
  const sail=path('M234 51Q169 85 115 89Q63 160 97 257Q155 230 234 253Z','url(#wash)',cream,4)+
   path('M232 58Q175 90 123 94Q74 157 102 246Q159 223 232 246Z','#f4e3ba','#ba8652',1.6)+
   path('M236 56Q211 112 215 247L235 252Z','#dbb584')+lotus(162,182,1.15,blue,'#f9eac4')+
   times(7,i=>line(`M238 ${55+i*32} Q174 ${84+i*24} ${[117,100,90,86,85,88,96][i]} ${90+i*27}`,brick,3))+
   line('M121 92Q76 159 100 251M230 52V250',clay,2.3);
  const foresail=at(108,84,.99,path('M243 25Q300 91 298 179L243 166Z','#ba4f2f',bone,3)+
   times(5,i=>line(`M243 ${51+i*27}l${[19,31,43,49,53][i]} ${4+i*2}`,'#f4c678',2.5)));
  const cabin=rect(102,269,114,35,'#ca8b4a',deep)+times(5,i=>rect(109+i*21,275,13,19,deep,cream))+
   path('M85 274Q98 251 111 254H201Q220 254 231 274Z',teal,cream,2)+times(9,i=>line(`M${110+i*12} 256l-6 16`,'#9ebaa1',1.4));
  const freight=times(3,i=>at(260+26*i,267+i%2*5,1,rect(0,0,23,36,'#d89956',brick,4)+line('M2 6h19M2 24h19M7 2v30M16 2v30',brick,2)));
  return mast+flag+sail+foresail+cabin+freight+
   path('M51 274Q223 320 421 270L394 314Q340 338 103 332L71 320Z','#793b2e',cream,3)+
   path('M61 284Q237 322 409 279L397 299Q232 330 74 304Z','#b86036')+line('M67 297Q238 335 405 289M90 315Q237 338 392 308','#f3c27a',3)+
   circle(392,292,6,cream)+circle(394,292,3,deep)+times(11,i=>circle(104+i*25,305+9*Math.sin(i*.3),2.6,'#ffd594'));
 }
 function waterway(){
  const peaks=path('M6 277V185L34 160L58 172L97 114L146 176L202 151L264 204L299 144L325 169L387 107L433 165L452 149L474 179V277Z','#96b9b2',bone,3)+
   path('M7 256V209L50 175L77 195L168 139L310 215L400 161L472 206V274Z','#507f85',cream,2)+line('M287 137h93m-75 6h39M14 126h68m-48 -6h59M386 181h71',cream,2);
  const bridge=path('M306 248Q376 195 473 221V249L440 253A38 36 0 0 0 365 255L306 261Z','#bf9e6f',bone,3)+line('M306 242Q380 192 472 215M363 251A40 39 0 0 1 442 248',brick);
  const tide=path('M6 252Q89 241 151 255T302 256T474 250V377H6Z','#579498',cream,3)+
   times(3,i=>at(12,270+i*26,1,times(6,j=>line(`M${j*76} ${Math.sin(j+i)*4}q18 5 57 0`,'#a1c8bd'))));
  const foam=path('M5 316Q55 300 116 330Q161 344 211 331T325 328T474 312V382H5Z','#265877',bone,3)+times(4,i=>wave(10+i*115,345,.98,'#98c8c5'));
  return [leaf(circle(357,110,73,'#edb373',bone)+circle(357,110,66,'none',cream)+peaks+swifts(273,57,.88),266),
   leaf(pine(38,240,1)+houses(12,221,1)+houses(315,196,.78)+bridge+tide,375),leaf(sails(),331,'junk'),leaf(foam,382)];
 }
 function furnace(){
  const dusk=path('M7 303L7 198L47 157L76 172L93 145A156 144 0 0 1 396 151L416 125L474 204V307Z',deep,bone,3)+
   circle(321,90,42,'#ffe2a2')+circle(321,90,36,'none',gold)+times(23,i=>circle(128+(i*61)%243,58+(i*31)%92,i%3?1.2:2.3,cream))+
   path('M7 246L38 189L60 206L125 131L175 197L251 131L341 170L401 123L474 197V330H7Z','#395e70','#afc5b5',2.5)+
   line('M259 124h66m33 -6h22m-31 -14h64M59 139h78m-54 -6h18','#ecdfbf',1.8);
  const smoke=path('M166 103C172 69 107 87 116 56Q119 46 141 44C112 41 75 51 50 25Q76 35 141 21C200 7 208 52 162 62Q210 75 180 101Z','#a4b7ad','#ede0bc',2)+line('M177 91Q179 80 149 72Q121 63 158 50Q183 42 161 34Q148 31 127 34');
  const wall=path('M110 324L136 100L187 100L202 156Q340 163 393 315L391 341H99Z','#844130',bone,3)+
   path('M125 238L143 103H178L184 168L171 224Z','#b75a32')+rect(130,91,62,17,brick,bone)+rect(126,85,68,8,'#bb6837',bone)+
   times(6,i=>line(`M${141-i*1.6} ${116+i*11}h${43+i*2}m-15 0v9`,'#dd9654',1.7))+
   path('M46 345L58 250Q135 111 286 184Q381 194 421 331L416 350Z','#a15235',bone,3)+
   path('M35 251Q137 62 413 213L398 226Q163 116 50 259Z',deep,bone,3)+line('M51 242Q152 84 405 218',gold,3)+
   times(6,i=>line(`M${72-i*2} ${247+i*14}H${359+i*6}M${91+i%2*10} ${247+i*14}v12M${296+i%2*13} ${247+i*14}v12`,'#ce8550',2));
  const arch=path('M107 346V277A90 87 0 0 1 287 277V346Z','#733c2e','#ebae61',4)+times(13,i=>group(`rotate(${(i-6)*13.8} 197 278)`,path('M187 194L207 194L204 216H190Z',i%3?'#c57244':'#a64c2e','#f1b96c',1.4)))+
   path('M132 343V279A65 63 0 0 1 262 279V343Z','#411d20','#eb9a4d',4)+
   path('M146 336C121 298 173 286 158 259Q175 265 173 278C184 261 183 244 198 233C187 269 229 263 221 293Q240 281 233 265Q269 300 246 337Z','#f57926')+
   path('M161 338Q145 318 182 280Q178 303 187 306Q207 291 202 268Q225 301 217 311L237 294Q234 324 221 339Z','#ffda65')+path('M181 338Q165 334 199 298Q198 315 213 330L209 338Z','#fff1b9');
  const wood=times(3,i=>times(6-i,j=>at(23+j*17+i*9,347-i*15,1,path('M0 -8L49 -21L56 -8L4 8Z','#8e4d2c',gold)+circle(0,0,8,'#d8924d',brick)+circle(0,0,4,'none',brick))));
  const bench=path('M6 347Q114 331 248 343L474 337V382H6Z','#72432f',bone,3)+line('M11 361H469M14 368H466',gold,2)+wood+
   vase(301,197,.89,0)+vase(385,231,.67,2)+path('M258 304Q308 314 357 304Q349 346 308 346Q269 346 258 304Z','url(#china)',deep,2)+line('M262 311Q306 322 353 311M280 333Q309 343 336 333',blue,2.6)+lotus(307,331,.51);
  return [leaf(dusk,298),leaf(pine(423,298,1.32)+pine(450,308,.84)+pine(42,294,1.04)+path('M7 283Q33 297 67 272L418 286L445 304L473 289V359H7Z',teal)+smoke+wall+arch,347),
   leaf(circle(196,304,108,'url(#glow)')+circle(199,309,51,'url(#glow)')+circle(164,246,2,gold)+circle(224,234,2,cream),336,'embers'),leaf(bench,382)];
 }
 const scenes=[
  {id:'tower',make:tower,title:'珠山望瓷都',alt:'珠山群峰之间，龙珠阁的重檐高过窑房与江面',lead:'站在珠山望向昌江，山下是窑场，江边是码头。一座城的故事，就在这两处之间。',
   stop:'龙珠阁是辨认御窑遗址的地标。明清时，工匠在这一带为宫廷烧瓷。有的器物没能入选，留下的碎瓷片，却让今天的人得以拼出当年的器形和花纹。',
   source:'故宫博物院 · 景德镇御窑遗址考古发掘',href:'https://www.dpm.org.cn/journal/246860.html'},
  {id:'river',make:waterway,title:'一帆载青花',alt:'昌江水路，满载木桶的双桅帆船从粉墙黛瓦的码头驶过石桥',lead:'靠岸的船卸下瓷石和柴薪。等它再撑开帆时，船舱里已经换成了一摞摞青花碗。',
   stop:'瓷碗怕磕，船上又难免颠簸。工人先用稻草裹住碗，再把它们装进木桶。船沿昌江驶入鄱阳湖，有些瓷器还要翻山、换船，才能抵达广州，转运出海。',
   source:'香港海事博物馆 · 清代景德镇瓷器的制作与销售',href:'https://www.hkmaritimemuseum.org/post/china-porcelain-production-lang-zh?lang=zh'},
  {id:'kiln',make:furnace,title:'窑火见青蓝',alt:'月下柴窑，拱形窑门里火光正盛，柴垛旁陈列着青花瓶和碗',lead:'画坯时笔下还是灰黑的线条。等到窑门重开，透过一层清亮的釉，才能见到青花的蓝。',
   stop:'瓷石和高岭土配成白胎，画工蘸钴料落笔，外面再罩一层透明釉。装窑时，工匠把坯放进匣钵，挡住柴灰。窑里温度和气氛的变化，也会影响青花的发色。',
   source:'故宫博物院 ·《清代瓷器研究成果举要》',href:'https://www.dpm.org.cn/ceramics/talk/254672.html'}
 ];
 const $=id=>document.getElementById(id),buttons=[...document.querySelectorAll('article nav button')];
 function show(i){
  const s=scenes[i];if(document.body.dataset.landscape===s.id)return;
  document.body.dataset.landscape=s.id;
  if(!s.layers)s.layers=s.make().map(({ink,fold,kind},j)=>{
   const im=new Image();im.alt='';im.className=kind;
   im.style.setProperty('--fold',fold/388*100+'%');im.style.setProperty('--delay',j*.065+'s');
   im.src='data:image/svg+xml,'+encodeURIComponent(svg(480,388,ink));return im;
  });
  $('scenery').replaceChildren(...s.layers);$('scenery').setAttribute('aria-label',s.alt);
  for(const [id,value] of Object.entries({place:s.title,lead:s.lead,stop:s.stop,source:s.source}))$(id).textContent=value;
  $('source').href=s.href;document.title=s.title+' · 产地溯源｜瓷光集·数字瓷意馆';
  buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 }
 buttons.forEach((b,i)=>{
  b.onclick=()=>show(i);
  b.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();const next=(i+(e.key==='ArrowLeft'?-1:1)+buttons.length)%buttons.length;
   buttons[next].focus();show(next);
  }};
 });
 show(0);
})();
