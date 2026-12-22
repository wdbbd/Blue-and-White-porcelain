/* 小青寻瓷记. There is only one actor (and one chat trigger). Her shoes follow
   points on the two real leaves. All cues come from the mechanisms, not page
   timers. No pointer listeners, cloned displays or permanent animation loop. */
(()=>{
'use strict';
const desk=document.querySelector('.paper-theatre');if(!desk)return;
window.PorcelainContents.margins(desk);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const move=(x,y,r=0)=>`translate3d(${x}px,${y}px,0) rotate(${r}deg)`;
const centre=(r,base,u=.5,v=.5)=>({x:r.left-base.left+r.width*u,y:r.top-base.top+r.height*v});
const sprite={};
for(const name of ['wave','heat','letter','brush','bow']){
 const img=new Image();img.src=`assets/img/hall/qing-${name}.svg?v=paper-story27`;sprite[name]=img.src;
}
const wing=`<svg viewBox="0 0 40 55" xmlns="http://www.w3.org/2000/svg" stroke="#153f60" stroke-width="1.5">
 <path d="M39 31Q31 10 9 3Q-6 3 6 21L18 31Q7 40 20 49Q32 55 39 31Z" fill="#1b587b"/>
 <path d="M37 31L9 9Q21 12 30 22ZM33 31L9 16Q12 26 33 31ZM37 32Q18 31 20 41Q24 51 37 32Z" fill="#8ed5d3"/>
 <circle cx="22" cy="37" r="4" fill="#efbb61"/><path d="M7 8L10 11M7 15L9 17M21 47L24 48" stroke="#fff3d5"/></svg>`;
window.QingStory=(stage,actor)=>{
 const $=s=>stage.querySelector(s),img=actor.querySelector('img'),doll=actor.querySelector('.qing-puppet'),plain=img.src;
 const fx=document.createElement('div');fx.className='story-effects';fx.setAttribute('aria-hidden','true');stage.append(fx);
 let page='',beat='',pose='',parked=false;
 const running=new Set(),clock=new Set();
 function play(node,keys,ms,delay=0,easing='ease-in-out'){
  if(reduced.matches)return;
  const a=node.animate(keys,{duration:ms,delay,easing,fill:'backwards'});running.add(a);
  a.onfinish=()=>{running.delete(a);if(node.matches('.plum-flake,.kiln-spark'))node.remove();};return a;
 }
 function later(fn,ms){
  const id=setTimeout(()=>{clock.delete(id);fn();},ms);clock.add(id);
 }
 function prop(cls){const n=document.createElement('span');n.className=cls;fx.append(n);return n;}
 function dress(name=''){
  if(name===pose)return;
  pose=name;actor.dataset.costume=name;img.src=sprite[name]||plain;
 }
 function clear(){
  for(const timer of clock)clearTimeout(timer);clock.clear();
  for(const anim of running)anim.cancel();running.clear();fx.replaceChildren();dress();
 }
 function leave(){
  clear();beat=page='';delete actor.dataset.sceneAction;actor.classList.remove('on-leaf','story-parked');
 }
 // These are positions on the stock, not percentages of the application window.
 function mark(x,y){
  const right=x>=450,panel=$('.floor-panel.'+(right?'right':'left'));
  let foot=panel.querySelector('.story-foot');
  if(!foot){foot=document.createElement('i');foot.className='story-foot';panel.append(foot);}
  const tr=move(x-(right?450:0),y);
  if(foot.style.transform!==tr)foot.style.transform=tr;
  return foot.getBoundingClientRect();
 }
 function spot(){
  switch(page){
   case 'process':return beat==='hot'?[231,461]:[310,446];
   case 'hall':return beat==='inside'?[389,399]:[275,457];
   case 'centenary':return beat==='arrival'?[98,446]:[811,430];
   case 'studio':return [650,478];
   case 'motifs':return [beat==='flower'?717:203,458];
   case 'glossary':return beat==='bow'?[186,477]:[beat==='half'?810:86,461];
  }
 }
 function place(compact){
  const box=stage.getBoundingClientRect(),w=box.width,h=box.height;
  const top=document.querySelector('.site-header').getBoundingClientRect().bottom-box.top;
  const sw=actor.offsetWidth,sh=actor.offsetHeight;
  let x,y;
  if(page==='contents'){
   const edge=mark(0,0);
   if(compact){
    x=15;y=mark(0,600).bottom-box.top+3;
   }else if(h<580){
    const side=mark(900,300);x=side.x-box.left+15;y=h*.32;
   }else{
    x=edge.x-box.x-sw*.66;y=Math.max(top+4,edge.y-box.y-sh*.69);
   }
  }else if(page==='centenary'&&stage.hasAttribute('data-envelope-view')){
   // Stay at the top of the close-up, clear of both the flap and the draw path.
   x=compact?19:w*.5-sw*2.55;y=Math.max(top+3,h*.21-sh);
  }else{
   const pt=mark(...spot());x=pt.x-box.x-sw/2;y=pt.y-box.y-sh*.96;
  }
  x=clamp(x,6,w-sw-7);y=clamp(y,top+3,h-sh-58);
  actor.style.transform=move(x,y);
  const voice=actor.querySelector('.qing-bubble');
  const caption=$('.stage-caption')?.getBoundingClientRect();
  let tx=(w-voice.offsetWidth)/2,ty=top+Math.min(h*.058,58);
  if(compact&&caption)ty=Math.max(ty,caption.bottom-box.y+10);
  if(page==='contents'||(page==='centenary'&&stage.hasAttribute('data-envelope-view'))){
   tx=x+sw+8;ty=y+(sh-voice.offsetHeight)*.34;
   if(page==='contents'&&!compact&&h<580){tx=x;ty=y+sh+6;}
  }
  actor.style.setProperty('--line-x',Math.round(clamp(tx,6,w-voice.offsetWidth-6)-x)+'px');
  actor.style.setProperty('--line-y',Math.round(Math.max(top+1,ty)-y)+'px');
 }
 function cinders(){
  const kiln=$('.lift-door');if(!kiln)return;
  const r=kiln.getBoundingClientRect(),base=stage.getBoundingClientRect(),p=centre(r,base,.5,.7);
  for(let j=0;j<9;j++){
   const n=prop('kiln-spark'),dx=r.width*((j*5%9)-4)/10;
   play(n,[{transform:move(p.x+dx,p.y),opacity:0},{opacity:1,offset:.27},{transform:move(p.x+dx*1.55,p.y-r.height*(.48+.14*(j%4)),45),opacity:0}],680+j*46,j*38);
  }
 }
 function blossom(){
  const env=$('.gallery-envelope-key');if(!env)return;
  const r=env.getBoundingClientRect(),base=stage.getBoundingClientRect(),p=centre(r,base,.47,.12);
  const span=Math.min(base.width*.63,r.width*1.45);
  for(let j=0;j<15;j++){
   const n=prop('plum-flake'),d=((j*8)%15-7)/14,wave=(j%2?1:-1)*span*.065;
   const x=p.x+d*span,y=p.y-r.height*(.4+.41*(j%3));
   play(n,[{transform:move(x,y,30*j),opacity:0},{opacity:.92,offset:.19},
    {transform:move(x+wave,y+r.height*.64,130*j),offset:.49},{transform:move(x-wave,y+r.height*1.73,225+70*j),opacity:0}],1460+(j%4)*235,j*63,'linear');
  }
 }
 function takeLetter(){
  if(parked)return;dress('letter');
  play(doll,[{scale:'1'},{translate:'0 -7%',rotate:'-10deg',offset:.46},{translate:'0 2%',rotate:'4deg',offset:.79},{scale:'1'}],490);
 }
 function butterfly(){
  const r=$('.ink-rub').getBoundingClientRect(),base=stage.getBoundingClientRect(),p=centre(r,base),a=centre(mark(718,458),base);
  const n=prop('brocade-butterfly');n.innerHTML=wing+wing;
  const w=r.width,b=actor.offsetHeight;
  play(n,[{transform:move(p.x,p.y,24)+' scale(.15)',opacity:0},{transform:move(p.x-w*.27,p.y-w*.5,-26),opacity:1,offset:.24},
   {transform:move(p.x+w*.57,p.y-w*.8,29),offset:.5},{transform:move(a.x+w*.17,a.y-b*1.33,35),offset:.76},
   {transform:move(a.x+w*.035,a.y-b*.92,-12)+' scale(.63)',opacity:1}],1850);
  const a0=centre(mark(718,458),base);n.style.transform=move(a0.x+w*.035,a0.y-b*.92,-12)+' scale(.63)';
  later(()=>{n.remove();if(!parked)dress('wave');},2470);
  later(()=>dress(),3850);
 }
 function salute(){
  const seals=[...stage.querySelectorAll('.collector-seal')];
  seals.forEach((n,i)=>{
   const read=!!(window.PorcelainFolio.seals & (1<<i));
   play(n,[{opacity:0,translate:'0 -42px',scale:'1.36',rotate:'-14deg'},
    {opacity:1,translate:'0 0',scale:'.9',rotate:'2deg',offset:.7},{opacity:1,scale:'1'}],read?325:185,145*i+90);
  });
  later(()=>{
   if(parked)return;dress('bow');
   play(doll,[{transform:'none'},{transform:'perspective(210px) rotateX(-32deg) scaleY(.79)',offset:.36},
    {transform:'perspective(210px) rotateX(-32deg) scaleY(.79)',offset:.63},{transform:'none'}],1260);
  },1110);
  later(()=>{if(!parked)dress('wave');},2430);later(()=>dress(),4760);
 }
 function brush({index,ink}){
  if(reduced.matches||parked||page!=='studio'||stage.dataset.phase||actor.inert)return;
  clear();dress('brush');
  const base=stage.getBoundingClientRect(),b=actor.getBoundingClientRect();
  const hand=centre(b,base,.81,.48),well=centre(stage.querySelectorAll('.swatch')[index].getBoundingClientRect(),base);
  const bottle=$('.pot-turn').getBoundingClientRect(),target=centre(bottle,base,.56,.13);
  const n=prop('qing-paintbrush');n.style.setProperty('--pigment',ink);
  const size=b.height*1.17;n.style.width=size+'px';
  const point=(p,r)=>move(p.x,p.y,r);
  const tip={x:target.x,y:target.y-b.height*.32};
  play(n,[{transform:point(hand,-62),opacity:0},{transform:point(well,-56),opacity:1,offset:.19},
   {transform:point(well,-63),offset:.28},{transform:point(tip,-116),offset:.48},
   {transform:point(target,-116),offset:.61},{transform:point(centre(bottle,base,.28,.55),-134),offset:.76},
   {transform:point(centre(bottle,base,.69,.77),-147),opacity:1,offset:.88},{transform:point(hand,-95),opacity:0}],1420);
  const drop=prop('cobalt-drop');drop.style.background=ink;
  play(drop,[{transform:point(tip,0)+' scale(.2)',opacity:1},{transform:point(target,0)+' scale(1)',opacity:1,offset:.74},{transform:point(target,0)+' scale(1.8,.5)',opacity:0}],230,674);
  play(doll,[{rotate:'0deg'},{rotate:'14deg',offset:.22},{rotate:'-11deg',offset:.53},{rotate:'-9deg',offset:.77},{rotate:'0deg'}],1340);
  later(()=>{dress();fx.replaceChildren();},1440);
 }
 stage.addEventListener('qing-paint',e=>brush(e.detail));
 function state(id){
  switch(id){
   case 'process':return $('.process-tab')?.dataset.kiln==='hot'?'hot':'ready';
   case 'hall':return $('.door-touch')?.dataset.gate==='inside'?'inside':'ready';
   case 'centenary':{
    const status=$('.gallery-env')?.dataset.state;
    return status&&status!=='sealed'?status:$('.gallery-box')?.dataset.pose==='open'?'invite':'arrival';
   }
   case 'motifs':return $('.ink-rub')?.dataset.done==='true'?'flower':'rubbing';
   case 'glossary':return ['repair','half','bow'][Number($('.repair-field')?.dataset.joined)]||'repair';
   default:return 'ready';
  }
 }
 function sync(id,moved){
  parked=moved;
  if(id==='cover'||id==='intro'){if(page)leave();return false;}
  const next=state(id),arrive=page!==id;
  if(!arrive&&beat===next)return false;
  // Do not interrupt the falling blossom between opening the flap and drawing the letter.
  const sameLetter=!arrive&&['opening','open','extracting'].includes(beat)&&['open','extracting','reading'].includes(next);
  if(!sameLetter)clear();page=id;beat=next;actor.dataset.sceneAction=beat;
  actor.classList.remove('on-cover','speak-left');actor.classList.add('on-leaf');
  if(parked)return false;
  if(!reduced.matches){
   if(arrive){
    play(doll,[{translate:'-42% 0',opacity:0},{translate:'-20% -8%',opacity:1,offset:.4},{translate:'-11% 0',offset:.6},{translate:'-5% -4%',offset:.78},{translate:'0 0'}],610);
   }else if(beat==='hot'){
    dress('heat');cinders();
    play(doll,[{rotate:'0deg'},{rotate:'-17deg',translate:'0 -13%',offset:.33},{rotate:'-7deg',offset:.64},{rotate:'0deg'}],690);
    later(()=>dress(),2160);
   }else if(beat==='inside'){
    play(img,[{scale:'1 1'},{scale:'.12 .92',offset:.49},{scale:'-1 1',offset:.72},{scale:'1 1'}],820);
    later(()=>dress('wave'),620);later(()=>dress(),2750);
   }else if(beat==='opening')blossom();
   else if(beat==='open')takeLetter();
   else if(beat==='flower')butterfly();
   else if(beat==='bow')salute();
  }
  if(beat==='invite'||beat==='inside'&&reduced.matches)dress('wave');
  if(beat==='open'&&reduced.matches)dress('letter');
  if(beat==='hot'&&reduced.matches)dress('heat');
  if(beat==='bow'&&(arrive||reduced.matches))dress('bow');
  if(beat==='ready'&&id==='contents')dress('wave');
  return !arrive&&(['process','hall','motifs','glossary'].includes(page)||['invite','arrival'].includes(beat));
 }
 function line(){
  const choice=window.PorcelainCraft.choice;
  const tip=$('.spread-bed')?.dataset.tip||'';
  switch(page){
   case 'contents':return matchMedia('(max-height:580px)').matches?'点章名，跟我出发。':'';
   case 'process':return beat==='hot'?'好烫！我的灰青料烧成蓝色了。拉下铜环就能关窑。':'我来守窑，你往下拉红纸签，看窑门慢慢升起。';
   case 'hall':return tip.includes('另一件')?tip:beat==='inside'?'点一件藏品，看看它的花纹长在哪儿。':'向两边推开青花门，陪我看看展柜里的瓶子。';
   case 'centenary':return ({arrival:'来信了！向上掀开左边的旧址纸景。',invite:'你看，右边有一封红信。点开，我们一起读。',approach:'让我凑近些。',opening:'是百年特展的来信！',open:'我接住了！把信纸向右抽出，读读邀请函。',extracting:'把信纸展开吧。',reading:'我们一起去看特展吧。',returning:'收好信，我想把窗上的纹样画下来。'})[beat];
   case 'studio':return tip.includes('换上')?`我蘸了${choice.colour}，给${choice.shape}落笔。下一页一起拓花吧。`:tip||'我备好了笔。横拨陶轮选瓶，再点颜料碟。';
   case 'motifs':return beat==='flower'?`蝴蝶飞出来了！带上${choice.motif}，去展馆找找相似的花纹吧。`:
    `给${choice.colour}${choice.shape}拓花吧！横拉红绳选纹样，擦一擦卷心。`;
   case 'glossary':return beat==='bow'?`${choice.motif||'青花'}瓶拼好了！谢谢你陪我寻青。点「返回封面」合卷吧。`:
    beat==='half'?tip:`我扶住${choice.shape}，你把左边的瓶肩、右边的瓶足拖回来。`;
  }
 }
 return {sync,leave,place,line,park(){parked=true;clear();actor.classList.add('story-parked');}};
};
})();
