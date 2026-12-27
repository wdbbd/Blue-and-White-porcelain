/* A successful firing is scored by the server. Sharing is always a separate, explicit action. */
(()=>{
 'use strict';
 const {rubric,exhibitScore,galleries}=KilnDesign;
 const rules=`<details class="standards"><summary>评分标准 · 满分 100</summary><p>${rubric.map(([name,max],i)=>name+' '+max+' · '+['比例、线条与整体姿态','构图、辨识度、青白层次与留白','胎壁、釉面与火候'][i]).join('<br>')}</p><small>综合成品四面、纹样与模拟工艺记录。素面不按完整纹样计分。两个共享展馆均为 ${exhibitScore} 分及以上可申请。</small></details>`;
 const choices=Object.entries(galleries).map(([key,{title}])=>{
  const icon=`<svg aria-hidden="true"><use href="#venue-${key}"/></svg>`;
  return `<div class="venue ${key}">
   <button type="button" data-gallery="${key}" aria-haspopup="dialog" aria-label="申请入展：${title}" disabled>${icon}${title}<span aria-hidden="true">↗</span></button>
   <a id="${key==='hall'?'visitHall':'visitCentenary'}" target="_blank" rel="noopener" hidden>${icon}${title}<span>查看 ↗</span></a>
  </div>`;
 }).join('');
 window.KilnReview=({$,wheel,edit,notify})=>{
  let job=null,work,ticket='',endpoint,custom=false,score;
  const aside=$('verdict'),tools=$('instruments'),dialog=$('publishDialog');
  const say=text=>window.QingPuppet?.say?.(text,7600);
  function cancel(){job?.abort();job=null;ticket='';work=null;if(dialog.open)dialog.close()}
  function availability(message,allowed=[]){
   $('eligibility').textContent=message;
   for(const b of $('publish').querySelectorAll('button'))b.disabled=!allowed.includes(b.dataset.gallery);
  }
  function chooseGallery(event){
   const button=event.target.closest('button[data-gallery]');
   if(!ticket||!button||button.disabled||button.hidden)return;
   const key=button.dataset.gallery;
   dialog.dataset.gallery=key;$('publicTitle').textContent=galleries[key].title;
   $('exhibitSummary').textContent=`《${work.name}》 · ${score} 分`;
   $('themeTip').hidden=key!=='centenary';$('shareError').textContent='';dialog.showModal();
  }
  function fail(m){
   const defects=m.result.issues;
   tools.innerHTML='<div id="problems" hidden><div id="faultList" role="group" aria-label="本窑问题"></div><section aria-live="polite"><h3>器物有什么变化？</h3><p id="symptom"></p><h3>为什么会这样？</h3><p id="reason"></p></section></div><button class="primary" id="retryStep">回到问题工序</button>';
   const text=`这一窑发现 ${defects.length} 处问题。想看看器物哪里变了吗？`;say(text);
   aside.innerHTML=`<p>${text}</p><div class="pair"><button id="notNow">先看看器物</button><button id="explain" class="primary">查看原因</button></div>`;
   $('notNow').onclick=()=>{aside.querySelector('p').textContent='原稿还在，拖动器物可以转到另一面。';$('notNow').hidden=true};
   let selected=0;
   function selectFault(i){
    selected=i;const d=defects[i];
    for(const [j,b] of [...$('faultList').children].entries())b.setAttribute('aria-pressed',j===i);
    $('reason').textContent=d.detail;$('symptom').textContent=d.effect;
    $('retryStep').textContent='返回'+KilnDesign.titles[d.step]+'修正';
    if(d.type==='bare')wheel.rotate((.5-d.u)*Math.PI*2);
    else if(d.type==='crack')wheel.rotate(.04*Math.PI);
    aside.innerHTML='<h4></h4><p></p><small>本次试烧为数字模拟，修正会沿用原稿。</small>';
    aside.querySelector('h4').textContent=d.label+' · 下一窑';aside.querySelector('p').textContent=d.remedy;
    say(d.effect);
   }
   $('retryStep').onclick=()=>edit(defects[selected].step);
   $('explain').onclick=()=>{
    for(const [i,d] of defects.entries()){
     const b=document.createElement('button');b.textContent=d.label;b.onclick=()=>selectFault(i);$('faultList').append(b);
    }
    $('problems').hidden=false;selectFault(0);tools.scrollIntoView({block:'nearest'});
   };
  }
  function show(m){
   cancel();work=m;custom=false;
   if(m.result?.passed===false)return fail(m);
   const info=KilnDesign.formTitle(m),pattern=KilnDesign.artTitle(m);
   tools.innerHTML=`<label for="artName">作品题名</label><input id="artName" maxlength="24" autocomplete="off"><div class="art-info" id="facts"></div>
   <div id="publish" role="group" aria-labelledby="publishTitle" ${m.result?'':'hidden'}>
    <h3 id="publishTitle">申请入展 <span id="eligibility" role="status">满 ${exhibitScore} 分可申请</span></h3>
    <div id="venues">${choices}</div>
   </div>
   <button class="primary" data-action="save">收入作品集</button>
   <div class="downloads"><button data-action="download">作品图 PNG</button><button data-action="svg">剖面图 SVG</button><button data-action="glb">带纹样 GLB</button><button data-action="obj">白模 OBJ</button></div><small>在 Blender 导入 GLB 可保留釉色和纹样。</small>`;
   $('facts').textContent=`${info}　${KilnDesign.hasParts(m)?'主体高':'高'} ${m.height} cm · 最大径 ${KilnDesign.round(Math.max(...m.radii)*2)} cm\n${pattern} · ${KilnDesign.glazeTitle(m)} · 釉厚 ${m.dose} mm\n壁厚 ${Math.min(...m.walls)}–${Math.max(...m.walls)} mm · ${m.firedAt??m.target} ℃`;
   $('artName').value=m.name;$('artName').placeholder='等待小青题名，或自己填写';
   aside.innerHTML=`<h4>${m.sample?'AI 试样 · 模拟烧成':m.result?'开窑成功':'收藏作品'}</h4><div id="score" aria-live="polite"></div>${rules}<button id="grade" class="primary">请小青题名打分</button>`;
   $('grade').onclick=()=>grade(m);$('publish').onclick=chooseGallery;
   $('artName').oninput=()=>{
    m.name=$('artName').value.trim();if(!m.result)return;
    job?.abort();job=null;custom=!!m.name;ticket='';$('grade').hidden=false;$('grade').disabled=false;
    if($('venues').querySelector('a[href]'))$('venues').innerHTML=choices;
    availability('题名已改，请重新评分');
    $('grade').textContent=custom?'保留题名，重新评分':'请小青题名打分';$('score').textContent='';
   };
   if(!m.result){$('score').textContent='旧藏缺少完整的窑火记录，重新试烧后可评审。';$('grade').hidden=true;return;}
   if(m.archived){custom=!!m.name;$('grade').textContent='重新评审';$('score').textContent=m.meaning||'';return;}
   say('烧成啦！我来为它题名，再看看这一窑的表现。');grade(m);
  }
  async function grade(m){
   const controller=job=new AbortController(),{signal}=controller,output=$('score');ticket='';$('grade').disabled=true;availability('等待评分');output.textContent='小青正在审阅这件作品…';
   const timeout=setTimeout(()=>controller.abort('timeout'),62000);
   try{
    const service=await KilnDesign.probe(false,true);if(signal.aborted)return;
    if(service.status!=='ready')throw Error(service.status==='unconfigured'?'待配置在线模型，暂时无法打分。':'AI 服务未连接，作品仍可题名、保存和下载。');
    endpoint=service.url.replace(/\/chat\/?$/,'');
    output.textContent=service.vision?'小青正在看四面成品图与工艺记录…':'小青正在读四面轮廓、纹样分布与工艺记录…';
    const evidence=wheel.reviewEvidence(service.vision);
    const response=await fetch(endpoint+'/review',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({work:m,keepTitle:custom,evidence}),signal});
    if(!response.ok)throw Error('在线评审暂时不可用，未产生分数。');
    const r=await response.json();if(signal.aborted)return;
    if(!Array.isArray(r.scores)||r.scores.length!==rubric.length||!Array.isArray(r.reasons)||r.reasons.length!==rubric.length||r.total!==r.scores.reduce((a,b)=>a+b,0))throw Error('评审数据不完整，请重试。');
    m.name=r.name;$('artName').value=r.name;m.meaning=r.comment;output.textContent='';
    const total=document.createElement('b'),comment=document.createElement('p');total.textContent=r.total+' / 100';comment.textContent=r.comment;
    const method=document.createElement('small');method.textContent=r.vision?'成品四视图 · 工艺记录':'四面轮廓与纹样分布 · 工艺记录';
    output.append(total,method);
    for(const [i,[label,max]] of rubric.entries()){
     const line=document.createElement('div'),heading=document.createElement('strong'),points=document.createElement('span'),why=document.createElement('small');
     heading.textContent=label;points.textContent=`${r.scores[i]} / ${max}`;why.textContent=r.reasons[i];
     heading.append(points);line.append(heading,why);output.append(line);
    }
    output.append(comment);
    score=r.total;ticket=score>=exhibitScore?r.ticket:'';$('grade').hidden=true;
    if(ticket){
     // Older gateways only know the hall. Never send them a centenary submission.
     availability(`${score} 分 · 已达标`,r.galleries??['hall']);
     say('达到入展分数啦！可以选大厅，或把纪念作品送到建军百年展馆。');
    }else if(score<exhibitScore){
     const gap=exhibitScore-score;availability(`还差 ${gap} 分`);
     const hint=document.createElement('p');hint.textContent=`离入展还差 ${gap} 分，作品仍可收藏或下载。`;output.append(hint);say(hint.textContent);
    }else{availability('未取得入展凭据');$('grade').hidden=false;}
   }catch(err){if(!signal.aborted||signal.reason==='timeout'){
    availability('需在线评分');output.textContent=signal.aborted?'评审超时，请重试。':err instanceof TypeError?'无法连接在线评审。':err.message;
   }}
   finally{clearTimeout(timeout);if(job?.signal===signal){job=null;$('grade').disabled=false;}}
  }
  $('cancelShare').onclick=()=>dialog.close();
  dialog.oncancel=e=>{if($('share').disabled)e.preventDefault()};
  $('publishForm').onsubmit=async e=>{
   e.preventDefault();if(!dialog.open||!ticket||!work||$('share').disabled)return;
   const gallery=dialog.dataset.gallery,token=ticket,venue=galleries[gallery];
   const button=$('venues').querySelector(`[data-gallery="${gallery}"]`);
   if(!button||button.disabled||button.hidden)return;
   $('share').disabled=$('cancelShare').disabled=$('author').disabled=true;$('share').textContent='正在上传…';$('shareError').textContent='';
   try{
    const r=await fetch(endpoint+'/works',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ticket:token,gallery,consent:true,author:$('author').value}),signal:AbortSignal.timeout(15000)});
    if(ticket!==token)return;
    if(r.status===403){
     ticket='';availability('请重新评分');$('grade').hidden=false;$('grade').textContent='重新评分';custom=true;
     dialog.close();notify('入展凭据已失效，请重新评分。');return;
    }
    if(!r.ok)throw Error();
    const result=await r.json();if(ticket!==token)return;
    if(!result.id||(result.gallery??'hall')!==gallery)throw Error();
    const link=button.nextElementSibling;
    link.href=`../exhibitions/${venue.page}#community/${encodeURIComponent(result.id)}`;
    button.hidden=button.disabled=true;link.hidden=false;
    if(!$('venues').querySelector('button:not([hidden])')){ticket='';availability('两馆均已展出');}
    else $('eligibility').textContent='已展出 1 馆';
    dialog.close();link.focus({preventScroll:true});say(`已在${venue.title}展出，点「查看」就能找到它。`);
   }catch{if(ticket===token)$('shareError').textContent='未能确认入展结果，请重试。'}
   finally{$('share').disabled=$('cancelShare').disabled=$('author').disabled=false;$('share').textContent='确认公开'}
  };
  return {show,cancel};
 };
})();
