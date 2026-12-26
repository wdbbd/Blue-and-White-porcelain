/* One mix for the whole museum. The paper book supplies cues; all other
   rooms only request a first-visit introduction. Neither audio channel is
   required for navigation, animation or text chat. */
(()=>{
 'use strict';
 if(window.QingAudio)return;
 const {clips,intros,audio}=window.QingLines||{};
 // A caption is not proof that its recording shipped. Don't create players,
 // unlock handlers or a menu when this edition contains no audio files.
 if(!audio||(!audio.music&&!audio.recorded.length)||!window.Audio)return;
 const recorded=new Set(audio.recorded);
 const book=!!document.getElementById('book-guide');
 const room=document.body.dataset.page;
 const intro=intros[room==='library'&&new URLSearchParams(location.search).get('view')==='patterns'?'patterns':room];
 const files=new Map(Object.entries(clips).filter(([text,id])=>
  recorded.has(id)&&(book?!id.startsWith('intro-'):text===intro)));
 let hasMusic=!!audio.music;
 if(!hasMusic&&!files.size)return;
 const base=new URL('../audio/',document.currentScript.src);
 const header=document.querySelector('.site-header .header-inner');
 const get=k=>{try{return localStorage.getItem('qing:'+k);}catch{return null;}};
 const save=(k,v)=>{try{localStorage.setItem('qing:'+k,v);}catch{}};
 let voiceOn=files.size>0&&get('voice')!=='off',musicOn=hasMusic&&get('music')!=='off';
 const box=document.createElement('div');box.id='qing-sound';
 box.innerHTML=`<button class="qs-key" type="button" aria-label="声音设置" aria-expanded="false" aria-controls="qs-menu" title="小青配音与背景音乐">
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
   <path d="M9 17V6l10-2v11M9 9l10-2"/><ellipse cx="6.2" cy="17.7" rx="2.8" ry="2.1"/><ellipse cx="16.2" cy="15.7" rx="2.8" ry="2.1"/><path class="qs-off" d="m4 3 17 18"/>
  </svg></button>
  <div id="qs-menu" role="group" aria-label="声音设置" hidden>
   <button type="button" role="switch" class="qs-voice">小青配音<i></i></button>
   <button type="button" role="switch" class="qs-music">背景音乐<i></i></button>
   <button type="button" class="qs-replay"><svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 3v5h5M3 8a7 7 0 1 1 .5 6"/></svg>重听小青</button>
   <small role="status"></small>
  </div>`;
 (header||document.body).append(box);
 const ui=s=>box.querySelector(s),key=ui('.qs-key'),menu=ui('#qs-menu'),voiceKey=ui('.qs-voice'),musicKey=ui('.qs-music'),replay=ui('.qs-replay'),status=ui('small');
 function render(){
  if(!hasMusic&&!files.size){box.remove();return;}
  key.title=hasMusic&&files.size?'小青配音与背景音乐':hasMusic?'背景音乐':'小青配音';
  voiceKey.hidden=!files.size;musicKey.hidden=!hasMusic;
  replay.hidden=!latest||!latest.every(cue=>files.has(cue.text));
  voiceKey.setAttribute('aria-checked',String(voiceOn));musicKey.setAttribute('aria-checked',String(musicOn));
  box.classList.toggle('qs-muted',!musicOn&&!voiceOn);replay.disabled=!voiceOn||!latest;
 }
 function expand(open){menu.hidden=!open;key.setAttribute('aria-expanded',String(open));}
 key.onclick=()=>expand(menu.hidden);
 document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!box.contains(e.target))expand(false);},{passive:true});
 box.addEventListener('focusout',e=>{if(e.relatedTarget&&!box.contains(e.relatedTarget))expand(false);});
 box.addEventListener('keydown',e=>{if(e.key==='Escape'){expand(false);key.focus({preventScroll:true});e.stopPropagation();}});

 // Keep the music in the background, especially while the guide is talking.
 const music=new Audio(),voice=new Audio();
 music.loop=true;music.preload='none';music.volume=0;voice.volume=.91;
 let ducked=false,ramp=0,starting=false;
 function mix(speaking){
  ducked=speaking;clearInterval(ramp);
  if(music.paused)return;
  const target=speaking ? .04 : .18,from=music.volume,start=performance.now(),duration=speaking?200:720;
  ramp=setInterval(()=>{
   const k=Math.min(1,(performance.now()-start)/duration);
   music.volume=from+(target-from)*k;
   if(k===1)clearInterval(ramp);
  },45);
 }
 function pauseMusic(){
  clearInterval(ramp);music.pause();music.volume=0;
  try{if(music.currentTime)sessionStorage.setItem('qing:music-time',music.currentTime);}catch{}
 }
 function startMusic(){
  if(!musicOn||document.hidden||!music.paused||starting)return;
  if(!music.src){
   music.src=new URL(audio.music,base).href;
   try{music.currentTime=Number(sessionStorage.getItem('qing:music-time'))||0;}catch{}
  }
  starting=true;
  music.play().catch(e=>{if(e.name==='NotSupportedError')status.textContent='暂时无法播放音乐';}).finally(()=>{starting=false;});
 }
 music.onerror=()=>{hasMusic=musicOn=false;pauseMusic();render();};
 music.onplaying=()=>{if(!musicOn||document.hidden)pauseMusic();else mix(ducked);};

 // Only keep a queue for the short consecutive beats of one unfolding letter.
 // Every other action (especially a page turn) replaces the previous direction.
 let current=null,latest=null;
 const queue=[];
 function stop(){
  queue.length=0;current=null;
  voice.onplaying=voice.onended=voice.onerror=null;voice.pause();
  if(ducked)mix(false);
 }
 function began(item){
  if(item!==current||item.started)return;
  item.started=true;status.textContent='';mix(true);
  if(item.room){save('heard:'+item.room,'yes');item.onStart?.(item.text);}
 }
 function finish(item){
  if(item!==current)return;
  current=null;
  if(queue.length)play(queue.shift());else mix(false);
 }
 function startVoice(item){
  if(item!==current||!voiceOn||document.hidden)return;
  item.pending=false;
  const file=files.get(item.text);
  if(!file){finish(item);return;}
  const failed=()=>{
   if(item!==current)return;
   files.delete(item.text);
   if(!files.size)voiceOn=false;
   status.textContent='这句配音暂时无法播放，请看文字。';
   render();finish(item);
  };
  voice.onplaying=()=>began(item);voice.onended=()=>finish(item);voice.onerror=failed;
  if(!item.loaded){voice.src=new URL('qing/'+file+'.mp3',base).href;item.loaded=true;}
  voice.play().catch(error=>{
   if(item!==current||error.name==='AbortError')return;
   if(error.name==='NotAllowedError'){item.pending=true;return;}
   failed();
  });
 }
 // A local how-to reply can be assembled from recorded instructions. An
 // unmatched live answer stays text only; don't read a partial answer.
 function recording(text){
  if(files.has(text))return [{text}];
  const title=text.slice(0,text.indexOf('。')+1);
  if(!files.get(title)?.startsWith('read-'))return null;
  const parts=[{text:title}],keys=[...files.keys()];
  let rest=text.slice(title.length).trim();
  while(rest){
   const line=keys.find(s=>rest.startsWith(s));
   if(!line)return null;
   parts.push({text:line});rest=rest.slice(line.length).trim();
  }
  return parts;
 }
 function play(cue){
  current={...cue,pending:true};startVoice(current);
 }
 function playLatest(follow=false){
  if(follow&&current&&!current.pending){if(latest)queue.push(...latest);return;}
  stop();
  if(!voiceOn||!latest)return;
  queue.push(...latest.slice(1));play(latest[0]);
 }
 function remember(text){latest=text?recording(text):null;render();}
 function say(text,{follow=false}={}){
  if(!text)return;
  remember(text);playLatest(follow);
 }
 function introduce(room,show){
  const text=intros[room];if(!files.has(text))return;
  latest=[{text,room,onStart:show}];render();
  // Don't count a visit as heard until playback actually starts.
  if(!get('heard:'+room))playLatest();
 }
 function unlock(){
  if(document.hidden)return;
  startMusic();
  if(current?.pending){
   if(current.room&&get('heard:'+current.room))stop();
   else startVoice(current);
  }
 }
 for(const e of ['pointerdown','touchend','keydown','click'])window.addEventListener(e,unlock,{capture:true,passive:true});
 function suspend(){
  pauseMusic();
  if(current?.started)stop();
  else if(current){const next={text:current.text,room:current.room,onStart:current.onStart};stop();current={...next,pending:true};}
 }
 document.addEventListener('visibilitychange',()=>document.hidden?suspend():unlock());
 window.addEventListener('pagehide',suspend);
 // Going back through browser history can restore a page before its own
 // settings. Adopt the choice made in the room the visitor is returning from.
 function syncPreferences(){
  voiceOn=files.size>0&&get('voice')!=='off';musicOn=hasMusic&&get('music')!=='off';
  if(!voiceOn)stop();
  if(!musicOn)pauseMusic();
  render();
 }
 window.addEventListener('pageshow',event=>{if(event.persisted){syncPreferences();unlock();}});
 window.addEventListener('storage',event=>{
  if(['qing:music','qing:voice'].includes(event.key)){syncPreferences();unlock();}
 });
 voiceKey.onclick=()=>{
  voiceOn=!voiceOn;save('voice',voiceOn?'on':'off');render();stop();
  const room=latest?.[0].room;
  if(voiceOn&&(!room||!get('heard:'+room)))playLatest();
 };
 musicKey.onclick=()=>{
  musicOn=!musicOn;save('music',musicOn?'on':'off');render();
  if(musicOn)startMusic();else pauseMusic();
 };
 replay.onclick=()=>playLatest();
 window.QingAudio={say,stop,introduce,remember};
 render();startMusic();
})();
