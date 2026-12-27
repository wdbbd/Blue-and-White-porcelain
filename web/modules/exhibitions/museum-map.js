/* floor-plan.png: north up, 5 px per metre, origin at (70,720). The miniature
   uses the same projection with a crop to the seven public rooms. */
'use strict';
window.MuseumMap = function ({jump, views, release}) {
  const $ = id => document.getElementById(id);
  const dialog = $('planDialog'), image = $('planImage'), scroll = $('planScroll');
  const mini = $('miniPin'), full = $('fullPin'), scale = $('planScale');
  const zones = [ // [view, left, top, width, height] in the original PNG
    ['centenary',342,80,256,200], ['corridor',342,280,256,40], ['hall',342,320,256,320],
    ['ming',70,280,272,240], ['tsy',70,520,272,120], ['modern',598,280,272,96],
    ['republic',598,376,272,88], ['qing',598,464,272,176],
  ];
  for (const [id, left, top, width, height] of zones) {
    const button = document.createElement('button');
    button.type = 'button'; button.dataset.destination = id;
    button.title = '前往' + views[id][0]; button.setAttribute('aria-label',button.title);
    Object.assign(button.style, {left:left/940*100+'%', top:top/880*100+'%', width:width/940*100+'%', height:height/880*100+'%'});
    button.onclick = () => { dialog.close(); jump(id); };
    image.append(button);
  }
  function locate(pin, u, v, yaw) {
    pin.style.left = u*100+'%'; pin.style.top = v*100+'%';
    pin.style.transform = `translate(-50%,-50%) rotate(${-yaw}rad)`;
  }
  let px, py, heading, place;
  function update(x, y, yaw, room) {
    if (x === px && y === py && yaw === heading && room === place) return;
    px = x; py = y; heading = yaw; place = room;
    const u = 70 + 5*x, v = 720 - 5*y;
    locate(mini, (u-60)/820, (v-70)/580, yaw);
    locate(full, u/940, v/880, yaw);
    const name = views[room === 'hall' && y >= 80 ? 'corridor' : room][0];
    if ($('zone').textContent !== name) $('zone').textContent = name;
  }
  function setScale(zoomed) {
    image.classList.toggle('actual-size',zoomed);
    scale.textContent = zoomed ? '适应窗口' : '查看原图';
    scroll.scrollLeft = zoomed ? full.offsetLeft - scroll.clientWidth/2 : 0;
    scroll.scrollTop = zoomed ? full.offsetTop - scroll.clientHeight/2 : 0;
  }
  function toggle() {
    if (dialog.open) {dialog.close(); return;}
    if (!place || document.querySelector('dialog[open]') || !$('loading').hidden) return;
    release();
    const direction = ['北','东北','东','东南','南','西南','西','西北'][(Math.round(-heading*4/Math.PI)%8+8)%8];
    $('planLocation').textContent = $('zone').textContent + ' · 朝' + direction;
    dialog.showModal(); setScale(false);
  }
  $('openPlan').onclick = toggle;
  $('planClose').onclick = () => dialog.close();
  scale.onclick = () => setScale(!image.classList.contains('actual-size'));
  dialog.onclick = e => {if (e.target === dialog) dialog.close();};
  window.addEventListener('keydown',e => {
    if (e.defaultPrevented || e.repeat || e.ctrlKey || e.altKey || e.metaKey || e.key.toLowerCase() !== 'm') return;
    if (e.target.closest('input,textarea,select,[contenteditable=true],#xq-panel,#qing-map')) return;
    e.preventDefault(); toggle();
  });
  return update;
};
