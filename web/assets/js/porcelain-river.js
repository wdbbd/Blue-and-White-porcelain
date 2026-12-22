/* A pilot on the deck and a paper swallow on the rigging. Project two real
   contacts only while the rig moves, never integrate a second camera loop. */
(() => {
 'use strict';
 const birdPrint=`<svg viewBox="0 0 78 58" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.35" stroke="#173746">
  <g class="far-quill"><path d="M26 38Q13 28 15 6L32 24 39 39Z" fill="#29526a"/><path d="M16 10L25 31 34 36" stroke="#9fc4c8"/></g>
  <path d="M18 42v5l-4 1m14-6v5l4 1" stroke="#9b5b2e" stroke-width="2"/>
  <path d="M39 34Q54 36 74 26L57 37 74 46 40 42Z" fill="#1c415e"/><path d="M52 38l12-5M56 40l8 3" stroke="#a5c3be"/>
  <path d="M10 29L2 32 13 33" fill="#e6a63d"/>
  <path d="M8 31Q10 19 22 21Q27 21 33 27L53 38Q35 49 19 45Q9 42 8 31Z" fill="#173e5c"/>
  <path d="M9 31Q16 41 24 36L41 41Q30 47 19 44Q12 41 9 31Z" fill="#fff4d2"/>
  <path d="M9 31Q16 33 22 32Q17 41 11 38Z" fill="#c95630" stroke="#ac4830"/>
  <path d="M12 26Q16 22 21 23" stroke="#8bb3bd"/><circle cx="15" cy="29" r="2.5" fill="#fff8cf"/><circle cx="14.3" cy="29" r="1.3" fill="#142631" stroke="none"/>
  <g class="near-quill"><path d="M23 35Q25 18 60 6L51 15 54 14 46 23 49 22Q33 41 23 35Z" fill="#215681"/><path d="M25 34L52 12 35 32Z" fill="#468099" stroke="none"/><path d="M24 34L47 18M32 33L41 27" stroke="#f8e6af"/></g>
 </svg>`;
 const pos=(x,y,r=0)=>`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,0) rotate(${r}deg)`;
 window.RiverPilot=(stage,actor,queue,nightSrc)=>{
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const bird=document.createElement('span'); bird.className='paper-swallow';bird.setAttribute('aria-hidden','true');bird.hidden=true;
  bird.innerHTML=`<span class="bird-body">${birdPrint}</span>`;stage.append(bird);
  const img=actor.querySelector('img'),daySrc=img.src,preload=new Image();preload.src=nightSrc;
  const observer=new MutationObserver(queue);
  let deck,mast,spire,key,flight,perch='',night=null,quiet=0,moored=null,hop=0;
  function detach(){actor.classList.remove('riding','speak-now','boarding','landed');clearTimeout(quiet);}
  function stop(){
   if(!deck&&!actor.classList.contains('riding'))return;
   detach();clearTimeout(hop);observer.disconnect();flight?.cancel();flight=null;bird.hidden=true;
   bird.classList.remove('airborne','reverse');stage.removeAttribute('data-river');
   img.src=daySrc;img.classList.remove('has-lamp');deck=mast=spire=key=null;night=moored=null;perch='';
  }
  function cue(){
   clearTimeout(quiet);actor.classList.add('speak-now');
   quiet=setTimeout(()=>actor.classList.remove('speak-now'),4250);
  }
  function land(){
   bird.classList.remove('airborne');flight=null;
   clearTimeout(hop);
   if(motion.matches)return;
   // One short, quiet beat after the landing, rather than a looping mascot.
   hop=setTimeout(()=>{
    if(!document.hidden&&!stage.hasAttribute('data-phase')&&!document.querySelector('dialog[open],#xq-assistant.open')&&!motion.matches){
     const puppet=bird.querySelector('.bird-body');
     puppet.animate([{translate:'0 0',rotate:'0deg'},{translate:'0 2px',rotate:'-9deg',offset:.22},
      {translate:'-2px -10px',rotate:'6deg',offset:.48},{translate:'0 0',rotate:'0deg',offset:.72},
      {translate:'0 0',rotate:'-8deg',offset:.83},{translate:'0 0',rotate:'0deg'}],{duration:820,easing:'ease-in-out'});
    }
   },4400);
  }
  function fly(place,x,y,wide){
   const direction=place==='mast'&&perch==='spire'?1:-1;
   const fresh=perch==='';
   // If the reader changes their mind, take off from the visible point of the arc.
   const start=bird.getBoundingClientRect(),origin=stage.getBoundingClientRect();
   const X=fresh?x+wide*.83:start.left-origin.x,Y=fresh?y-wide*.38:start.top-origin.y;
   const frame=(t,lift,bank)=>({transform:pos(X+(x-X)*t,Y+(y-Y)*t-wide*lift,bank),offset:t});
   clearTimeout(hop);flight?.cancel();bird.hidden=false;bird.style.transform=pos(x,y);
   bird.classList.toggle('reverse',direction>0);perch=place;
   if(motion.matches){land();return;}
   bird.classList.add('airborne');
   const keys=fresh?[frame(0,0,-15),frame(.21,-.09,-19),frame(.42,-.105,0),frame(.61,.01,14),frame(.77,.07,5),frame(.92,.031,-14),frame(1,0,0)]:
    [frame(0,0,0),frame(.15,.127,24*direction*-1),frame(.34,.21,-10*direction),frame(.56,.258,2*direction),frame(.8,.13,18*direction),frame(.95,.019,7*direction),frame(1,0,0)];
   flight=bird.animate(keys,{duration:fresh?1670:1230,easing:'cubic-bezier(.29,.24,.35,1)'});
   flight.onfinish=land;
  }
  function place(parked,compact){
   const isNew=!deck;
   if(isNew){
    const hull=stage.querySelector('.fin-junk');
    if(!hull||hull.closest('[inert]'))return !parked;
    deck=hull.querySelector('.pilot-feet');mast=hull.querySelector('.mast-rest');spire=stage.querySelector('.spire-rest');key=hull.querySelector('.boat-key');
    observer.observe(hull,{attributes:true,attributeFilter:['style']});
    stage.dataset.river='';
   }
   const lit=stage.classList.contains('river-night'),leg=key.dataset.leg||'start';
   const home=leg==='start'&&!lit?'mast':'spire';
   const origin=stage.getBoundingClientRect(),anchor=(home==='mast'?mast:spire).getBoundingClientRect();
   const x=anchor.x-origin.x,y=anchor.y-origin.y;
   if(home!==perch)fly(home,x,y,Math.min(origin.width*.258,origin.height*.387));
   else bird.style.transform=pos(x,y);
   const change=night!==lit;
   if(change){night=lit;img.src=lit?nightSrc:daySrc;img.classList.toggle('has-lamp',lit);}
   if(parked){detach();return false;}
   actor.classList.remove('on-cover');
   actor.classList.add('riding','speak-left');
   const p=deck.getBoundingClientRect();
   if(compact){
    const top=spire.getBoundingClientRect().top,copy=stage.querySelector('.stage-caption').getBoundingClientRect().bottom;
    actor.style.setProperty('--river-hint-top',Math.round(Math.max(copy+5,top-85)-p.y+actor.offsetHeight*.96)+'px');
    actor.style.setProperty('--river-hint-x',Math.round(origin.width*.5-(p.x-origin.x))+'px');
   }
   actor.style.transform=pos(Math.round(p.x-origin.x),Math.round(p.y-origin.y))+' translate(-50%,-96%)';
   if(isNew){actor.classList.add('boarding');cue();}
   if(leg==='crossing'){
    actor.classList.remove('landed','speak-now','boarding');
   } else if(leg!==moored||change){
    actor.classList.toggle('landed',!isNew);cue();
   }
   moored=leg;
   return true;
  }
  return {place,stop,detach};
 };
})();
