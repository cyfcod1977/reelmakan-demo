/* ReelMakan demo — recipe detail: live, personalised filming script from one Video Recipe */
(function () {
  const $ = s => document.querySelector(s);
  const bi = (en, zh) => RM.bi(en, zh);
  const R = RM.recipes;
  const esc = R.esc;
  const q = new URLSearchParams(location.search);
  const r = R.get(q.get('id')) || R.list()[0];
  const { goals, formats } = R.data;
  const STORE = 'reelmakan-shop';

  /* ---------- sample shops (so the script looks real before typing) ---------- */
  const SAMPLES = {
    base: {
      en: { name: 'Ah Huat Claypot Rice', dish: 'Claypot chicken rice', price: 'S$5', dish2: 'Lup cheong add-on', price2: 'S$1.5', dish3: 'Herbal soup', price3: 'S$3', addr: 'Bukit Merah Food Centre #01-12', hours: '11am–2pm, closed Mon', years: '20', selling: 'We still cook every pot over charcoal', promo: '1-for-1 opening week', date: '31 Jan' },
      zh: { name: '亚发瓦煲饭', dish: '瓦煲鸡饭', price: 'S$5', dish2: '加腊肠', price2: 'S$1.5', dish3: '药材汤', price3: 'S$3', addr: '红山熟食中心 #01-12', hours: '11am–2pm，周一休息', years: '20', selling: '每一煲都还是用炭火煮的', promo: '开业首周买一送一', date: '1 月 31 日' }
    },
    halal: {
      en: { name: 'Rohani Nasi Padang', dish: 'Beef rendang set', price: 'S$7.5', dish2: 'Ketupat (5 pcs)', price2: 'S$4', dish3: 'Kuih platter', price3: 'S$12', addr: 'Geylang Serai Market #02-118', hours: '7am–3pm', years: '18', selling: 'Rendang slow-cooked for 6 hours, my mother\'s recipe', promo: 'Raya bundle for 6 at S$68', date: '5 Mar' },
      zh: { name: 'Rohani 巴东饭', dish: '仁当牛肉套餐', price: 'S$7.5', dish2: '马来粽（5 个）', price2: 'S$4', dish3: '娘惹糕拼盘', price3: 'S$12', addr: '芽笼士乃巴刹 #02-118', hours: '7am–3pm', years: '18', selling: '仁当慢煮 6 小时，是我妈妈的做法', promo: '开斋节 6 人套餐 S$68', date: '3 月 5 日' }
    },
    indian: {
      en: { name: 'Anand Banana Leaf', dish: 'Banana leaf set', price: 'S$9.9', dish2: 'Murukku tin', price2: 'S$15', dish3: 'Mutton varuval', price3: 'S$8', addr: 'Race Course Road #01-05', hours: '11am–10pm', years: '25', selling: 'Spices ground fresh every morning', promo: 'Pre-order festive sweets box by 20 Oct', date: '20 Oct' },
      zh: { name: 'Anand 蕉叶饭', dish: '蕉叶饭套餐', price: 'S$9.9', dish2: '印度脆饼（罐）', price2: 'S$15', dish3: '干咖喱羊肉', price3: 'S$8', addr: '跑马场路 #01-05', hours: '11am–10pm', years: '25', selling: '香料每天早上现磨', promo: '10 月 20 日前预订节日甜点礼盒', date: '10 月 20 日' }
    },
    bakery: {
      en: { name: 'Sweet Spot Bakery', dish: 'Snow-skin mooncake box (4)', price: 'S$58', dish2: 'Baked lotus mooncake', price2: 'S$14', dish3: 'Pandan chiffon', price3: 'S$12', addr: 'Tiong Bahru Plaza #01-30', hours: '9am–8pm', years: '12', selling: 'Lotus paste made in-house, less sugar', promo: 'Early-bird 20% off', date: '31 Aug' },
      zh: { name: 'Sweet Spot 面包坊', dish: '冰皮月饼礼盒（4 个）', price: 'S$58', dish2: '莲蓉烘皮月饼', price2: 'S$14', dish3: '班兰戚风蛋糕', price3: 'S$12', addr: '中峇鲁广场 #01-30', hours: '9am–8pm', years: '12', selling: '莲蓉自己炒，少糖', promo: '早鸟 8 折', date: '8 月 31 日' }
    }
  };
  const kind = { raya: 'halal', deepavali: 'indian', mooncake: 'bakery' }[r.id] || 'base';
  const sample = () => ({ ...SAMPLES[kind][RM.lang === 'zh' ? 'zh' : 'en'] });

  /* ---------- which fields this recipe uses ---------- */
  const FIELDS = [
    ['name', 'Shop name', '店名'], ['dish', 'Main dish', '主推菜'], ['price', 'Price', '价格'],
    ['dish2', '2nd dish', '第二道菜'], ['price2', 'Price', '价格'], ['dish3', '3rd dish', '第三道菜'], ['price3', 'Price', '价格'],
    ['addr', 'Address', '地址'], ['hours', 'Opening hours', '营业时间'], ['years', 'Years in business', '开店几年'],
    ['selling', 'What makes you special (one line)', '你家最特别的（一句话）'], ['promo', 'Offer', '优惠'], ['date', 'Date (opening / deadline / move)', '日期（开业 / 截止 / 搬迁）']
  ];
  const used = new Set((JSON.stringify(r).match(/\{(\w+)\}/g) || []).map(s => s.slice(1, -1)));
  if (used.has('area')) used.add('addr');
  ['name', 'dish', 'price', 'addr'].forEach(k => used.add(k));
  if (used.has('dish2')) used.add('price2');
  if (used.has('dish3')) used.add('price3');

  let shop;
  try { shop = JSON.parse(sessionStorage.getItem(STORE) || 'null'); } catch (e) { shop = null; }
  if (!shop || !shop.name) shop = sample();

  const opt = {
    length: r.length,
    ownerOn: r.owner !== 'none',
    speak: RM.lang === 'zh' ? 'zh' : 'en',
    subs: 'bi',
    hookIndex: r.stats.bestHook || 0
  };

  /* ---------- static parts ---------- */
  function renderHead() {
    const g = goals[r.goal];
    document.title = `${RM.t(r.title.en, r.title.zh)} — ReelMakan`;
    $('#crumbGoal').innerHTML = bi(g.en, g.zh);
    $('#crumbGoal').href = 'library.html?goal=' + r.goal;
    $('#rTitle').innerHTML = bi(esc(r.title.en), esc(r.title.zh));
    $('#rPitch').innerHTML = bi(esc(r.pitch.en), esc(r.pitch.zh));
    const own = { none: bi('No one on camera', '不用出镜'), optional: bi('On camera optional', '出镜可选'), required: bi('Owner on camera', '老板出镜') }[r.owner];
    const lvl = ['', bi('Easy', '简单'), bi('Medium', '中等'), bi('Needs practice', '要练一下')][r.level] || '';
    $('#rChips').innerHTML = [
      `<span class="pill red">${bi(g.en, g.zh)}</span>`,
      `<span class="pill">${r.length}s</span>`,
      `<span class="pill">${bi(`Film in ~${r.filmMin} min`, `拍约 ${r.filmMin} 分钟`)}</span>`,
      `<span class="pill">${own}</span>`,
      `<span class="pill">${lvl}</span>`
    ].join('') + R.cuisineHTML(r).replace('class="cuisine"', 'class="pill yellow"') +
      `<div class="r-formats">${bi('Works for: ', '适合业态：')}${r.formats.map(f => `<a href="library.html?format=${f}">${bi(formats[f].en, formats[f].zh)}</a>`).join('<span class="sep">·</span>')}</div>`;
    const s = r.stats;
    $('#rStats').innerHTML = `
      <div class="r-stat"><b>${s.videos}</b><span>${bi('videos made with it', '条视频用过这套脚本')}</span></div>
      <div class="r-stat"><b>${R.pct(s.completion)}</b><span>${bi('average completion', '平均完播率')}</span></div>
      <div class="r-stat"><b>${R.k(s.avgViews)}</b><span>${bi('average views', '平均播放')}</span></div>
      <p class="small muted" style="margin:8px 0 0">${bi('Sample data for this demo.', '演示用示例数据。')}</p>`;
    RM.player($('#rPreview'), R.previewVideo(r));
    const qs = `recipe=${encodeURIComponent(r.id)}`;
    $('#buyScript').href = $('#mBuyScript').href = `order.html?plan=script&${qs}`;
    $('#buyEdit').href = $('#mBuyEdit').href = `order.html?plan=trial&${qs}`;
  }

  function renderFields() {
    $('#rFields').innerHTML = FIELDS.filter(f => used.has(f[0])).map(([k, en, zh]) => {
      const ex = SAMPLES[kind];
      const wide = ['name', 'addr', 'selling', 'promo', 'hours', 'dish', 'dish2', 'dish3'].includes(k);
      return `<label class="r-field ${wide ? 'wide' : ''} f-${k}"><span>${bi(en, zh)}</span>
        <input type="text" name="${k}" value="${esc(shop[k] || '')}" data-ph-en="${esc(ex.en[k])}" data-ph-zh="${esc(ex.zh[k])}"></label>`;
    }).join('');
  }

  function seg(id, key, items) {
    $(id).innerHTML = items.map(([v, label]) => `<button type="button" class="${String(opt[key]) === String(v) ? 'on' : ''}" data-k="${key}" data-v="${v}">${label}</button>`).join('');
  }
  function renderOpts() {
    seg('#optLength', 'length', [20, 30, 40, 60].map(n => [n, n + 's']));
    $('#optOwnerWrap').hidden = r.owner !== 'optional';
    seg('#optOwner', 'ownerOn', [[true, bi('Yes', '有')], [false, bi('No', '没有')]]);
    $('#optSpeakWrap').hidden = !R.ownerOn(r, opt.ownerOn);
    seg('#optSpeak', 'speak', [['en', 'English'], ['zh', '华语'], ['sg', 'Singlish']]);
    seg('#optSubs', 'subs', [['bi', 'EN + 中文'], ['en', 'EN'], ['zh', '中文']]);
  }

  /* ---------- live parts ---------- */
  function renderHooks() {
    const d = R.shop(shop);
    const best = r.stats.bestHook;
    $('#rHooks').innerHTML = r.hooks.map((h, i) => {
      const ret = r.stats.hookRetention[i];
      return `<label class="hook-opt ${opt.hookIndex === i ? 'on' : ''}">
        <input type="radio" name="hook" value="${i}" ${opt.hookIndex === i ? 'checked' : ''}>
        <span class="hook-txt">${bi(R.fill(h.en, d, 'en'), R.fill(h.zh, d, 'zh'))}${i === best ? ` <span class="pill green">★ ${bi('best so far', '数据最好')}</span>` : ''}</span>
        <span class="hook-data"><span class="hook-bar"><i style="width:${Math.round(ret * 100)}%"></i></span><b>${R.pct(ret)}</b></span>
      </label>`;
    }).join('');
  }
  function renderScript() {
    const built = R.build(r, shop, opt);
    $('#rScript').innerHTML = R.scriptHTML(r, built, { speak: opt.speak, subs: opt.subs });
    $('#rExtras').innerHTML = R.extrasHTML(r, shop);
  }
  function live() { renderHooks(); renderScript(); }

  /* ---------- events ---------- */
  $('#shopForm').addEventListener('input', e => {
    if (!e.target.name) return;
    shop[e.target.name] = e.target.value;
    sessionStorage.setItem(STORE, JSON.stringify(shop));
    live();
  });
  $('#shopForm').addEventListener('submit', e => e.preventDefault());
  $('#useSample').addEventListener('click', () => {
    shop = sample();
    sessionStorage.setItem(STORE, JSON.stringify(shop));
    renderFields(); RM.applyPlaceholders && RM.applyPlaceholders(); live();
    RM.toast(RM.t('Sample shop filled in', '已填入示例店铺'));
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('.seg button');
    if (!b) return;
    const k = b.dataset.k, v = b.dataset.v;
    opt[k] = k === 'length' ? Number(v) : k === 'ownerOn' ? v === 'true' : v;
    renderOpts(); renderScript();
  });
  $('#rHooks').addEventListener('change', e => {
    if (e.target.name !== 'hook') return;
    opt.hookIndex = Number(e.target.value);
    live();
  });
  document.addEventListener('langchange', () => { renderHead(); renderOpts(); live(); });

  renderHead();
  renderFields();
  renderOpts();
  live();
})();
