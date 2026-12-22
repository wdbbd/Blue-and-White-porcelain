/* Shared printing blocks for the spread mechanisms. */
(() => {
'use strict';
const A=window.FolioArt,{path,rect,circle,group,times,photo,lotus,scroll,wave,deep,blue,cream,red,gold}=A;
const guide={
 intro:['昌江行舟','往右拖船靠岸，点亮两岸。点龙珠阁切换昼夜。','左右拖动帆船'],
 process:['开窑见青','上推铜环，也能带动工序纸签。','上推窑门'],
 hall:['灯下观器','点展品升起展托，换一盏灯。','点选藏品'],
 centenary:['特展邀函','点开红信封，向右抽出信纸。','点开信封'],
 studio:['陶轮试色','点一只颜料碟，看看整瓶的青花怎么变。','点颜料碟试色'],
 motifs:['双轴拓印','横拖红绳换纹样，来回擦拓卷心，拓好的花纹会出现在尾页。','横拉红绳移卷'],
 glossary:['拼瓷留印','将左边的瓶肩拖到瓶腹上方，右边的瓶足拖到下方。','拖动瓷片拼合']
};
const pos=(x,y,body)=>group(`translate(${x} ${y})`,body);
const layer=(a,body)=>`<g opacity="${a}">${body}</g>`;
const pair=(w,body)=>body+group(`translate(${w} 0) scale(-1 1)`,body);
const rules=(w,h,c)=>path(`M4 3H${w-4} M4 ${h-3}H${w-4}`,'none',c,1.3);
const fret=(n,c)=>times(n,j=>path(`M${j*16} 1h13v6h-8v-3h5M${j*16} 10h16`,'none',c,1.1));
const foot=(w,h,c=deep)=>rect(0,0,w,h,c,gold)+rules(w,h,gold)+layer(.38,rect(0,0,w,h,'url(#weft)'))+
  pos((w-16*Math.floor(w/16))/2,(h-11)/2,fret(Math.floor(w/16),gold));
const gild=(d,c)=>path(d,c,cream,3)+path(d,'none',gold,1.15);
const ring=(x,y,r,c,w)=>path(`M${x-r} ${y}a${r} ${r} 0 1 1 ${2*r} 0a${r} ${r} 0 1 1 ${-2*r} 0`,'none',c,w);
const pin=(x,y,r=6)=>circle(x,y,r,'#906132',cream)+circle(x,y,r*.78,'#e7b968','#9e6736')+circle(x-1.5,y-2,r*.33,cream);
function hull(){return path('M0 126L36 135L46 122H112L119 135L153 126L138 154L103 171H27Z','#78372b',cream,2.5)+
 path('M8 136L55 145H100L146 136M20 149L55 158H96L134 149','none','#edb15d',3)+path('M83 134V1M88 134V26M12 126L83 5L142 130M26 127L83 16L128 127','none','#714127',1.8)+
 path('M82 2L53 0L65 7L53 13L82 16Z','#af3927',cream,1)+rect(49,121,62,17,'#603822',gold)+times(6,i=>rect(52+i*10,124,6,10,'#ffdd92'))+pin(79,149,7);}
function sail(w,h){const shape=`M${w-1} 1 Q${w*.32} ${h*.17} 2 ${h-10}L${w-1} ${h-2}Z`;
 return gild(shape,'#f7e2b1')+path(shape,'url(#weft)')+times(6,i=>{const t=(i+1)/7;return path(`M${w-2} ${t*h}L${w*(1-t)**1.53+2} ${t*h-5}`,'none','#915338',1.6);})+
 path(`M${w-2} 1V${h-2}L${w*.82} ${h-4}Z`,'#c97942');}
function chimney(){return pair(279,path('M11 252V14H53V252Z','#8d4431',cream,2)+rect(5,11,54,13,'#703526',gold)+times(15,j=>path(`M13 ${32+13*j}H52m-${j%2?12:29} 0v12`,'none','#d38451',1.2)))+
 path('M29 259V164Q37 47 139 36Q243 47 250 164V259Z','#a75935',cream,2)+layer(.55,times(7,i=>path(`M${66-i*5} ${77+i*12}H${214+i*5}`,'none',gold,1.4)))+path('M6 84Q60 90 139 19Q213 88 273 84L252 105H27Z',deep,gold,2)+path('M24 93Q80 85 139 28Q200 88 256 93','none','#cc9864',2);}
function kiln(){const arch='M2 221V167A161 158 0 0 1 324 167V221H237V139A74 73 0 0 0 89 139V221Z';
 return gild(arch,'#994e32')+path(arch,'url(#weft)')+times(23,j=>{
 const a=j*Math.PI/23,b=(j+1)*Math.PI/23,p=(r,t)=>`${163-r*Math.cos(t)},${160-r*Math.sin(t)}`;
 return path(`M${p(157,a)}L${p(157,b)}L${p(125,b)}L${p(125,a)}Z`,['#ae6240','#8e4931','#b26a40','#9f5136'][j%4],'#dda675',1.1);})+
 pair(326,times(4,j=>rect(3,157+16*j,85,15,j%2?'#a65a38':'#92432c','#daa269'))+path('M24 155q1-72 68-100','none','#e5ae73',3))+
 path('M84 220V138A79 78 0 0 1 242 138V220','none','#6d351e',12)+path('M84 220V138A79 78 0 0 1 242 138V220','none','#eda15c',3)+
 rect(127,14,72,32,deep,gold,4)+A.text(163,37,19,'窑 火',cream);}
const shutter=j=>rect(0,0,144,23,j%2?'#293f4a':'#405361','#172837')+path('M3 2H141M4 20H140','none','#9e9275',1.5)+pin(12,9,3)+pin(132,9,3);
const handle=()=>rect(0,0,148,18,'#592b1e',gold,2)+rect(43,0,62,26,red,gold,4)+ring(74,19,14,'#77351c',6)+ring(74,18,14,'#edbd68',4)+pin(74,6,5);
function shutterPrint(){return times(6,j=>pos(0,j*23,shutter(j)))+pos(-2,138,handle());}
function gallery(){return gild('M2 253V71H21Q56 3 115 45Q172-35 229 45Q288 3 323 71H342V253Z','#1b384c')+
 [60,172,284].map((x,i)=>pos(x,0,path(`M-52 252V${i===1?70:95}a52 52 0 0 1 104 0V252Z`,'#0f283e','#c9a163',2)+rect(-12,i===1?28:54,24,6,gold,cream,2))).join('')+times(4,j=>rect(1+j*112,98,7,155,'#3b677d',gold));}
function plinth(y){return rect(8,y,84,67,'#325069',gold)+rect(1,y,98,10,'#d8b478',cream,2)+rect(14,y+14,72,48,'#1a3042','#af8c59')+scroll(50,y+28,.42,'#dbb977');}
const brush=()=>group('translate(5 135) rotate(39)',path('M0 0Q-15-18 -7-40H7Q12-18 0 0Z',cream,deep,1.8)+path('M0 0Q-8-12 -7-21L5-15Z',deep)+rect(-6,-152,12,113,'#883b25',gold,3)+rect(-8,-58,16,19,'#193951',gold)+rect(-7,-154,14,12,'#264564',gold,2)+ring(0,-160,5,'#a47845',2));
function petals(){return group('translate(57 183) rotate(-20)',times(6,j=>group(`rotate(${j*15-37})`,path('M4 0Q-19 -104 15 -169Q61 -86 4 0Z',j%2?'#4a817f':'#6e9f93',cream,2)+path('M5-9L16-158M14-97L7-122M12-65L28-98','none','#b9c7a4',1.7))))+path('M42 228Q43 136 84 88','none',deep,4)+lotus(86,94,1.84,'#315783','#ecdebe');}
function dishRim(){return rect(90,211,68,43,deep,gold)+circle(124,124,123,deep,gold)+photo('lotus',3,3,242,242)+ring(124,124,70.5,gold,2)+path('M116 40H132L124 54Z','#dc942d',deep,1.8);}
function medallion(){return `<clipPath id="core"><circle cx="70" cy="70" r="69.8"/></clipPath><g clip-path="url(#core)">${photo('lotus',-51,-51,242,242)}</g>`+circle(70,70,69,'none','#e9ca88')+pin(70,9,6);}
function arch(){return pair(346,path('M3 276L22 251V110L37 85L52 110V240L89 276Z','#77382a',gold,2)+rect(25,127,25,127,'url(#tiles)',gold,2)+lotus(37,102,.9,red,cream)+rect(33,130,29,7,'#9f6a36',gold)+pin(37,133,9))+ring(173,133,126,'#733629',13)+ring(173,133,131,'#d6b170',1.7)+ring(173,133,121,'#ebc88a',2)+pair(346,path('M57 276L100 239L110 248L91 276Z','#783328',gold,2))+pin(173,7,7);}
window.PorcelainTheatres={guide,hull,sail,chimney,kiln,shutter,shutterPrint,handle,brush,plinth,gallery,dishRim,medallion,arch,foot,pin,ring,layer,pos,pair,petals};
})();
