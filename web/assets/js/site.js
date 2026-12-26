/* 共用馆标、导航和页面工具；栏目顺序与文字统一取自 site.config.js。 */
(function () {
  'use strict';
  const siteRoot = new URL('../../', document.currentScript.src);
  const room = document.body.dataset.page;
  const current = ({book:'home', main:'hall', special:'hall', timeline:'hall'})[room] || room;
  function root() { return siteRoot.href; }
  function buildNav() {
    const cfg = window.SITE;
    if (!cfg || document.getElementById('nav')) return;
    const header = document.createElement('header');
    header.id = 'nav';
    header.className = 'site-header museum-nav';
    const links = cfg.nav.map(item => {
      const label = item.id === 'home' ? '首页 · '+item.text : item.text;
      return `<a href="${new URL(item.href,siteRoot).href}" data-section="${item.id}" aria-label="${label}"${item.id === current ? ' aria-current="page"' : ''}>
        <span>${item.text}</span><small lang="en" aria-hidden="true">${item.en}</small></a>`;
    }).join('');
    const [name, hall] = cfg.name.split('·');
    header.innerHTML = `<div class="header-inner">
      <a class="brand" href="${new URL('index.html',siteRoot).href}" aria-label="${cfg.name} · 返回首页">
        <svg viewBox="0 0 44 44" fill="none" stroke="currentColor" aria-hidden="true">
          <circle cx="22" cy="22" r="20.7"/><circle cx="22" cy="22" r="18.2" stroke-dasharray="1 2.2" stroke-width="1.5"/>
          <path d="M22 6Q25 15 22 22Q19 15 22 6M38 22Q29 25 22 22Q29 19 38 22M22 38Q19 29 22 22Q25 29 22 38M6 22Q15 19 22 22Q15 25 6 22Z" fill="currentColor" stroke-width=".4"/>
          <path d="M12 12Q22 23 32 12Q21 22 32 32Q22 21 12 32Q23 22 12 12Z"/><circle cx="22" cy="22" r="2.8" fill="currentColor"/>
        </svg><span><b>${name}<i>·</i>${hall}</b><small lang="en">${cfg.sub} &nbsp; / &nbsp; Porcelain</small></span>
      </a>
      <nav id="museum-links" aria-label="网站导航">${links}</nav>
      <button type="button" class="museum-toggle" aria-expanded="false" aria-label="展开网站导航" aria-controls="museum-links"><i></i><i></i></button>
    </div>`;
    document.body.prepend(header);
    const toggle=header.querySelector('.museum-toggle');
    function menu(open) {
      if(header.classList.contains('menu-open')===open)return;
      header.classList.toggle('menu-open',open);
      toggle.setAttribute('aria-expanded',String(open));
      toggle.setAttribute('aria-label',open?'收起网站导航':'展开网站导航');
    }
    toggle.addEventListener('click',()=>menu(!header.classList.contains('menu-open')));
    header.querySelector('nav').addEventListener('click',()=>menu(false));
    document.addEventListener('pointerdown',e=>{if(header.classList.contains('menu-open')&&!header.contains(e.target))menu(false);});
    document.addEventListener('focusin',e=>{if(!header.contains(e.target))menu(false);});
    document.addEventListener('keydown',e=>{
      if(e.key==='Escape'&&header.classList.contains('menu-open')){menu(false);toggle.focus();e.stopPropagation();}
    },true);
    matchMedia('(max-width: 920px)').addEventListener('change',()=>menu(false));
  }
  buildNav();
  // Only the long-form archive and craft pages need the footer, reveals and lightbox.
  if(room!=='library'&&room!=='gallery')return;

  /* ---------------- 页脚 ---------------- */
  function buildFoot() {
    var cfg = window.SITE; if (!cfg) return;
    var html =
      '<footer class="foot"><div class="wrap foot-in">' +
        '<div>' +
          '<div class="foot-t">' + cfg.foot.line1 + '</div>' +
          '<div class="foot-s">' + cfg.foot.line2 + '</div>' +
        '</div>' +
        '<div class="foot-s">' + cfg.tagline + '</div>' +
      '</div></footer>';
    document.body.insertAdjacentHTML('beforeend', html);
  }

  /* ---------------- 滚动时导航栏状态 ---------------- */
  function navScroll() {
    var n = document.getElementById('nav');
    if (!n) return;
    var last = 0;
    function onScroll() {
      var y = window.scrollY;
      n.classList.toggle('solid', y > 40);
      n.classList.toggle('hidden', y > last && y > 260);
      last = y;
    }
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------------- 滚动入场动画 ---------------- */
  function reveal() {
    var els = document.querySelectorAll('.reveal');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach(function (e) { e.classList.add('in'); }); return;
    }
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en, i) {
        if (en.isIntersecting) {
          var d = parseFloat(en.target.dataset.delay || (i * 70));
          setTimeout(function () { en.target.classList.add('in'); }, d);
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    els.forEach(function (e) { io.observe(e); });
  }

  /* ---------------- 图片灯箱 ---------------- */
  function lightbox() {
    var box = document.createElement('div');
    box.className = 'lb';
    box.innerHTML = '<img alt=""><div class="lb-cap"></div>';
    document.body.appendChild(box);
    var im = box.querySelector('img'), cap = box.querySelector('.lb-cap');

    window.openLB = function (src, text) {
      im.src = src; cap.textContent = text || '';
      box.classList.add('on');
      document.body.style.overflow = 'hidden';
    };
    box.addEventListener('click', function () {
      box.classList.remove('on');
      document.body.style.overflow = '';
      setTimeout(function () { im.src = ''; }, 250);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && box.classList.contains('on')) box.click();
    });
  }

  /* ---------------- 工具 ---------------- */
  window.$ = function (s, r) { return (r || document).querySelector(s); };
  window.$$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  window.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  window.ROOT = root;

  /* ---------------- 启动 ---------------- */
  function boot() { buildFoot(); navScroll(); reveal(); lightbox(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();