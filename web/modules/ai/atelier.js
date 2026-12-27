/* The artist owns the current work. A proposal is always a separate, reversible preview. */
(()=>{
 'use strict';
 const $=id=>document.getElementById(id),D=KilnDesign,I=KilnInk,G=KilnGlaze,{clamp,round,forms,glazes,motifs,titles}=D;
 const zone=$('clayStage'),wheel=KilnWheel(zone),tools=$('instruments'),app=$('atelier');
 const clone=m=>structuredClone(m),icon=name=>`<svg aria-hidden="true"><use href="#${name}"/></svg>`;
 const labels=['拉坯','绘青','施釉','烧制','落款'],chapters=['SHAPING','UNDERGLAZE','GLAZING','FIRING','SIGNATURE'];
 const prompts=['','画两尾追逐的小鱼，在水草间穿梭……','想要雨后青石般的颜色，光泽柔和一点……','希望烧出偏淡、清透的蓝……'];
 const suggestions=[[],['双鱼戏水','月下兰草','竹影疏枝'],['柔和少反光','衬出笔触','温润如玉'],['淡雅浅蓝','浓青发色']];
 const names=['','生成纹样图片','请小青给建议','推荐试烧方案'];
 const help={shape:'按住坯身，向外推宽、向内收细，向上提拉增高。',outline:'沿网格画一侧轮廓，另一侧会同步成形。切回推拉查看立体效果。',smooth:'在器身上下轻擦，逐圈抹去轮纹。反复擦过可修顺凹凸。',wall:'在剖面上拖动内壁，向内压厚、向外推薄。外轮廓保持不变。',draw:'在器身勾线。滚轮或双指缩放，拖空白处转动。',select:'拖动纹样换位置，用滑杆调整大小和角度。也可以复制、粘贴或移除。',erase:'在纹样、手绘和填色处擦过，露出底坯。',fill:'选一种青色，点封闭轮廓内部填色。',glaze:'按住器物局部淋釉，拖动空白处转向。也可开轮自动淋釉。',fire:'按住鼓风，松开降温。注意峰值与封窑温度，过火也会损坏胎体。',turn:'拖动旋转器物、调整俯仰，滚轮或双指放大细节。'};
 let model=D.initial(),step=0,mode='shape',size=8,tone=2,spin=false,changed=false,active=null;
 let undo=[],redo=[],base,brief=null,request=null,notice,previewing=false,intent=[],selected=-1,clipboard=null,station=7,orbit=false;
 let heat=20,peak=20,firing=false,blowing=false,locked=false,lastTick=0,fireFrame=0,hotSince=0;
 let pour=null,flowFrame=0;
 const review=KilnReview({$,wheel,edit:n=>go(n),notify:send});
 window.KilnContext=()=>({title:titles[step],meta:`${D.formTitle(model)}，器高 ${model.height} cm，最大直径 ${round(Math.max(...model.radii)*2)} cm；${D.artTitle(model)} ${D.glazeTitle(model)}。${model.result?.issues.map(i=>i.label).join('、')||''}`});
 // Read the actual tool/state when the map opens or an idle timer fires, not on every animation frame.
 window.KilnGuide=()=>{
  const compact=innerWidth<=860,other=compact&&app.classList.contains('co-create');
  if(brief)return ['对比原作和试样，喜欢就点「借用器形」。','把新图拖到器身上，或点「贴上纹样」。','对比原作和试样，点「采用建议」后亲手淋釉，或让陶轮自动淋釉。','点「手动微调」自己控火，或直接用试样模拟烧成。'][step];
  if(orbit&&step<3)return '现在只会转动器物。再点一次「360° 环视」，就能继续动手了。';
  if(step===0){
   if(mode!=='shape')return help[mode];
   if(model.solid)return model.opening?'继续从泥顶向下压，开口到 100% 就能去绘青。':'按住泥顶的虚线圈往下拖，给泥团开口。也可以直接选一只梅瓶。';
   if(D.hasHandle(model)&&!focus)return '拖动把手上的圆环调粗细，或选「调弯曲」。满意后点「定形，去绘青」。';
   return changed?'在器身上左右推拉调整轮廓，满意就点「定形，去绘青」。':'试着把瓶腹往外推一点，或选个现成器形，再去绘青。';
  }
  if(step===1){
   if(changed&&hasPaint())return '拖空白处检查背面，满意就点「绘好，去施釉」。';
   if(other)return '写下想画的主题，点「生成纹样图片」。也能切回手作工具自己画。';
   if(mode!=='draw')return help[mode];
   if(hasPaint())return `点「${$('confirmPrint').textContent}」继续，或在器身上再添几笔。`;
   return '点「从纹样库选择」，按朝代挑一张贴到器身。也可以自己画，或试试「'+(compact?'AI 生成纹样':'小青绘纹')+'」。';
  }
  if(step===2){
   if(other)return '写下想要的釉面效果，点「请小青给建议」。切回「手作工具」就能亲手淋釉。';
   if(model.dose<.42||model.dose>.9)return '模拟釉层有点'+(model.dose<.42?'薄':'厚')+'，把厚度调到 0.45–0.90 mm 再烧吧。';
   if(model.coated>=.96)return '转一圈检查釉色，满意就点「施釉，去烧制」。';
   return model.coated?'拖动空白处检查背面，按住露胎处补釉。覆盖至少 96% 再烧。':D.pot(model)?'按住壶盖、壶嘴、把手或壶身分别上釉，也可以点「开轮淋釉」。':'选好釉色后，按住器物淋釉。想听搭配建议，可以问小青。';
  }
  if(step===3){
   const b=G.band(model);
   if(peak>b.max+18)return '峰值过高，有变形风险。可重置当前工序，再试一次。';
   if(inRange())return '温度合适，现在点「封窑烧成」。';
   if(heat>b.max)return '先松开鼓风，降到适烧区间再封窑。';
   return (other?'切回「手作工具」，':'')+`按住鼓风升温，接近 ${b.min}–${b.max} ℃ 时松手，再点「封窑烧成」。`;
  }
  if(model.result?.passed===false)return $('explain')?'点「查看原因」看看器物发生了什么，再回到对应工序修正。':'点「'+$('retryStep').textContent+'」沿用原稿再试一次。';
  if($('venues')?.querySelector('a[href]'))return '点展馆旁的「查看」，就能在共享展馆中找到你的作品。';
  if($('venues')?.querySelector('button:enabled'))return '在「申请入展」下选大厅或建军百年共享展馆，确认署名后再公开。';
  if($('grade')&&!$('grade').hidden)return `点「${$('grade').textContent}」，满 ${D.exhibitScore} 分可申请入展。`;
  return model.name?'点「收入作品集」保存到本机，也可以下载图纸和 3D 模型。':'在「作品题名」写下名字，再收入作品集。';
 };
 window.KilnGuide.target=()=>{
  if(brief)return $('adopt');
  if(orbit&&step<3)return $('orbit');
  if(step===0)return mode!=='shape'?null:model.solid?tools.querySelector('[data-value="梅瓶"]'):$('next');
  if(step===1)return changed&&hasPaint()?$('next'):hasPaint()?$('confirmPrint'):$('openPatterns');
  if(step===2){
   if(innerWidth<=860&&app.classList.contains('co-create'))return $('wish');
   if(model.dose<.42||model.dose>.9)return $('dose');
   if(model.coated>=.96)return $('next');
   return $('pour');
  }
  if(step===3)return peak>G.band(model).max+18?$('resetStep'):inRange()?$('next'):$('bellows');
  if(step===4)return $('explain')||$('retryStep')||tools.querySelector('#venues a[href]')||tools.querySelector('#venues button:enabled:not([hidden])')||$('verdict').querySelector('#grade:not([hidden])')||(model.name?tools.querySelector('[data-action=save]'):$('artName'));
 };
 window.KilnGuide.busy=()=>!!(active||locked||request||pour||blowing||$('grade')?.disabled);
 const storageKey='porcelain:atelier:collection:1';
 function send(text){clearTimeout(notice);$('workMessage').textContent=text;notice=setTimeout(()=>$('workMessage').textContent='',3100)}
 function setSpin(on){spin=on;wheel.spinning(on);$('spin').setAttribute('aria-pressed',on);$('spin').querySelector('span').textContent=on?'暂停':'旋转预览'}
 function workspace(ai){app.classList.toggle('co-create',ai);$('manual').setAttribute('aria-pressed',!ai);$('coCreate').setAttribute('aria-pressed',ai)}
 $('manual').onclick=()=>{if(brief)return adopt();resetAI();workspace(false);refresh()};$('coCreate').onclick=()=>workspace(true);
 function syncView(){
  const v=orbit||previewing?'turn':mode;
  zone.dataset.tool=v;wheel.tool(v);wheel.guide(selected,station);$('orbit').setAttribute('aria-pressed',orbit);
  $('spin').disabled=v==='outline'||v==='wall';$('focusRing').hidden=true;
  for(const b of tools.querySelectorAll('[data-mode]'))b.setAttribute('aria-pressed',String(!orbit&&b.dataset.mode===mode));
 }
 function setMode(next){
  if(next==='wall'&&model.solid)next='shape';
  orbit=false;mode=next;setSpin(false);
  if(next!=='select')selected=-1;
  for(const pane of tools.querySelectorAll('[data-modes]'))pane.hidden=!pane.dataset.modes.split(' ').includes(mode);
  syncView();
 }
 function resetAI(){
  request?.abort();request=null;brief=null;intent=[];
  if(previewing){wheel.set(model,step);previewing=false;}
  $('trialSection').hidden=true;tools.hidden=false;
  if(step===0)workspace(false);
  $('sample').hidden=true;$('insight').hidden=$('brief').hidden=step===4||step===0;$('verdict').hidden=step!==4;
  $('amend').value='';busy(false);$('proposal').hidden=true;$('aiMessage').textContent='';syncView();
 }
 function checkpoint(){
  if(locked)return;
  if(request||brief)resetAI();
  undo.push({model:clone(model),changed});if(undo.length>24)undo.shift();redo=[];
 }
 function clearCoat(){model.coated=0;delete model.coatGrid;delete model.partCoat}
 function mark(){changed=true;if(step<2)clearCoat();if(step<4){model.name='';model.meaning=''}refresh()}
 function history(backward){
  const from=backward?undo:redo,to=backward?redo:undo;
  if(!from.length||locked||active)return;resetAI();stopFire();stopFlow();to.push({model,changed});({model,changed}=from.pop());selected=-1;wheel.set(model,step);drawTools();refresh();
 }
 function slider(id,title,min,max,value,unit='',by=1){return `<label for="${id}">${title}<output id="${id}Value"></output></label><input type="range" min="${min}" max="${max}" step="${by}" value="${value}" id="${id}" data-unit="${unit}">`}
 const spoutLabels={width:['壶嘴基径',' cm',.1],length:['壶嘴长度',' cm',.1],level:['壶嘴高度','%',1],bend:['弯点位置','%',1]};
 const grip=D.handleSpec(D.preset('茶壶'));
 $('spoutSliders').innerHTML=`<div>${slider('handle-width','把手基径',grip.min,grip.max,grip.value,' cm',.1)}</div>`+
  Object.entries(spoutLabels).map(([key,[title,unit,by]])=>{
   const [low,high]=D.spoutLimits[key];
   return `<div>${slider('spout-'+key,title,low,high,low,unit,by)}</div>`;
  }).join('');
 let bend=false,reach=1,focus=null;
 const span=()=>bend?[10,16,22][reach]:[5,9,14][reach];
 function detailTool(e){
  const b=e.target.closest('button');if(!b||active||step||brief)return;
  if(b.dataset.fit)bend=b.dataset.fit==='bend';else reach=+b.dataset.reach;
  for(const key of b.parentNode.querySelectorAll('button'))key.setAttribute('aria-pressed',key===b);
  setMode('shape');refresh();
 }
 $('fittingMode').onclick=$('fitRange').onclick=detailTool;
 function updateFittings(){
  if(mode!=='shape'||orbit)setMode('shape');
  wheel.update('parts');mark();
 }
 function resetFitting(handle){
  if(step!==0||!D.hasHandle(model)||brief||active||(!handle&&!model.spout))return;
  checkpoint();
  if(model.sculpt){
   delete model.sculpt[handle?'handle':'spout'];
   if(!Object.keys(model.sculpt).length)model.sculpt=null;
  }
  if(handle)model.handleWidth=null;else model.spout=D.newSpout(model.form);
  updateFittings();
 }
 $('resetHandle').onclick=()=>resetFitting(true);
 $('resetSpout').onclick=()=>resetFitting(false);
 function study(){
  const panel=$('shapeStudy'),fig=$('trialSection');
  $('fittingMode').hidden=step!==0||!!brief||!D.hasHandle(model);
  for(const b of $('fittingMode').children)b.setAttribute('aria-pressed',!orbit&&mode==='shape'&&(b.dataset.fit==='bend')===bend);
  panel.hidden=step!==0||!!brief;$('mentor').hidden=step===0&&!brief;
  if(step!==0){fig.hidden=true;return;}
  if(brief){if(fig.parentNode===panel)tools.after(fig);}
  else if(fig.parentNode!==panel)panel.prepend(fig);
  fig.hidden=!!brief&&!previewing;
  $('spoutTools').hidden=!D.hasHandle(model);
  $('spoutTools').classList.toggle('grip-only',!model.spout);
  if(!fig.hidden)sketch(previewing?brief:model);
 }
 function current(){const l=model.strokes[selected];return l?.kind==='stamp'?l:null}
 function readings(){
  const values={height:model.height,diameter:Math.max(...model.radii)*2,ink:model.ink,band:model.band,repeats:model.repeats,gloss:model.gloss,size,target:model.target,dose:model.dose,wall:model.walls[station],stampSize:current()?.size||260,twist:current()?.rotation||0};
  if(step===0&&D.hasHandle(model)){
   const spec=D.handleSpec(model),input=$('handle-width');
   input.max=spec.max;values['handle-width']=Math.round(spec.value*10)/10;
  }
  if(step===0&&model.spout)for(const [k,v] of Object.entries(model.spout))values['spout-'+k]=v;
  for(const el of app.querySelectorAll('#instruments input[type=range],#spoutSliders input[type=range]')){
   if(!Object.hasOwn(values,el.id))continue;
   const v=values[el.id];if(+el.value!==v)el.value=v;el.style.setProperty('--progress',100*(v-el.min)/(el.max-el.min)+'%');
   $(el.id+'Value').textContent=(el.step==='0.1'?v.toFixed(1):el.step==='0.05'?v.toFixed(2):Math.round(v))+el.dataset.unit;
  }
  for(const e of tools.querySelectorAll('[data-value]'))e.setAttribute('aria-pressed',String(!(model.geometry&&e.dataset.key==='form')&&model[e.dataset.key]===e.dataset.value));
  if(step===0){
   study();
   zone.dataset.opening=String(Math.floor(model.opening*100));
   zone.dataset.solid=String(model.solid);
   $('openClay').hidden=!model.solid;
   $('openClay').textContent=model.opening?`继续下压 ${Math.floor(model.opening*100)}%`:'如何开口？';
   $('wallLabel').textContent=station>=13?'口沿':station>=9?'上部':station<=3?'近足':'腹部';
   for(const e of tools.querySelectorAll('[data-station]'))e.setAttribute('aria-pressed',+e.dataset.station===station);
  }
  if(step===1){
   $('stampActions').hidden=!current();$('paste').disabled=!clipboard;$('copy').disabled=!current();$('removeStamp').disabled=!current();
   for(const b of tools.querySelectorAll('[data-tone]'))b.setAttribute('aria-pressed',+b.dataset.tone===tone);
  }
  wheel.guide(selected,station);
 }
 function silhouette(name){
  if(name==='茶壶'||name==='水壶'){
   const handle=name==='茶壶'?'M12 23C0 14 1 37 12 35L12 32C5 33 4 20 12 26Z':'M14 19C8 1 36 1 30 19L28 19C32 4 12 4 16 19Z';
   return `<svg viewBox="0 0 44 50" aria-hidden="true"><path d="${handle} M31 28Q35 27 39 20L43 21Q38 27 34 34L31 35Z M17 42Q5 36 14 21H30Q39 36 27 42Z M14 20L20 17Q18 13 22 13Q26 13 24 17L30 20Z"/></svg>`;
  }
  const [h,nodes]=forms[name],k=Math.min(1.55,41/h),draw=[];
  for(let j=0;j<=40;j++)draw.push([D.radius(nodes,j/40)*k,44-j*h*k/40]);
  const half=(sign,list)=>list.map(([a,b])=>`${(22+sign*a).toFixed(1)},${b.toFixed(1)}`).join(' ');
  return `<svg viewBox="0 0 44 50" aria-hidden="true"><polygon points="${half(1,draw)} ${half(-1,draw.reverse())}"/></svg>`;
 }
 function drawTools(){
  switch(step){
   case 0:
    tools.innerHTML=`<h3>手作起坯<button id="reference" type="button" data-action="reference" aria-haspopup="dialog">看图借形</button><button id="openClay" data-action="open">如何开口？</button></h3><div class="shape-list">${['泥团','梅瓶','玉壶春','直筒瓶','茶壶','宫碗','茶杯','压手杯','浅盘','水壶'].map(n=>`<button data-key="form" data-value="${n}">${silhouette(n)}${n}</button>`).join('')}</div>
    <div class="controls modeling"><button data-mode="shape">推拉塑形</button><button data-mode="outline">勾线成器</button><button data-mode="smooth">抚平坯面</button><button data-mode="wall">捏壁厚</button></div>
    <div class="shape-settings"><div data-modes="shape outline smooth">${slider('height','器身高度',3,36,model.height,' cm',.1)+slider('diameter','最宽处直径',3.3,25,18,' cm',.1)}<button data-action="smooth" class="minor" data-modes="smooth">均匀抚平整坯</button></div>
    <div data-modes="wall"><div class="controls">${[14,11,7,1].map((i,k)=>`<button data-station="${i}">${['口沿','上部','腹部','近足'][k]}</button>`).join('')}</div>${slider('wall','<span><b id="wallLabel"></b> · 壁厚</span>',2,10,5,' mm',.1)}<button class="minor" data-action="uniform">全器同厚</button></div></div>`;break;
   case 1:
    tools.innerHTML=`<div class="print-heading"><h3>馆藏贴花</h3><button id="confirmPrint" data-action="keep" hidden>沿用配纹</button><button type="button" id="openPatterns" data-action="patterns" aria-haspopup="dialog" aria-controls="patternLibrary">${icon('album')}从纹样库选择</button></div>
     <div class="prints">${motifs.map(n=>`<button data-key="motif" data-value="${n}"><img draggable="false" alt="" src="${KilnPrints[n].src}">${n}</button>`).join('')}</div>
     <div class="controls ink-tools"><button data-mode="select">选纹</button><button data-mode="draw">画笔</button><button data-mode="fill">填色</button><button data-mode="erase">擦除</button><button data-action="blank">清空</button></div>
     <div class="toneRow" data-modes="draw fill">${I.palette.slice(1).map((c,i)=>`<button title="${['浓靛','钴蓝','群青','浅青','水青','瓷白'][i]}" data-tone="${i+1}" style="--tone:${c}"></button>`).join('')}</div>
     <div data-modes="select"><div class="controls"><button id="copy" data-action="copy">复制</button><button id="paste" data-action="paste">粘贴</button><button id="removeStamp" data-action="delete">移除</button></div><div id="stampActions">${slider('stampSize','纹样大小',45,560,260,' px')+slider('twist','旋转纹样',-180,180,0,'°')}</div></div>
     <div data-modes="draw erase">${slider('size','笔锋',1,42,size,' px')}</div>
     <div data-modes="draw fill erase">${slider('ink','青料浓淡',30,100,model.ink,'%')}<details id="patternFit"><summary>底纹位置与疏密</summary>${slider('band','纹样高度',30,70,model.band,'%')+slider('repeats','环绕排布',1,6,model.repeats,' 组')}</details></div>`;break;
   case 2:
    tools.innerHTML=`<h3>选择釉色</h3><div class="glazes">${Object.entries(glazes).map(([n,c])=>`<button data-key="glaze" data-value="${n}"><i style="--glaze:${c}"></i>${n}</button>`).join('')}</div>`+
     slider('dose','模拟釉层厚度',.2,1.2,model.dose,' mm',.05)+slider('gloss','釉面光泽',20,100,model.gloss,'%')+
     '<label for="coat">釉面覆盖率<output id="coverage"></output></label><progress id="coat" max="100"></progress><div class="pair"><button data-action="resetCoat">洗去重淋</button><button id="pour" data-action="pour" class="primary">开轮淋釉</button></div><small id="coatTip"></small>';break;
   case 3:
    tools.innerHTML=`<h3>窑内温度 · 模拟</h3><div class="kiln-t" id="temp">20 ℃</div><progress class="fire" id="thermometer" max="1400" value="20"></progress><div id="targetZone" class="firing-target"></div>`+slider('target','预定火候',1230,1320,model.target,' ℃',5)+
     '<button class="primary" id="bellows">按住鼓风</button><small id="fireTip"></small>';bindFire();break;
   case 4:review.show(model);break;
  }
  setMode(mode);readings();
  for(const s of app.querySelectorAll('#instruments input[type=range],#spoutSliders input[type=range]')){
   let started=false;
   s.oninput=()=>{
    const n=+s.value;
    if(s.id==='size'){size=n;readings();return;}
    if(!started){stopFlow();checkpoint();started=true;}
    if(s.id==='handle-width'){model.handleWidth=n;return updateFittings();}
    if(s.id.startsWith('spout-')){model.spout[s.id.slice(6)]=n;return updateFittings();}
    if(s.id==='diameter'){
     const f=n/(2*Math.max(...model.radii));model.radii=model.radii.map(r=>round(clamp(r*f,1.65,12.5)));
    }else if(s.id==='wall')setWall(model.walls,station,n);
    else if(s.id==='stampSize'||s.id==='twist'){if(current())current()[s.id==='twist'?'rotation':'size']=n;}
    else model[s.id]=n;
    wheel.update(step===0?'form':step===2?'tint':'print');mark();
   };
   s.onchange=()=>{started=false};
  }
 }
 function refresh(){
  readings();$('insight').textContent=D.describe(model,step);
  const clayHelp=model.opening?'继续从泥顶往下压，逐渐挖深内腔。松手保留进度。':'拖动侧面揉泥、提拉。要开口，从泥顶的虚线圈向下压。';
  $('lesson').textContent=step===2&&D.pot(model)?'按住壶盖、壶嘴、把手或壶身分别上釉。拖动空白处转向。':previewing&&step===0?'拖动查看器形，再调整借形程度。':step===0&&mode==='shape'&&D.hasHandle(model)?'拖器身塑形，拖空白处转向。放大后，可逐圈细修'+(model.spout?'把手和壶嘴。':'把手。'):step===4?model.result?.passed===false?'这一窑没能烧成。你的器形和画稿还在，可以修正后再试。':`为作品题名。AI 评分满 ${D.exhibitScore} 分即可申请入展，每个展馆单独确认。`:step===0&&model.solid&&mode==='shape'?clayHelp:step===1&&mode==='draw'?'可以亲手勾画、选用馆藏贴花，或请小青按描述生成新图。':help[mode];
  $('undoKey').disabled=!undo.length||locked;$('redoKey').disabled=!redo.length||locked;$('resetStep').disabled=step===4||locked;
  if(step===1){$('patternFit').hidden=!model.motif;$('confirmPrint').hidden=changed||!hasPaint();$('confirmPrint').textContent=D.artTitle(model)==='素面'?'保留素面':'沿用配纹';}
  if(step===2)coatUI();
  const ready=step===0?changed&&!model.solid:step===1?changed&&hasPaint():step===2?model.coated>=.75&&!pour:true;
  $('next').disabled=!ready||!!brief||locked;
  $('instruction').textContent=brief?(step===0?'对比轮廓，确认后借用器形':step===1?'拖动新图贴到器身，或点击「贴上纹样」':step===2?'试样仅供预览，采用建议后需重新淋釉':'对照原作与试样，选「手动微调」或直接使用'):orbit?help.turn:step===0&&mode==='shape'?(model.solid?'拖动侧面揉泥，按住顶部向下开口':D.hasHandle(model)?(bend?'按住高亮圈，顺着想弯的方向拖动':'按住任意一圈，上拖加粗、下拖收细'):'左右推拉、向上提拉，拖空白处转向'):step===1&&!changed&&hasPaint()?'可沿用现有纹样，也可添加自己的笔触':step===2&&ready?'转动检查釉层，覆盖不均会影响烧成':step===4&&model.result?.passed===false?'让小青帮你找出原因，保留原稿再烧一次':help[mode];
  if(step===3)fireUI();
 }
 const hasPaint=()=>model.plain||model.motif||model.strokes.some(l=>!l.erase);
 function go(to,finished=false){
  if(locked||to<0||to>4||to>step+1&&!finished)return;
  if(to===step+1&&!finished&&(step===3||$('next').disabled))return;
  review.cancel();stopFire();stopFlow();workspace(to===4);const backward=to<step;step=to;
  if(to!==4){
   if(to===0&&D.pot(model)&&!model.spout)model.spout=D.newSpout(model.form);
   delete model.firedAt;delete model.result;delete model.sample;delete model.archived;}
  changed=backward;app.dataset.step=step;undo=[];redo=[];active=null;selected=-1;orbit=false;setSpin(false);$('focusRing').hidden=true;
  mode=['shape','draw','glaze','fire','turn'][step];base=clone(model);
  $('sequence').innerHTML=labels.map((s,i)=>`<li class="${i<step?'done':''}" ${i===step?'aria-current="step"':''}><button data-step="${i}" ${i>=step?'disabled':''} aria-label="${titles[i]}"><span>${i<step?'✓':'0'+(i+1)}</span>${s}</button></li>`).join('');
  $('chapterTitle').textContent=step===4&&model.result?.passed===false?'开窑未成':titles[step];$('chapterNo').textContent='第'+'一二三四五'[step]+'道';$('chapterEn').textContent=chapters[step];
  $('previous').querySelector('span').textContent=step?'返回'+labels[step-1]:'重新起坯';
  $('next').querySelector('span').textContent=['定形，去绘青','绘好，去施釉','施釉，去烧制','封窑烧成','再做一件'][step];
  zone.setAttribute('aria-label','互动陶轮，拖动空白处或按方向键环视，滚轮或双指缩放。泥团从顶部向下拖动开口，也可按空格逐步开口。');
  $('mentorTitle').textContent=step===2?'小青建议':step===1?'小青绘纹':step===4?(model.result?.passed===false?'小青看窑':'小青评瓷'):'小青共创';
  $('coCreate').lastChild.textContent=step===2?'小青建议':step===1?'AI 生成纹样':'小青共创';
  $('amend').placeholder=['','再添两片荷叶','光泽再柔和些','再清淡一些',''][step];
  $('wish').value='';$('wish').placeholder=prompts[step]||'';$('inspire').innerHTML=(suggestions[step]||[]).map(s=>`<button type="button">${s}</button>`).join('');
  $('workMessage').textContent='';resetAI();wheel.set(model,step);drawTools();wheel.homeView();refresh();
  $('network').hidden=step===4&&model.result?.passed===false;
  if(step>0)study();
  if(step>0&&!$('network').hidden){$('network').textContent='检测中';$('network').dataset.state='checking';$('network').dataset.online='false';detect();}
  if(innerWidth<=860)window.scrollTo(0,0);
 }
 function setWall(orig,level,value){
  const delta=value-orig[level];model.walls=orig.map((v,i)=>Math.round(10*clamp(v+delta*Math.exp(-.5*((i-level)/1.35)**2),2,10))/10);
 }
 function smooth(t,previous=t,all=false){
  // Limit each stroke by distance travelled, not by the pointer's event rate.
  // Sample across the swept band so fast strokes don't skip ridges on a shallow dish.
  const lo=14*Math.min(t,previous),hi=14*Math.max(t,previous),profile=model.radii;
  const strength=all?1:clamp((hi-lo)*.43,.14,.93);
  model.radii=profile.map((r,i)=>{
   const d=Math.max(lo-i,0,i-hi),w=all?1:Math.exp(-.5*(d/1.5)**2);
   const force=w*strength;
   model.smooth[i]=all?1:Math.min(1,model.smooth[i]+force);
   if(!i||i===14)return r;
   // Keep the foot and lip intact. Polish the wheel marks before rounding major contours.
   return round(clamp(r+(all?.36:.21)*force*((profile[i-1]+profile[i+1])/2-r),1.65,12.5));
  });
  wheel.update('all');mark();
 }
 function press(value){
  model.opening=clamp(value,0,1);model.solid=model.opening<1;
  wheel.update('all');mark();
 }
 function showCrown(){
  setMode('shape');wheel.homeView();refresh();zone.focus({preventScroll:true});
  send('按住泥顶虚线圈往下拖，也可按空格逐步开口');
 }
 const front=()=>I.wrap(.5-wheel.angle()/(2*Math.PI));
 function place(layer,p){
  if(step!==1||locked)return;
  checkpoint();layer.u=I.wrap(p?.u??front());layer.v=clamp(p?.v??.5,.02,.98);delete layer.trial;
  selected=model.strokes.push(layer)-1;workspace(false);setMode('select');wheel.update('print');mark();
 }
 function placePattern(art){
  // A square on the curved belly does not occupy a square in the unfolded texture.
  const aspect=clamp(model.height*I.W/(2*Math.PI*D.radius(model.radii,.5)*I.H),.25,2.5);
  place({...I.stamp(art,front(),.5,Math.round(Math.min(365,385/aspect))),aspect});
  send(`已贴上${art.name}，拖动纹样可调整位置`);
 }
 function editStamp(action){
  if(action==='paste'){if(clipboard)place(clone(clipboard),{u:(current()?.u??front())+.13,v:current()?.v??.52});return;}
  if(!current())return;
  if(action==='copy'){clipboard=clone(current());send('已复制纹样，可粘贴后拖动');readings();return;}
  checkpoint();model.strokes.splice(selected,1);selected=-1;wheel.update('print');mark();
 }
 tools.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b||locked)return;
  const {key,value,mode:next,action}=b.dataset;
  if(key){
   if(key==='motif'&&mode==='select')return place(I.stamp(value,front(),.5));
   if(key==='glaze'&&model.glaze===value&&!model.glazeMix)return;
   stopFlow();checkpoint();
   if(key==='form'){focus=null;Object.assign(model,D.preset(value));setMode('shape');}
   if(key==='motif'){model.motif=value;model.trim=false;setMode('draw');}
   if(key==='glaze'){model.glaze=value;delete model.glazeMix;clearCoat();}
   wheel.update('all');mark();
  }else if(next){
   resetAI();if(next==='wall'&&model.solid)return showCrown();
   setMode(next);refresh();
  }else if(b.dataset.station){station=+b.dataset.station;readings();}
  else if(b.dataset.tone){tone=+b.dataset.tone;readings();}
  else if(action==='reference')openReferences();
  else if(action==='patterns'&&!request&&!active)KilnPatterns(placePattern);
  else if(action==='open')showCrown();
  else if(action==='uniform'){checkpoint();model.walls.fill(model.walls[station]);wheel.update('form');mark();}
  else if(action==='smooth'){checkpoint();smooth(0,0,true);send('已抚平整圈轮纹，保留口沿与器足');}
  else if(action==='keep'){checkpoint();mark();send(D.artTitle(model)==='素面'?'已保留素面':'已沿用配纹，还可继续修改');}
  else if(action==='blank'){checkpoint();model.strokes=[];model.motif='';model.trim=false;setMode('draw');wheel.update('print');mark();}
  else if(['copy','paste','delete'].includes(action))editStamp(action);
  else if(action==='pour'){if(pour)stopFlow();else startFlow(true);refresh();}
  else if(action==='resetCoat'){stopFlow();checkpoint();clearCoat();wheel.update('coat');mark();}
  else if(action==='save')save();else if(action==='download')KilnExport.save(wheel.image().toDataURL('image/png'),model.name+'.png');
  else if(action==='glb'||action==='svg'||action==='obj')KilnExport.download(model,action,wheel.textureImage());
 });
 $('sequence').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)go(+b.dataset.step)};
 $('spin').onclick=()=>setSpin(!spin);$('undoKey').onclick=()=>history(true);$('redoKey').onclick=()=>history(false);
 $('resetStep').onclick=()=>{stopFlow();checkpoint();stopFire();model=clone(base);selected=-1;changed=false;mode=['shape','draw','glaze','fire'][step];wheel.set(model,step);drawTools();wheel.homeView();refresh();send('已恢复本步的初始状态')};
 const restart=()=>{$('restart').returnValue='';$('restart').showModal()};
 $('previous').onclick=()=>step?go(step-1):restart();$('next').onclick=()=>{if(step===3)seal();else if(step===4)restart();else go(step+1)};
 $('restart').onclose=()=>{if($('restart').returnValue==='new'){model=D.initial();step=0;wheel.rotate(0);go(0)}};
 function point(e){
  const r=zone.getBoundingClientRect(),x=e.clientX-r.x,y=e.clientY-r.y;
  // A captured material ring never needs another raycast while dragging.
  if(active?.tool==='fitting'&&active.id===e.pointerId)return {x,y};
  return {x,y,...wheel.hit(x,y)};
 }
 function cursor(p){
  const fitting=active?(active.tool==='fitting'?active.fitting:null):p?.fitting,ring=active?.ring??p?.ring;
  const c=$('focusRing');c.hidden=orbit||previewing||!p||!(mode==='outline'||mode==='wall'?p.onGrid:p.inside||fitting)||step>2||spin;
  wheel.cursor(c.hidden?null:{...p,fitting,ring,span:span()},active?.started&&!fitting?active.orig:null);
  if(!c.hidden&&fitting)c.hidden=true;
  if(c.hidden)return;
  c.style.left=(zone.offsetLeft+p.x)+'px';c.style.top=(zone.offsetTop+p.y)+'px';
  c.style.width=c.style.height=(step===1?clamp(size*wheel.zoom()*.56,8,64):mode==='smooth'?60:mode==='wall'?16:30)+'px';
 }
 function zoom(f,...anchor){wheel.view(wheel.pitch(),wheel.zoom()*f,...anchor);cursor(null)}
 $('orbit').onclick=()=>{orbit=!orbit;setSpin(false);syncView();refresh()};
 $('zoomRead').onclick=()=>{setSpin(false);orbit=false;syncView();wheel.homeView(true);refresh()};
 $('zoomIn').onclick=()=>zoom(1.28);$('zoomOut').onclick=()=>zoom(1/1.28);
 zone.onwheel=e=>{if(e.ctrlKey||!active){e.preventDefault();const r=zone.getBoundingClientRect();zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode?18:1),-260,260)*.00155),e.clientX-r.left,e.clientY-r.top)}};
 function dab(p){
  const points=model.strokes.at(-1).points;
  if(points.length<3600)points.push([+p.u.toFixed(5),+p.v.toFixed(5)]);wheel.update('print');
 }
 const pointers=new Map();let pinch;
 function pair(){const [a,b]=[...pointers.values()];return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(2,Math.hypot(a.x-b.x,a.y-b.y))}}
 zone.oncontextmenu=e=>e.preventDefault();
 zone.onpointerdown=e=>{
  if(locked||pointers.size>=2)return;
  zone.setPointerCapture(e.pointerId);const p=point(e);pointers.set(e.pointerId,p);setSpin(false);
  if(pointers.size===2){
   if(active?.started&&['draw','erase','shape','fitting','open','smooth','outline','wall'].includes(active.tool)){active=null;history(true);redo=[];}
   if(active?.tool==='glaze')stopFlow();active=null;pinch=pair();cursor(null);return;
  }
  const grid=mode==='outline'||mode==='wall';
  let tool=e.button===1||e.shiftKey?'pan':e.button||orbit||previewing||step>=3?'turn':grid?(p.onGrid?mode:'turn'):p.fitting?'fitting':p.inside?mode:'turn';
  if(p.onStand&&(grid&&!orbit||!p.inside)&&tool==='turn'&&!e.button){cursor(null);return;}
  if(tool==='select'){
   selected=model.strokes.findLastIndex(l=>l.kind==='stamp'&&I.hit(l,p));
   if(selected<0&&model.motif){
    const stamps=I.repeat(model);selected=stamps.findIndex(l=>I.hit(l,p));
    if(selected>=0){checkpoint();model.strokes.unshift(...stamps);model.motif='';model.trim=true;wheel.update('print');}
   }
   if(!current())tool='turn';refresh();
  }
  active={...p,id:e.pointerId,tool,opening:model.opening,finish:model.smooth.slice(),orig:model.radii.slice(),h:model.height,solid:model.solid,started:false,angle:wheel.angle(),pitch:wheel.pitch(),walls:model.walls.slice(),stamp:current()&&{...current()},px:p.x,py:p.y};
  if(tool==='fitting'){
   focus={part:p.fitting,ring:p.ring,form:model.form};
   active.reshape=D.sculptStroke(model,p.fitting,p.ring,bend,span());
   sketch(model);
  }else if(tool==='draw'||tool==='erase'){
   checkpoint();model.strokes.push({size,tone,erase:tool==='erase',points:[]});active.started=true;dab(p);mark();
  }else if(tool==='fill'){
   const paint=wheel.fill(p,tone);if(!paint)send('请点在闭合的线条里，避免整面溢色');
   else{checkpoint();model.strokes.push(paint);wheel.update('print');mark();}
  }else if(tool==='wall'){station=Math.round(p.level);readings();}
  else if(tool==='smooth'){checkpoint();active.started=true;active.last=p;smooth(p.t);}
  else if(tool==='glaze')startFlow(false,p);
  cursor(p);
 };
 function traceSide(a,p){
  const prev=a.last||a,span=p.level-prev.level,samples=a.samples||new Map();a.samples=samples;
  const add=(i,r)=>samples.set(i,clamp(r*a.side,1.65,12.5));
  if(span)for(let i=Math.ceil(Math.min(prev.level,p.level));i<=Math.max(prev.level,p.level);i++)add(i,prev.radial+(p.radial-prev.radial)*(i-prev.level)/span);
  add(Math.round(p.level),p.radial);a.last=p;
  const profile=a.orig.map((v,i)=>samples.get(i)??v);
  model.radii=profile.map((v,i)=>round(!i||i===14?v:v+(samples.has(i)?.16:.09)*(profile[i-1]+profile[i+1]-2*v)));
 }
 zone.onpointermove=e=>{
  if(!active&&!pointers.has(e.pointerId)&&e.pointerType!=='mouse')return;
  const p=point(e);
  if(pointers.has(e.pointerId))pointers.set(e.pointerId,p);
  if(pinch&&pointers.size===2){const now=pair();wheel.view(wheel.pitch(),wheel.zoom()*now.d/pinch.d,pinch.x,pinch.y,now.x-pinch.x,now.y-pinch.y);pinch=now;return;}
  cursor(p);if(!active||e.pointerId!==active.id)return;
  const a=active,dx=p.x-a.x,dy=p.y-a.y;
  if(a.tool==='pan'){wheel.view(wheel.pitch(),wheel.zoom(),p.x,p.y,p.x-a.px,p.y-a.py);a.px=p.x;a.py=p.y;return;}
  if(a.tool==='turn'){
   if(!orbit&&!previewing&&['wall','outline'].includes(mode)){orbit=true;syncView();refresh();}
   wheel.rotate(a.angle+dx*.014);wheel.view(a.pitch+dy*.008);return;
  }
  if(a.tool==='glaze'){if(pour&&!pour.auto)pour.at=p.inside?p:null;return;}
  if(a.tool==='fill')return;
  if(!a.started){
   if(Math.hypot(dx,dy)<2)return;
   if(a.tool==='shape'&&a.solid&&a.onTop){
    if(Math.hypot(dx,dy)<6)return;
    if(dy>Math.abs(dx)*1.12)a.tool='open';
   }
   checkpoint();a.started=true;
  }
  if(a.tool==='fitting'){
   // Invert the wheel's orthographic projection. Ease away the hidden
   // axis at edge-on angles, rather than flinging the handle across the pot.
   const ca=Math.cos(a.angle),cp=Math.cos(a.pitch),sa=Math.sin(a.angle)*Math.sin(a.pitch);
   const run=dx/a.scale*ca/Math.max(.15,ca*ca);
   const up=(-dy/a.scale-run*sa)*cp/Math.max(.15,cp*cp);
   const dr=-dy/clamp(a.scale*5.8,56,165);
   model.sculpt={...model.sculpt,[a.fitting]:a.reshape(run,up,dr)};
   updateFittings();return;
  }
  if(a.tool==='open'){
   const stroke=clamp(zone.clientHeight*.28,74,175);
   press(a.opening+(dy-5)/stroke);return;
  }
  if(a.tool==='smooth'){
   if(p.inside){
    const prev=a.last||p,dist=Math.hypot(p.x-prev.x,p.y-prev.y);
    if(a.last&&dist<2)return;
    smooth(p.t,prev.t);a.last=p;
   }else a.last=null;
   return;
  }
  if(a.tool==='select'){
   if(!current()||!p.inside)return;current().u=I.wrap(a.stamp.u+I.offset(p.u,a.u));current().v=clamp(a.stamp.v+p.v-a.v,.02,.98);wheel.update('print');
  }else if(a.tool==='draw'||a.tool==='erase'){if(p.inside)dab(p);}
  else{
   if(a.tool==='outline')traceSide(a,p);
   else if(a.tool==='wall')setWall(a.walls,station,clamp(a.walls[station]-dx*a.side/(a.scale*1.3),2,10));
   else if(a.tool==='shape'){
    const change=dx/a.scale*a.side*.72,center=a.t*14;
    model.radii=a.orig.map((r,i)=>round(clamp(r+change*Math.exp(-.5*((i-center)/1.65)**2),1.65,12.5)));
    model.height=Math.round(clamp(a.h-dy/a.scale*(a.solid?1.15:.3+.7*a.t),3,36)*10)/10;
    if(a.solid){
     const effort=Math.min(.32,Math.hypot(dx,dy)/a.scale*.033);
     model.smooth=a.finish.map((f,i)=>Math.min(1,f+effort*Math.exp(-.5*((i-center)/2.55)**2)));
    }
   }
   wheel.update(a.solid?'all':'form');
  }
  mark();
 };
 function release(e){
  pointers.delete(e.pointerId);if(pointers.size<2)pinch=null;
  if(e.pointerId!==active?.id)return;
  if(active.tool==='glaze'&&pour)pour.down=false;
  const finished=active;active=null;cursor(null);
  if(e.type==='pointercancel'&&finished.started&&['shape','fitting','open','smooth','outline','wall'].includes(finished.tool)){history(true);redo=[];refresh();}
  else if(finished.tool==='open'&&!model.solid)send('坯口已打开，可继续推拉或捏壁厚');
 }
 zone.onlostpointercapture=zone.onpointerup=zone.onpointercancel=release;
 zone.onpointerleave=()=>cursor(null);
 zone.onkeydown=e=>{
  if(e.key===' '&&step===0&&mode==='shape'&&model.solid&&!active&&!previewing&&!orbit){
   e.preventDefault();if(!e.repeat){checkpoint();press(round(model.opening+.2));}return;
  }
  if(e.key.startsWith('Arrow')){e.preventDefault();setSpin(false);
   if(['ArrowRight','ArrowLeft'].includes(e.key))wheel.rotate(wheel.angle()+(e.key==='ArrowRight'?1:-1)*.18);
   else wheel.view(wheel.pitch()+(e.key==='ArrowDown'?1:-1)*.12);
  }else if(e.key==='+'||e.key==='=')zoom(1.2);else if(e.key==='-')zoom(1/1.2);
 };
 document.addEventListener('keydown',e=>{
  if(e.target.matches('input,textarea')||document.querySelector('dialog[open]')||locked||active)return;
  const ctrl=e.ctrlKey||e.metaKey,k=e.key.toLowerCase();
  if(ctrl&&k==='z'){e.preventDefault();history(!e.shiftKey)}
  if(step===1&&!brief&&((ctrl&&k==='c'&&current())||(ctrl&&k==='v'&&clipboard)||(k==='delete'&&current()))){e.preventDefault();editStamp(k==='c'?'copy':k==='v'?'paste':'delete')}
 });
 // Drag a single motif, including the last online illustration, directly to a UV location.
 let drop=null;
 document.addEventListener('pointerdown',e=>{
  const b=e.target.closest('#tile,.prints button');if(!b||step!==1||e.button||request)return;
  const online=b.id==='tile',art=online?brief?.strokes.at(-1)?.art:b.dataset.value;if(!art)return;
  b.setPointerCapture(e.pointerId);drop={b,id:e.pointerId,x:e.clientX,y:e.clientY,online,art};
 });
 document.addEventListener('pointermove',e=>{
  if(drop?.id!==e.pointerId)return;
  if(!drop.ghost&&Math.hypot(drop.x-e.clientX,drop.y-e.clientY)>6){
   const image=new Image();image.src=drop.online?I.bitmap(drop.art).toDataURL():KilnPrints[drop.art].src;image.className='stamp-ghost';document.body.append(image);drop.ghost=image;
  }
  if(drop.ghost){drop.ghost.style.left=e.clientX+'px';drop.ghost.style.top=e.clientY+'px';drop.ghost.classList.toggle('over',point(e).inside);}
 });
 function endDrop(e){
  if(drop?.id!==e.pointerId)return;const d=drop;drop=null;
  if(!d.ghost)return;d.ghost.remove();
  if(e.type!=='pointerup')return;
  const suppress=event=>{event.preventDefault();event.stopPropagation()};
  d.b.addEventListener('click',suppress,{capture:true,once:true});
  setTimeout(()=>d.b.removeEventListener('click',suppress,true),0);
  const p=point(e);if(!p.inside)return;
  if(d.online)adopt(p);else place(I.stamp(d.art,p.u,p.v),p);
 }
 document.addEventListener('pointerup',endDrop);document.addEventListener('pointercancel',endDrop);
 function stopFlow(){cancelAnimationFrame(flowFrame);flowFrame=0;pour=null;}
 function coatUI(){
  const n=model.coated===1?100:Math.floor(model.coated*1000)/10;
  $('coat').value=n;$('coverage').textContent=n===0&&model.coated>0?'<0.1%':n+'%';$('pour').disabled=n===100;
  $('pour').textContent=n===100?'已覆满':pour?'停止淋釉':'开轮淋釉';
  const tip=D.describe(model,step);
  if(!$('insight').hidden&&$('insight').textContent!==tip)$('insight').textContent=tip;
  $('coatTip').textContent=model.dose<.42?'釉层薄，烧后可能发涩。':model.dose>.9?'釉层偏厚，窑中可能流挂。':n>=96?'釉面已基本均匀，可试烧。':D.hasParts(model)?'覆盖率按外表面积计算。按住单个部位让釉水铺开，或开轮淋遍整件器物。':'覆盖率按曲面面积计算。开轮淋釉会自动转一周，留意未覆釉的地方。';
 }
 function startFlow(auto,p){
  if(model.coated===1)return;
  stopFlow();checkpoint();setSpin(false);const field=G.create(model,wheel.fittings());
  const run=pour={auto,at:p,down:true,last:performance.now(),total:0};
  // A quick tap can be released before the next frame, especially on a phone.
  if(!auto)field.manual(p,1/60);
  function tick(now){
   if(run!==pour||step!==2)return;
   const dt=clamp((now-run.last)/1000,.001,.1);run.last=now;run.total+=dt;
   if(auto)wheel.rotate(wheel.angle()+dt*G.turnSpeed);
   let moving=false;
   const steps=Math.ceil(dt*60);
   for(let j=0;j<steps;j++){
    if(auto&&run.total<4.65)field.turn(front(),dt/steps);
    else if(!auto&&run.down)field.manual(run.at,dt/steps);
    moving=field.tick(dt/steps);if(model.coated===1)break;
   }
   changed=true;wheel.update('coat');coatUI();
   if(model.coated===1||(!moving&&(auto?run.total>=4.65:!run.down))){stopFlow();refresh();return;}
   flowFrame=requestAnimationFrame(tick);
  }
  refresh();flowFrame=requestAnimationFrame(tick);
 }
 const inRange=()=>{const b=G.band(model);return heat>=b.min&&heat<=b.max};
 function fireUI(){
  if(step!==3)return;
  const update=(id,text)=>{const node=$(id);if(node.textContent!==text)node.textContent=text};
  const b=G.band(model);update('temp',Math.round(heat)+' ℃');$('thermometer').value=heat;
  update('targetZone',`适烧 ${b.min}–${b.max} ℃　峰值 ${Math.round(peak)} ℃`);
  $('next').disabled=!!brief||heat<850||blowing||locked;
  update('instruction',brief?'采用或放弃试样后再封窑':locked?'窑火渐息，正在开窑……':inRange()?(blowing?'到火候了，松开鼓风':'火候合适，点「封窑烧成」'):heat>b.max?'温度偏高，松开鼓风':'按住鼓风升温，接近目标时松开');
  update('bellows',locked?'窑中烧制…':blowing?'鼓风中…':'按住鼓风');
  update('fireTip',peak>b.max+18?'峰值过高，降温也可能留下变形。':model.target<b.min||model.target>b.max?'你预定的火候不在当前胎釉的适烧区间内。':'850 ℃ 起可封窑。实际温度偏离适烧区间，作品可能烧坏。');
  const f=heat/1400;app.style.setProperty('--heat',clamp(f,.12,1));if(!previewing)wheel.heat(f);
 }
 function stopFire(){cancelAnimationFrame(fireFrame);fireFrame=0;blowing=firing=false;peak=heat=20;hotSince=lastTick=0;app.style.removeProperty('--heat');wheel.heat(0)}
 function fireTick(now){
  if(step!==3||locked)return;
  const dt=lastTick?Math.min(.22,(now-lastTick)/1000):0;lastTick=now;
  if(blowing){heat+=dt*(heat<model.target-140?365:65);hotSince=0;}
  else if(inRange()){hotSince||=now;if(now-hotSince>4500)heat-=dt*9;}
  else heat-=dt*(heat>model.target?48:10);
  heat=clamp(heat,20,1400);peak=Math.max(peak,heat);fireUI();
  if(!blowing&&heat<=20){firing=false;lastTick=0;return;}fireFrame=requestAnimationFrame(fireTick);
 }
 function bindFire(){
  const b=$('bellows');
  const start=()=>{if(locked||blowing)return;if(brief||request)resetAI();blowing=true;heat+=heat<model.target-135?102:10;heat=clamp(heat,20,1400);peak=Math.max(heat,peak);if(!firing){firing=true;fireFrame=requestAnimationFrame(fireTick)}fireUI()};
  const stop=()=>{blowing=false;fireUI()};
  b.onpointerdown=e=>{if(e.button||!e.isPrimary)return;b.setPointerCapture(e.pointerId);start()};
  b.onlostpointercapture=b.onpointerup=b.onpointercancel=b.onblur=stop;
  b.onkeydown=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();start()}};
  b.onkeyup=e=>{if([' ','Enter'].includes(e.key)){e.preventDefault();stop()}};
 }
 addEventListener('blur',()=>{blowing=false;if(pour&&!pour.auto)pour.down=false});
 function seal(){
  if(heat<850||blowing||locked||brief)return;locked=true;model.firedAt=Math.round(heat);model.result=G.assess(model,model.firedAt,Math.round(peak));cancelAnimationFrame(fireFrame);resetAI();
  $('previous').disabled=true;tools.inert=$('sequence').inert=$('brief').inert=true;refresh();
  const start=performance.now(),duration=matchMedia('(prefers-reduced-motion:reduce)').matches?16:1350;
  function cool(now){const p=clamp((now-start)/duration,0,1);heat=20+(model.firedAt-20)*(1-p*p);fireUI();
   if(p<1){fireFrame=requestAnimationFrame(cool);return;}
   locked=false;$('previous').disabled=false;tools.inert=$('sequence').inert=$('brief').inert=false;go(4,true);
  }fireFrame=requestAnimationFrame(cool);
 }
 function online(status){
  const label=({noimage:'生图未配置',badimage:'图片无效',refused:'未能生成',ready:step===1?'生图已配置':'AI 已配置',live:step===1?'生图已连接':'AI 已连接',offline:'服务未连接',unconfigured:'待配置密钥',rejected:'密钥未通过',busy:'模型繁忙',invalid:'试样不完整'})[status]||'AI 暂不可用';
  $('network').textContent=label;$('network').dataset.state=status;
  $('network').title='查看小青连接说明，重新检测';
  $('network').dataset.online=String(status==='live'||status==='ready');
 }
 let probeId=0;
 async function detect(){
  if(step===0)return;
  const page=step,id=++probeId,images=page===1;
  const {status}=await D.probe(images,page===4);
  if(id!==probeId||step!==page)return;
  if(!request&&(status!=='ready'||$('network').dataset.state!=='live'))online(status);
  $('connectionStatus').textContent=({ready:images?'已配置图片服务。首次生图时验证权限与额度。':'已配置聊天服务，调用时验证权限与额度。',offline:'没有连上小青的后台服务。',unconfigured:'已连接到后台，但还没有设置模型密钥。',noimage:'尚未配置图片生成服务。聊天与图片生成需要分别配置。'})[status];
  $('connectionHelp').textContent=images?'请在服务端设置 AI_IMAGE_API_KEY、AI_IMAGE_BASE_URL 和 AI_IMAGE_MODEL。需要能生成图片并返回图片数据的模型，不能只配聊天模型。':'请在服务端设置 AI_API_KEY，确认聊天模型名称和服务地址。';
  if(status==='ready'&&!request)$('aiMessage').textContent='';
 }
 $('network').onclick=()=>{$('connection').showModal();detect()};
 $('recheck').onclick=detect;
 $('inspire').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('wish').value=b.textContent;$('wish').focus()};
 // Keep the cross-section in sync with the editable clay or the borrowed outline.
 function sketch(m){
  const c=$('profileSketch').getContext('2d'),rings=D.section(m,0),parts=D.fittings(m,true),outlines=parts?.outlines||[];
  const extents=outlines.flat(),height=Math.max(m.height,...extents.map(p=>p[1]));
  const width=Math.max(...m.radii,...extents.map(p=>Math.abs(p[0]))),k=Math.min(272/width,364/height);
  const x=320,y=220+k*height/2;
  c.clearRect(0,0,640,440);c.save();c.lineWidth=2;c.lineJoin='round';
  c.setLineDash([8,6]);c.strokeStyle='#a56848a8';c.beginPath();c.moveTo(x,12);c.lineTo(x,428);c.moveTo(30,y);c.lineTo(610,y);c.stroke();c.setLineDash([]);
  function section(line,fill){
   c.beginPath();for(const [u,v] of line)c.lineTo(x+k*u,y-k*v);
   c.closePath();c.fillStyle=fill;c.fill();c.strokeStyle='#25516a';c.stroke();
  }
  for(const line of outlines)section(line,'#6f939e45');
  for(const side of [-1,1])section(rings.map(p=>[side*p.r,p.y]),'#7097a7a6');
  c.fillStyle='#ac5030';m.radii.forEach((r,i)=>{const pt=rings[2+Math.round(92*i/14)];c.beginPath();c.arc(x+k*pt.r,y-k*pt.y,3,0,Math.PI*2);c.fill()});
  const row=focus&&focus.form===m.form&&parts?.[focus.part+'Path']?.[focus.ring];
  if(row&&!previewing){
   const [px,py,tx,ty,r]=row;
   c.beginPath();c.moveTo(x+k*(px-ty*r),y-k*(py+tx*r));c.lineTo(x+k*(px+ty*r),y-k*(py-tx*r));
   c.lineWidth=5;c.strokeStyle='#b24525';c.stroke();
   $('sectionRead').textContent=(focus.part==='handle'?'把手':'壶嘴')+` · 第 ${focus.ring+1} 圈　外径 ${(2*r).toFixed(2)} cm`;
  }else $('sectionRead').textContent=bend?'按住一圈拖动，改变这段弧线。':'按住一圈，上拖加粗，下拖收细。';
  c.restore();$('trialHeight').textContent=m.height;$('trialWidth').textContent=round(2*Math.max(...m.radii));$('trialLip').textContent=m.solid?'—':round(2*m.radii.at(-1));
 }
 function compare(show){
  if(!brief||step===4)return;
  tools.hidden=show&&step===0;$('trialSection').hidden=!tools.hidden;
  previewing=show;setSpin(false);$('preview').setAttribute('aria-pressed',show);$('original').setAttribute('aria-pressed',!show);
  wheel.set(show?brief:model,show&&step>=2?4:step);syncView();if(step!==1)wheel.homeView(show&&step===0);refresh();
 }
 $('preview').onclick=()=>compare(true);$('original').onclick=()=>compare(false);
 function present(result){
  brief=result.design;
  if(!result.borrowed)online('live');
  // Only the separate sample is shown fully glazed. Neither comparing nor
  // dismissing it can affect the artist's actual wet surfaces.
  if(step===2){brief.coated=1;delete brief.coatGrid;delete brief.partCoat;}
  $('revise').hidden=!!result.borrowed;$('mixShape').hidden=!result.borrowed;$('origin').textContent=result.source+' · 待采用';
  $('useSample').textContent=step===2?'采用并开轮淋釉':'直接使用试样';
  $('useSample').hidden=step<2;$('adopt').textContent=result.borrowed?'借用器形':step===1?'贴上纹样':step===2?'采用建议':'手动微调';
  const art=step===1?brief.strokes.at(-1).art:null;
  $('ideaTitle').textContent=[D.formTitle(brief)+' · '+(D.hasParts(brief)?'主体 ':'')+brief.height+' cm',result.title,brief.glaze,brief.target+' ℃'][step];
  $('ideaText').textContent=result.reason;$('tile').hidden=!art;
  if(art){const c=$('tile').querySelector('canvas').getContext('2d');c.clearRect(0,0,256,256);c.drawImage(I.bitmap(art),0,0,256,256);}
  $('swatches').textContent=[`壁厚 ${Math.min(...brief.walls)}–${Math.max(...brief.walls)} mm · ${D.artTitle(brief)} · ${D.glazeTitle(brief)}`,
   '', `厚度 ${brief.dose} mm · 光泽 ${brief.gloss}% · ${brief.target} ℃`,'试样按预定火候模拟'][step];
  $('brief').hidden=$('insight').hidden=true;$('proposal').hidden=false;$('sample').hidden=false;
  $('amend').value='';$('aiMessage').textContent='';compare(true);
 }
 function borrow(form){
  const amount=+$('mixRatio').value;
  $('mixShape').querySelector('output').textContent=amount+'%';
  present({borrowed:true,source:'馆藏借形',design:D.borrow(model,form,amount/100),reason:`参考「${D.references[form].name}」。保留 ${100-amount}% 的原坯轮廓。`});
 }
 function openReferences(){
  const match=D.closest(model),list=$('specimens');list.replaceChildren();
  for(const [form,item] of Object.entries(D.references)){
   const b=document.createElement('button'),img=new Image();img.src=item.image;img.alt='';b.dataset.form=form;
   b.append(img,item.name);b.onclick=()=>{resetAI();workspace(true);$('referenceBook').close();$('mixRatio').value=75;borrow(form);$('mixRatio').oninput=()=>borrow(form)};
   if(form===match.form){list.prepend(b);b.dataset.match='true'}else list.append(b);
  }
  $('referenceBook').showModal();
 }
 $('closeReference').onclick=()=>$('referenceBook').close();
 function busy(on){
  for(const id of ['consult','mixRatio','refine','adopt','tile','useSample'])$(id).disabled=on;
  if($('reference'))$('reference').disabled=on;
  if($('openPatterns'))$('openPatterns').disabled=on;
  $('inspire').inert=on;$('wish').readOnly=$('amend').readOnly=on;
  if(on)$('proposal').setAttribute('aria-busy','true');else $('proposal').removeAttribute('aria-busy');
  $('consult').querySelector('span').textContent=on?'小青正在创作…':names[step]||'';
  $('refine').textContent=on?'生成中…':$('amend').value.trim()?'再调一版':'重新生成';
 }
 $('amend').oninput=()=>busy(false);
 async function propose(e){
  e.preventDefault();if(request||locked||active||![1,2,3].includes(step))return;
  stopFlow();const input=brief?$('amend'):$('wish'),variation=!!brief&&!input.value.trim();
  if(step===1&&!brief&&!input.value.trim()){$('aiMessage').textContent='先描述你想画的图案。';input.focus();return;}
  const q=input.value.trim()||(variation?'请按原来的构想重新设计一版。':'请根据当前作品自由设计。');
  const job=request=new AbortController();busy(true);$('aiMessage').textContent=step===1?'正在生成图片，可先环视器物。切换工序或编辑会取消预览。':'';
  try{
   const result=await D.plan(q,brief||model,step,job.signal,{history:intent,variation});
   if(job!==request)return;
   if(!variation)intent=intent.length?[intent[0],...intent.slice(1).slice(-2),q]:[q];
   if(step===1)result.design.strokes.at(-1).u=front();present(result);
  }catch(err){if(request===job&&!job.signal.aborted){online(err.code==='invalid'?'live':err.code);$('aiMessage').textContent=err.code?err.message:'暂时无法生成，请重试。';}}
  finally{if(request===job){request=null;busy(false);}}
 }
 $('brief').onsubmit=$('revise').onsubmit=propose;
 $('wish').onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'&&(e.ctrlKey||e.metaKey))$('brief').requestSubmit()};
 $('decline').onclick=()=>{resetAI();refresh();$(step===0?'reference':'wish').focus({preventScroll:true})};
 function adopt(position,finish=false){
  if(!brief||locked||request)return;
  const result=brief;
  if(step===1){const layer=result.strokes.at(-1);delete layer.trial;if(position){layer.u=position.u;layer.v=position.v;}}
  if(finish&&step===3){
   model=result;model.sample=true;model.firedAt=model.target;model.result=G.assess(model,model.target,model.target);go(4,true);return;
  }
  checkpoint();model=result;if(step<=2)clearCoat();if(step===3)stopFire();changed=true;
  workspace(false);selected=step===1?model.strokes.length-1:-1;mode=['shape','select','glaze','fire'][step];
  wheel.set(model,step);drawTools();if(step!==1)wheel.homeView();refresh();$('wish').value='';
  if(finish&&step===2)return startFlow(true);
  send(['器形与壁厚可继续调整','贴花已选中，拖动调整位置','釉色已备好，请亲手淋釉','已调整预定火候'][step]);
 }
 $('adopt').onclick=()=>adopt();$('tile').onclick=()=>adopt();$('useSample').onclick=()=>adopt(null,true);
 function collection(){
  try{
   const items=JSON.parse(localStorage.getItem(storageKey)||'[]');
   return Array.isArray(items)?items.filter(item=>Number.isFinite(item?.angle)&&/^data:image\/jpeg;base64,/.test(item.preview)&&D.isWork(item.model)):[];
  }catch{return []}
 }
 function store(a){try{localStorage.setItem(storageKey,JSON.stringify(a));return true}catch{send('浏览器空间不足，请先下载作品图');return false}}
 function save(){
  if(!model.name){send('请先写下作品题名');$('artName').focus();return;}
  const list=collection(),pic=wheel.image(),mini=document.createElement('canvas');mini.width=340;mini.height=374;mini.getContext('2d').drawImage(pic,0,0,340,374);
  list.unshift({model:clone(model),angle:wheel.angle(),preview:mini.toDataURL('image/jpeg',.86)});
  if(store(list))send('已收入本机作品集');
 }
 function showCollection(){
  const container=$('cards'),list=collection();container.replaceChildren();
  for(const [i,item] of list.entries()){
   const box=document.createElement('figure'),image=new Image();image.src=item.preview;image.alt=item.model.name;
   const name=document.createElement('figcaption');name.textContent=item.model.name;
   const actions=document.createElement('div'),open=document.createElement('button'),remove=document.createElement('button');open.textContent='查看作品';remove.textContent='移除';
   open.onclick=()=>{
    if(locked)return;
    if((changed||step>0)&&open.textContent!=='确认替换当前作品'){
     open.textContent='确认替换当前作品';return;
    }
    stopFire();model=D.restore(clone(item.model));model.archived=true;step=4;wheel.rotate(item.angle);go(4);$('archive').close();
   };
   remove.onclick=()=>{if(remove.textContent!=='确认移除'){remove.textContent='确认移除';return}if(store(list.filter((_,j)=>j!==i)))showCollection()};
   actions.append(open,remove);box.append(image,name,actions);container.append(box);
  }
  if(!list.length)container.textContent='还没有收藏。开窑落款后，作品就能放在这里。';
  if(!$('archive').open)$('archive').showModal();
 }
 $('myWorks').onclick=()=>{if(!locked)showCollection()};$('closeArchive').onclick=()=>$('archive').close();
 // A choice on the fourth pop-up spread supplies a starting point, never a completed step.
 let bookShape='';
 try{
  const draft=JSON.parse(sessionStorage.getItem('porcelain:from-book')||'null');
  sessionStorage.removeItem('porcelain:from-book');
  if(draft&&['梅瓶','玉壶春瓶','海水龙纹瓶'].includes(draft.shape)){
   bookShape=draft.shape;
   Object.assign(model,D.preset(bookShape==='玉壶春瓶'?'玉壶春':bookShape==='海水龙纹瓶'?'天球瓶':'梅瓶'));
   model.ink=draft.colour==='浅青'?54:draft.colour==='青碧'?76:94;
   if(draft.colour==='青碧')model.glaze='影青釉';
   const motif=draft.motif==='海水江崖'?'海水':draft.motif;
   model.motif=motifs.includes(motif)?motif:bookShape==='海水龙纹瓶'?'云龙':'';
  }
 }catch{}
 go(0);
 if(bookShape)send(`从《纸上窑火》带来了${bookShape}的灵感`);
})();
