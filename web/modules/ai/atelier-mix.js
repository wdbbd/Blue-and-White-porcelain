/* A swatch contains a glaze recipe only. Applying it cannot copy a vessel, a drawing or a single drop of coverage. */
'use strict';
window.KilnMix=function({$,wheel,read,begin,change,workspace,send}){
 const D=KilnDesign,field=$('glazeField'),canvas=field.querySelector('canvas'),cursor=field.querySelector('i');
 const strength=$('glazeStrength'),sampleBox=$('mixSamples'),samples=[];
 let hand=null,sliding=false,lastStrength=null,trial=false;
 function recipe(){
  const {glaze,glazeMix,dose,gloss}=read();
  return {glaze,glazeMix:glazeMix?{...glazeMix}:undefined,dose,gloss};
 }
 function preview(on){
  trial=on&&read().coated<1;
  wheel.trial(trial);$('mixStatus').hidden=!trial;
  $('tryGlaze').setAttribute('aria-pressed',String(trial));
  $('tryGlaze').textContent=trial?'调好了，去淋釉':'全器试色';
 }
 function returnToWheel(){preview(false);workspace(false);}
 $('tryGlaze').onclick=()=>{if(trial)returnToWheel();else preview(true);};
 $('mixStatus').onclick=returnToWheel;
 // A vertical slice at fixed hue is linear either side of 50% lightness.
 function palette(s){
  if(lastStrength===s)return;
  lastStrength=s;
  const c=canvas.getContext('2d'),height=canvas.height;
  for(let x=0;x<canvas.width;x++){
   const g=c.createLinearGradient(0,0,0,height);
   for(const l of [96,50,32])g.addColorStop((96-l)/64,`hsl(${250-x},${s}%,${l}%)`);
   c.fillStyle=g;c.fillRect(x,0,1,height);
  }
 }
 function blend(mix){
  read().glazeMix=mix;preview(true);change();
 }
 function pick(e){
  const r=field.getBoundingClientRect(),x=D.clamp((e.clientX-r.left)/r.width,0,1),y=D.clamp((e.clientY-r.top)/r.height,0,1);
  blend({h:250-Math.round(290*x),l:96-Math.round(64*y),s:+strength.value});
 }
 field.onpointerdown=e=>{
  if(e.button||!e.isPrimary||hand!==null)return;
  hand=e.pointerId;field.setPointerCapture(hand);begin();pick(e);
 };
 field.onpointermove=e=>{if(e.pointerId===hand)pick(e);};
 field.onlostpointercapture=field.onpointercancel=field.onpointerup=e=>{if(e.pointerId===hand)hand=null;};
 field.onkeydown=e=>{
  const arrow={ArrowLeft:[1,0],ArrowRight:[-1,0],ArrowDown:[0,-1],ArrowUp:[0,1]}[e.key];
  if(!arrow)return;e.preventDefault();if(!e.repeat)begin();
  const {h,l,s}=D.glazeSettings(read()),n=e.shiftKey?5:1;
  blend({h:D.clamp(h+arrow[0]*n,-40,250),l:D.clamp(l+arrow[1]*n,32,96),s});
 };
 strength.oninput=()=>{
  if(!sliding){begin();sliding=true;}
  blend({...D.glazeSettings(read()),s:+strength.value});
 };
 strength.onchange=strength.onblur=()=>{sliding=false;};
 const slots=['A','B'].map((letter,i)=>{
  const cell=document.createElement('div');
  cell.innerHTML=`<button type="button" data-load="${letter}" hidden><i></i><span>${letter}</span></button><button type="button" data-save="${letter}">＋ 留样 ${letter}</button>`;
  sampleBox.append(cell);
  const [load,save]=cell.children;
  save.onclick=()=>{
   const m=samples[i]=recipe(),color=D.glazeColor(m);
   load.hidden=false;load.style.setProperty('--glaze',color);
   load.title=`试用釉样 ${letter} · ${D.glazeTitle(m)} · ${m.dose} mm · 光泽 ${m.gloss}%`;
   load.setAttribute('aria-label',load.title);
   save.textContent='重存';save.setAttribute('aria-label','覆盖釉样 '+letter);
   sync();send(`已留样 ${letter}，点色片试用`);
  };
  load.onclick=()=>{
   begin();Object.assign(read(),samples[i]);preview(true);change();
   send(`釉样 ${letter} · ${read().dose} mm · 光泽 ${read().gloss}%`);
  };
  return load;
 });
 function sync(flowing=false){
  const m=read(),{h,s,l}=D.glazeSettings(m),color=D.glazeColor(m);
  palette(s);strength.value=s;$('mixValue').textContent=s+'%';
  cursor.style.left=(250-h)/2.9+'%';cursor.style.top=(96-l)/.64+'%';
  field.setAttribute('aria-label',`左右调冷暖，上下调深浅。色相 ${h}°，明度 ${l}%，支持方向键`);
  $('baseName').textContent=m.glaze+(m.glazeMix?' · 自调':' · 原色');
  $('mixChip').style.setProperty('--glaze',color);$('glazeHex').textContent=color.toUpperCase();
  $('tryGlaze').hidden=m.coated===1;$('tryGlaze').disabled=flowing;
  $('mixTip').textContent=m.coated===1?'已覆满，转动器物检查釉色和光泽。':'试色不计入覆盖率，调好后再淋釉。';
  slots.forEach((load,i)=>{
   const a=samples[i];if(!a)return;
   load.setAttribute('aria-pressed',String(a.glaze===m.glaze&&D.glazeColor(a)===color&&a.dose===m.dose&&a.gloss===m.gloss));
  });
 }
 return {sync,preview,trying:()=>trial};
};
