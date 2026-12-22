/* The same print is used by the pastedown, bent paper and flexible turning sheet.
   Only the hit areas and the reader's seven tiny vermilion marks sit above it. */
(()=>{
'use strict';
const A=window.FolioArt;
const {group,rect,circle,text,path,deep,red,gold,cream,svg}=A;
const chapters=window.PorcelainFolio.chapters;
const index=document.querySelector('.contents-transcript');
const serial=i=>String(i+1).padStart(2,'0');
function link(i){
 const page=chapters[i],a=document.createElement('a');a.href='#'+page.id;a.dataset.turn=i+1;
 a.setAttribute('aria-label',serial(i)+' '+page.dataset.title+'。'+page.dataset.tocNote);
 a.draggable=false;return a;
}
chapters.forEach((p,i)=>{const a=link(i);a.textContent=serial(i)+'　'+p.dataset.title;index.append(a);});
// A round window on the Chang River, assembled from the book's own dies.
function windowCut(){
 return svg(300,300,circle(150,150,141,'#efe3c9','#ac8b5b')+circle(150,150,136,'#fbf2d9','#415c68')+
  '<clipPath id="sill"><circle cx="150" cy="150" r="130"/></clipPath><g clip-path="url(#sill)">'+
  group('translate(-23 29)',A.mountains())+group('translate(49 36) scale(.72)',A.pavilion())+
  group('translate(-29 161) scale(1.12)',A.river())+rect(0,272,300,20,'#265785')+'</g>'+
  circle(150,150,130,'none','#987848')+A.lotus(150,282,.75,'#265376','#e8c584'));
}
const redInk='#96442d',deepInk='#193f58',rule='#ae9564';
const icons={intro:() =>group('translate(3 1) scale(.218)',A.pavilion()),
 process:() =>path('M4 52V34Q8 18 26 18L27 4H40L42 22Q56 26 56 52Z','#a35d44',deep,1.5)+path('M13 52V40A16 16 0 0 1 45 40V52Z',deep,gold)+path('M23 49Q17 42 27 32L29 39Q34 32 34 26Q49 49 33 49Z','#efaa46',cream)+path('M1 52H59','none',deep,3),
 hall:() =>rect(9,23,42,29,deep,gold)+A.roof(30,19,.26)+rect(17,27,26,25,'#436e80',gold)+path('M30 27V52M6 54H54','none',gold,2)+circle(26,40,2,cream)+circle(34,40,2,cream),
 centenary:() =>group('rotate(-9 30 30)',rect(5,14,50,34,'#9a392c',gold,2)+path('M6 15L30 36L54 15M6 47L24 30M36 30L54 47','none','#f2ce83',1.5)+circle(30,33,6,'#b87540',cream)+A.lotus(30,33,.17,cream,gold)),
 studio:() =>A.vase(12,2,.32,1),motifs:() =>A.lotus(30,31,1.1,'#24567b','#e0ece5'),
 glossary:() =>group('rotate(6 30 30)',rect(9,9,42,42,'none',red,3)+rect(12,12,36,36,red)+text(30,40,27,'瓷',cream))};
function row(i){return 91+(i<3?i+1:i-3)*112;}
function print(right){
 const start=right?3:0,end=right?7:3;
 const small=matchMedia('(max-width: 600px)').matches;
 const line=x=>path(`M39 ${x}H411`,'none',rule,1.1);
 let ink=rect(0,0,450,600,'url(#vellum)')+rect(14,15,422,570,'none',rule)+rect(18,19,414,562,'none','#c5b18c')+
  text(40,69,right?24:34,right?'小青寻瓷记':'立 体 书 目 录',deepInk,'start',700)+
  text(408,66,16,right?'下 篇  /  造 物':'上 篇  /  寻 青',redInk,'end',600)+line(84)+line(87);
 if(!right){
  ink+=circle(82,145,42,'#dfe5d9','#b69b6c')+A.vase(66,105,.43,0)+
   text(146,139,22,'给我的白瓷瓶，',deepInk,'start',600)+text(146,172,22,'找一抹喜欢的蓝。',deepInk,'start',600)+line(199);
 }
 for(let i=start;i<end;i++){
  const d=chapters[i].dataset, y=row(i),title=d.title.replace('·',' · ');
  ink+=group(`translate(39 ${y+21})`,icons[chapters[i].id]())+
   text(111,y+30,17,'—  '+serial(i),redInk,'start',600)+
   text(111,y+62,small?33:24,small?d.title.split('·')[1]:title,deepInk,'start',700)+
   text(111,y+90,small?22:16,small?d.role:d.tocNote,'#435c5c','start')+
   path(`M394 ${y+41}l7 6-7 6`,'none',redInk,2)+line(y+108);
 }
 ink+=A.scroll(225,560,.68,'#987d52')+text(right?401:48,566,14,right?'贰':'壹',redInk);
 return svg(450,600,ink);
}
function mount(panel,k){
 const nav=document.createElement('nav');nav.className='contents-page';nav.setAttribute('aria-label',k?'目录 · 造物':'目录 · 寻青');
 for(let i=k?3:0;i<(k?7:3);i++){
  const a=link(i);a.style.top=row(i)+'px';a.dataset.seal=chapters[i].dataset.short;
  nav.append(a);
 }
 panel.append(nav);
 return {fold(v){nav.hidden=v<.999;},detach(){nav.hidden=true;}};
}
function refresh(){
 const seals=window.PorcelainFolio.seals;
 for(const a of document.querySelectorAll('.contents-page a')){
  const seen=!!(seals & 1<<(Number(a.dataset.turn)-1));a.toggleAttribute('data-seen',seen);
  a.title=(seen?'已读 · ':'')+chapters[Number(a.dataset.turn)-1].dataset.title;
 }
 const log=document.querySelector('.contents-log');
 if(log){
  const tally=log.querySelectorAll('i');let count=0;
  tally.forEach((s,i)=>{const seen=!!(seals&1<<i);count+=Number(seen);s.toggleAttribute('data-ink',seen);});
  log.querySelector('small').textContent='青花印记　/　'+String(count).padStart(2,'0')+' · 07';
  log.querySelector('p').textContent=count===7?'七章都走过了。去合卷页，拼好我们的青花瓶。':'每到一章，我就盖下一枚印。翻回这里，能看见走过的路。';
 }
}
function margins(stage){
 const cameo=document.createElement('div');cameo.className='cover-cameo';cameo.setAttribute('aria-hidden','true');
 cameo.style.backgroundImage=A.url(windowCut());stage.append(cameo);
 const log=document.createElement('aside');log.className='contents-log';log.setAttribute('aria-label','我的阅读印记');
 log.innerHTML='<small></small><div></div><p></p>';
 for(const p of chapters){const stamp=document.createElement('i');stamp.textContent=p.dataset.short;log.querySelector('div').append(stamp);}
 stage.append(log);refresh();
}
window.PorcelainContents={mount,print,refresh,margins};
})();
