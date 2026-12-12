/* ReelMakan demo — shared behaviour: language toggle, mock video players, toast */
(function () {
  const KEY = 'reelmakan-lang';
  const params = new URLSearchParams(location.search);
  let lang = params.get('lang') || localStorage.getItem(KEY) || (/^zh/i.test(navigator.language || '') ? 'zh' : 'en');

  const forced = document.body && document.body.dataset.forceLang;
  if (forced) lang = forced;

  /* presenter mode: operator-only entrances (guide, dashboard) stay hidden from clients.
     Turned on by opening demo.html / admin.html or any page with ?presenter=1; ?presenter=0 turns it off. */
  const PKEY = 'reelmakan-presenter';
  const page = location.pathname.split('/').pop();
  if (params.get('presenter') === '0') localStorage.removeItem(PKEY);
  else if (params.get('presenter') === '1' || page === 'demo.html' || page === 'admin.html') localStorage.setItem(PKEY, '1');
  const presenter = localStorage.getItem(PKEY) === '1';
  if (presenter) document.body.classList.add('presenter');

  function applyLang(l) {
    lang = l === 'zh' ? 'zh' : 'en';
    if (!forced) localStorage.setItem(KEY, lang);
    document.body.classList.remove('lang-en', 'lang-zh');
    document.body.classList.add('lang-' + lang);
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.querySelectorAll('.lang-toggle button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
    applyPlaceholders();
    document.dispatchEvent(new CustomEvent('langchange', { detail: lang }));
  }
  function applyPlaceholders() {
    document.querySelectorAll('[data-ph-en]').forEach(el => {
      el.placeholder = lang === 'zh' ? el.dataset.phZh : el.dataset.phEn;
    });
  }

  window.RM = {
    get lang() { return lang; },
    presenter,
    t(en, zh) { return lang === 'zh' ? zh : en; },
    /* returns markup containing both languages; CSS shows the active one */
    bi(en, zh) { return `<span class="en">${en}</span><span class="zh">${zh}</span>`; },
    toast(msg) {
      let el = document.querySelector('.toast');
      if (!el) { el = document.createElement('div'); el.className = 'toast'; document.body.appendChild(el); }
      el.textContent = msg;
      el.classList.add('show');
      clearTimeout(el._t);
      el._t = setTimeout(() => el.classList.remove('show'), 2400);
    },
    money(n) { return 'S$' + Number(n).toLocaleString('en-SG', { maximumFractionDigits: 0 }); },
    /* mock phone video from a custom { handle, scenes } object (used by recipe previews) */
    player(el, video) { buildPlayer(el, video); },
    applyPlaceholders() { applyPlaceholders(); }
  };

  /* ---------- mock vertical videos (pure CSS illustrations) ---------- */
  const art = {
    hook: (food, bg) => `<div class="bg ${bg}"></div><div class="${food}"><div class="plate"></div></div><div class="steam"><i></i><i></i><i></i></div>`,
    dish: (food, bg) => `<div class="bg ${bg}"></div><div class="${food}"><div class="plate"></div></div>`,
    boss: (_f, bg, apron) => `<div class="bg ${bg}"></div><div class="person" style="--apron:${apron || '#f2efe9'}"></div><div class="flame"></div><div class="wok"></div>`,
    sign: (_f, bg, _a, name) => `<div class="bg ${bg}"></div><div class="sign">${name}</div>`,
    map: () => `<div class="grid-map"></div><div class="map-pin"></div>`
  };

  const VIDEOS = {
    hero: { handle: '@ahhuat.claypot', scenes: [
      { a: 'hook', food: 'food-rice', bg: 'bg-warm', pos: 'top', hook: true,
        zh: '1点前就卖光的<br>S$5 瓦煲饭', en: 'This S$5 claypot rice sells out by 1pm' },
      { a: 'boss', bg: 'bg-red', pos: 'top', zh: '老板每天5点开始备料', en: 'Boss starts prepping at 5am, every day' },
      { a: 'dish', food: 'food-rice', bg: 'bg-wood', pos: 'bottom', zh: '腊肠 + 咸鱼，锅巴一定要刮！', en: 'Lup cheong + salted fish. Scrape the crust!' },
      { a: 'map', pos: 'bottom', dark: true, zh: '红山熟食中心 #01-12', en: 'Bukit Merah Food Centre #01-12 · 11am–2pm' }
    ]},
    template: { handle: '@prawnmee.hougang', scenes: [
      { a: 'hook', food: 'food-noodle', bg: 'bg-warm', pos: 'top', hook: true, zh: '熬了8小时的虾汤', en: 'Prawn broth simmered for 8 hours' },
      { a: 'dish', food: 'food-noodle', bg: 'bg-wood', pos: 'bottom', zh: '大虾面 S$8', en: 'Jumbo prawn mee · S$8' },
      { a: 'map', pos: 'bottom', dark: true, zh: '后港 Blk 682', en: 'Hougang Blk 682 · closed Tue' }
    ]},
    owner: { handle: '@unclelim.zichar', scenes: [
      { a: 'boss', bg: 'bg-red', apron: '#2f5f8f', pos: 'top', hook: true, zh: '煮炒30年，<br>这道最拿手', en: '30 years of zi char. This is my best dish.' },
      { a: 'dish', food: 'food-rice', bg: 'bg-wood', pos: 'bottom', zh: '招牌虾酱鸡', en: 'Signature har cheong gai' },
      { a: 'sign', bg: 'bg-red', pos: 'bottom', name: '林记煮炒', zh: '晚上5点开到11点', en: 'Open 5pm – 11pm' }
    ]},
    launch: { handle: '@kopi.and.co', scenes: [
      { a: 'sign', bg: 'bg-green', pos: 'bottom', name: 'NEW 新品', hook: true, zh: '斑斓咖椰吐司来了', en: 'Pandan kaya toast is here' },
      { a: 'dish', food: 'food-kaya', bg: 'bg-wood', pos: 'bottom', zh: '牛油要厚！S$4.2', en: 'Extra thick butter · S$4.2' },
      { a: 'dish', food: 'food-kaya', bg: 'bg-green', pos: 'top', zh: '本周买一送一', en: '1-for-1 this week only' }
    ]},
    festive: { handle: '@seafood.paradise.sg', scenes: [
      { a: 'sign', bg: 'bg-red', pos: 'bottom', name: '新年团圆饭', hook: true, zh: '年夜饭预订开始', en: 'CNY reunion dinner — bookings open' },
      { a: 'hook', food: 'food-crab', bg: 'bg-red', pos: 'bottom', zh: '辣椒螃蟹套餐 8人份', en: 'Chilli crab set for 8' },
      { a: 'map', pos: 'bottom', dark: true, zh: 'WhatsApp 订位', en: 'Book via WhatsApp' }
    ]}
  };

  function buildPlayer(el, custom) {
    const v = custom || VIDEOS[el.dataset.video];
    if (!v) return;
    if (el._timer) clearInterval(el._timer);
    const dur = Number(el.dataset.dur || 2600);
    const screen = document.createElement('div');
    screen.className = 'screen';
    const prog = v.scenes.map(() => '<i><b></b></i>').join('');
    screen.innerHTML = `<div class="progress" style="--dur:${dur}ms">${prog}</div>` +
      v.scenes.map(s => {
        const body = art[s.a](s.food, s.bg, s.apron, s.name);
        const zh = s.hook ? `<span class="hook-box">${s.zh}</span>` : s.zh;
        const style = s.dark ? ' style="color:#1d1a16;text-shadow:none"' : '';
        return `<div class="scene">${body}<div class="cap ${s.pos}"${style}><span class="c-zh">${zh}</span><span class="c-en">${s.en}</span></div></div>`;
      }).join('') +
      `<div class="ui-side"><i></i><i></i><i></i></div><div class="ui-handle">${v.handle}</div>` +
      (el.dataset.watermark ? '<div class="watermark">PREVIEW</div>' : '');
    el.innerHTML = '';
    el.appendChild(screen);

    const scenes = screen.querySelectorAll('.scene');
    const bars = screen.querySelectorAll('.progress i');
    let i = 0;
    function show(n) {
      scenes.forEach((s, k) => s.classList.toggle('on', k === n));
      bars.forEach((b, k) => {
        b.classList.remove('now', 'done');
        if (k < n) b.classList.add('done');
        if (k === n) { void b.offsetWidth; b.classList.add('now'); }
      });
      el.dispatchEvent(new CustomEvent('scene', { detail: { index: n, total: scenes.length } }));
    }
    show(0);
    el._timer = setInterval(() => { i = (i + 1) % scenes.length; show(i); }, dur);
    el.seek = n => { i = n % scenes.length; show(i); clearInterval(el._timer); el._timer = setInterval(() => { i = (i + 1) % scenes.length; show(i); }, dur); };
  }

  document.addEventListener('DOMContentLoaded', () => {
    applyLang(lang);
    document.querySelectorAll('.lang-toggle button').forEach(b => b.addEventListener('click', () => applyLang(b.dataset.lang)));
    document.querySelectorAll('.phone[data-video]').forEach(el => buildPlayer(el));
    const here = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-links a').forEach(a => {
      if (a.getAttribute('href') === here) a.classList.add('active');
    });

    /* mobile menu: hamburger toggles the nav links as a drop-down panel */
    const nav = document.querySelector('.site-header .nav');
    const links = nav && nav.querySelector('.nav-links');
    if (links) {
      if (presenter) {
        const extra = document.createElement('div');
        extra.className = 'menu-extra';
        extra.innerHTML = `<a href="demo.html">${RM.bi('Demo guide', '演示导览')}</a>`;
        links.appendChild(extra);
      }
      const btn = document.createElement('button');
      btn.className = 'menu-btn';
      btn.setAttribute('aria-label', 'Menu');
      btn.innerHTML = '<i></i><i></i><i></i>';
      nav.appendChild(btn);
      btn.addEventListener('click', () => document.body.classList.toggle('menu-open'));
      links.addEventListener('click', e => { if (e.target.closest('a')) document.body.classList.remove('menu-open'); });
    }

    /* offline cache + "add to home screen" (needs https or localhost) */
    if ('serviceWorker' in navigator && window.isSecureContext && location.protocol !== 'file:') {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
  });
})();
