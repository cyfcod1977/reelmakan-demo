/* ReelMakan demo — recipe engine: turns a Video Recipe + the shop's details into a personalised
   filming script. Shared by order.html and recipe.html. Data: recipes-data.js. Schema: docs/spec.md */
(function () {
  const DATA = window.RM_RECIPES || { goals: {}, formats: {}, list: [] };
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const bi = (en, zh) => RM.bi(en, zh);

  // shown when the owner hasn't filled a field yet: [en, zh]
  const DEF = {
    name: ['our shop', '我们店'], dish: ['our signature dish', '招牌菜'], price: ['S$—', 'S$—'],
    dish2: ['', ''], price2: ['', ''], dish3: ['', ''], price3: ['', ''],
    addr: ['our shop', '我们店'], area: ['Singapore', '新加坡'], hours: ['', ''], years: ['many', '很多'],
    selling: ['Made fresh every morning', '每天早上现做'], promo: ['', ''], date: ['this week', '本周']
  };
  const NEEDS = { dish2: 'dish2', dish3: 'dish3', promo: 'promo', selling: 'selling', years: 'years', date: 'date' };
  const MAX_SHOTS = { 20: 5, 30: 7, 40: 9, 60: 11 };

  const clean = s => s.replace(/(\s*·\s*)+$/, '').replace(/^(\s*·\s*)+/, '').replace(/·\s*·/g, '·').replace(/\s{2,}/g, ' ').trim();

  /** Normalise raw form values into the placeholder map (unescaped). */
  function shop(raw) {
    const r = raw || {};
    const t = k => String(r[k] ?? '').trim();
    const addr = t('addr') || t('address');
    return {
      name: t('name'), dish: t('dish'), price: t('price'), dish2: t('dish2'), price2: t('price2'),
      dish3: t('dish3'), price3: t('price3'), addr, area: addr ? addr.split(/[#,，]/)[0].trim() : '',
      hours: t('hours'), years: t('years'), selling: t('selling'), promo: t('promo'), date: t('date')
    };
  }

  /** Replace {placeholders}; values are HTML-escaped. lang: 'en' | 'zh' (default text language). */
  // Chinese text: put a space where an inserted Latin word/number meets a Chinese character ("Rohani 祝大家")
  const CJK = '\u3400-\u9fff';
  const space = s => s.replace(new RegExp(`([A-Za-z0-9%)])([${CJK}])`, 'g'), '$1 $2').replace(new RegExp(`([${CJK}])([A-Za-z0-9(])`, 'g'), '$1 $2');
  function fill(str, d, lang) {
    const li = lang === 'zh' ? 1 : 0;
    const out = clean(String(str ?? '').replace(/\{(\w+)\}/g, (m, k) => {
      const v = d && d[k];
      if (v) return esc(v);
      return DEF[k] ? esc(DEF[k][li]) : m;
    }));
    return li ? space(out) : out;
  }
  const fillBi = (o, d) => o ? { en: fill(o.en, d, 'en'), zh: fill(o.zh, d, 'zh') } : null;

  function get(id) { return DATA.list.find(r => r.id === id) || null; }
  function ownerOn(recipe, want) { return recipe.owner === 'required' ? true : recipe.owner === 'none' ? false : !!want; }

  /** Build the shot list for this shop: drop shots whose info is missing, trim optional ones to fit, time them. */
  function build(recipe, rawShop, opts = {}) {
    const d = shop(rawShop);
    const length = Number(opts.length || recipe.length || 30);
    const hook = recipe.hooks[(opts.hookIndex || 0) % recipe.hooks.length];
    const on = ownerOn(recipe, opts.ownerOn);
    let list = recipe.shots.filter(s => !s.needs || d[NEEDS[s.needs]]);
    const max = MAX_SHOTS[length] || 7;
    for (let i = list.length - 1; i >= 0 && list.length > max; i--) if (list[i].optional) list.splice(i, 1);
    const sum = list.reduce((a, s) => a + s.sec, 0);
    let t = 0;
    const shots = list.map((s, i) => {
      const sec = i === list.length - 1 ? Math.max(2, length - t) : Math.max(2, Math.round(s.sec * length / sum));
      const sub = s.sub === 'HOOK' ? fillBi(hook, d) : fillBi(s.sub, d);
      const r = { key: s.key, from: t, to: t + sec, film: fillBi(s.film, d), sub, isHook: s.sub === 'HOOK',
        line: on && s.line ? { en: fill(s.line.en, d, 'en'), zh: fill(s.line.zh, d, 'zh'), sg: fill(s.line.sg, d, 'en') } : null };
      t += sec;
      return r;
    });
    return { hook: fillBi(hook, d), shots, ownerOn: on, length, d };
  }

  const ts = s => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const SPEAK = { en: 'English', zh: '华语', sg: 'Singlish' };

  /** Script table (cards on mobile). opts: { speak: 'en'|'zh'|'sg', subs: 'bi'|'en'|'zh' } */
  function scriptHTML(recipe, built, opts = {}) {
    const speak = opts.speak || 'en';
    const subs = opts.subs || 'bi';
    const subHTML = s => {
      if (!s) return '';
      if (s.en === s.zh || subs === 'en') return `<span>${s.en}</span>`;
      if (subs === 'zh') return `<span>${s.zh}</span>`;
      return `<span>${s.en}</span><span class="sub-en">${s.zh}</span>`;
    };
    const shots = built.shots;
    return `
      <div class="script-meta">
        <span class="pill red">${bi(esc(recipe.title.en), esc(recipe.title.zh))}</span>
        <span class="pill">${built.length}s · ${shots.length} ${bi('shots', '个镜头')}</span>
        <span class="pill yellow">${bi('Hook: ' + built.hook.en, '钩子：' + built.hook.zh)}</span>
        ${built.ownerOn ? `<span class="pill green">${bi('On camera', '出镜')} · ${SPEAK[speak]}</span>` : ''}
      </div>
      <table class="script">
        <thead><tr><th>${bi('TIME', '时间')}</th><th>${bi('WHAT TO FILM', '拍什么')}</th><th>${bi('ON-SCREEN TEXT', '画面字幕')}</th>${built.ownerOn ? `<th>${bi('SAY THIS', '台词')}</th>` : ''}</tr></thead>
        <tbody>${shots.map(s => `<tr${s.isHook ? ' class="is-hook"' : ''}>
          <td>${ts(s.from)}–${ts(s.to)}</td>
          <td data-label="${RM.t('Film', '拍')}">${bi(s.film.en, s.film.zh)}</td>
          <td data-label="${RM.t('Text', '字幕')}">${subHTML(s.sub)}</td>
          ${built.ownerOn ? (s.line ? `<td data-label="${RM.t('Say', '台词')}">“${s.line[speak]}”</td>` : '<td class="m-hide"><span class="muted">—</span></td>') : ''}
        </tr>`).join('')}</tbody>
      </table>`;
  }

  /** Everything around the script: cover, caption, hashtags, timing, pitfalls, editing tips. */
  function extrasHTML(recipe, d, opts = {}) {
    const s = shop(d);
    const list = arr => `<ul class="tips">${arr.map(x => `<li>${bi(esc(x.en), esc(x.zh))}</li>`).join('')}</ul>`;
    const cap = fillBi(recipe.caption, s);
    const tags = recipe.hashtags.map(esc).join(' ');
    return `
      <div class="extras">
        <div class="ex"><h4>${bi('Cover text', '封面大字')}</h4><p class="cover-text">${bi(fill(recipe.cover.en, s, 'en'), fill(recipe.cover.zh, s, 'zh'))}</p></div>
        <div class="ex"><h4>${bi('Caption & hashtags', '发布文案和标签')} <button type="button" class="copy-btn" data-copy>${bi('Copy', '复制')}</button></h4>
          <p class="caption-text" data-copy-src>${bi(cap.en, cap.zh)}<br><span class="muted">${tags}</span></p></div>
        <div class="ex"><h4>${bi('When to post', '什么时候发')}</h4><p>${bi(esc(recipe.when.en), esc(recipe.when.zh))}</p></div>
        <div class="ex"><h4>${bi('Avoid these', '避坑')}</h4>${list(recipe.pitfalls)}</div>
        ${opts.tips === false ? '' : `<div class="ex ex-edit"><h4>${bi('If you edit it yourself', '如果你自己剪')}</h4>${list(recipe.editTips)}</div>`}
      </div>`;
  }

  // copy buttons (event delegation, works for any rendered extras block)
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-copy]');
    if (!b) return;
    const src = b.closest('.ex').querySelector('[data-copy-src]');
    const text = [...src.querySelectorAll(RM.lang === 'zh' ? '.zh, .muted' : '.en, .muted')].map(x => x.textContent).join('\n');
    (navigator.clipboard ? navigator.clipboard.writeText(text) : Promise.reject()).then(
      () => RM.toast(RM.t('Copied', '已复制')), () => RM.toast(RM.t('Long-press to copy', '请长按文字复制')));
  });

  function previewVideo(recipe) {
    return { handle: '@' + recipe.id.replace(/-/g, '.') + '.sg', scenes: recipe.preview };
  }

  const pct = n => Math.round(n * 100) + '%';
  const k = n => n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, '') + 'k' : String(n);

  /** "For Malay / halal" note on festival recipes (cuisine is separate from the SSIC format). */
  function cuisineHTML(r) {
    if (!r.cuisines || !r.cuisines.length) return '';
    const c = r.cuisines.map(k => DATA.cuisines[k]).filter(Boolean);
    return `<span class="cuisine">${bi('For ' + c.map(x => x.en).join(' / '), '适合' + c.map(x => x.zh).join(' / '))}</span>`;
  }

  /** Library card. */
  function cardHTML(r) {
    const g = DATA.goals[r.goal] || { en: r.goal, zh: r.goal };
    const own = { none: bi('No one on camera', '不用出镜'), optional: bi('On camera optional', '出镜可选'), required: bi('Owner on camera', '老板出镜') }[r.owner];
    return `<a class="rcard" href="recipe.html?id=${encodeURIComponent(r.id)}">
      <div class="rcard-top"><span class="tag ${r.goal === 'festive' ? 'red' : r.goal === 'proof' ? 'yellow' : ''}">${bi(g.en, g.zh)}</span><span class="rcard-len">${r.length}s</span></div>
      <h3>${bi(esc(r.title.en), esc(r.title.zh))}</h3>
      <p>${bi(esc(r.pitch.en), esc(r.pitch.zh))}</p>
      <div class="rcard-meta"><span>${bi(`Film in ${r.filmMin} min`, `拍 ${r.filmMin} 分钟`)}</span><span>${own}</span>${cuisineHTML(r)}</div>
      <div class="rcard-stats"><span><b>${pct(r.stats.completion)}</b>${bi('avg. completion', '平均完播率')}</span><span><b>${r.stats.videos}</b>${bi('videos made', '已用条数')}</span></div>
    </a>`;
  }

  RM.recipes = {
    data: DATA, list: () => DATA.list, get, shop, fill, build, scriptHTML, extrasHTML, previewVideo, cardHTML, cuisineHTML, ownerOn,
    title: id => { const r = get(id); return r ? r.title : null; }, pct, k, esc
  };
})();
