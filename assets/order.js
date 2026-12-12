/* ReelMakan demo — order flow, pricing, recipe-based filming script, clip checks */
(function () {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const bi = (en, zh) => RM.bi(en, zh);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const R = RM.recipes;

  const PLANS = {
    script: { en: 'Script only', zh: '只要脚本', price: 12, videos: 1, monthly: false, xhsFree: 0, scriptOnly: true },
    trial: { en: 'Trial', zh: '试单', price: 39, videos: 1, monthly: false, xhsFree: 0 },
    p4: { en: 'Starter', zh: '入门', price: 199, videos: 4, monthly: true, xhsFree: 0 },
    p8: { en: 'Growth', zh: '成长', price: 349, videos: 8, monthly: true, xhsFree: 1 },
    p12: { en: 'Pro', zh: '专业', price: 469, videos: 12, monthly: true, xhsFree: 12, rushFree: true }
  };
  // old ?type= links (home page CNY banner etc.) map onto recipes
  const TYPE_TO_RECIPE = { template: 'signature', owner: 'owner-years', launch: 'new-launch', festive: 'cny-booking' };
  const LEN_FEE = { 20: 0, 30: 0, 40: 10, 60: 20 };

  const form = $('#orderForm');
  let step = 0;
  let hookVariant = 0;
  let clipResults = [];

  /* ---------- defaults from URL ---------- */
  const q = new URLSearchParams(location.search);
  const setRadio = (name, v) => { const el = form.querySelector(`input[name="${name}"][value="${v}"]`); if (el) el.checked = true; };
  setRadio('plan', PLANS[q.get('plan')] ? q.get('plan') : 'trial');
  setRadio('length', '30');
  setRadio('subs', 'bi');
  let recipeId = R.get(q.get('recipe')) ? q.get('recipe') : (TYPE_TO_RECIPE[q.get('type')] || (q.get('demo') === '1' ? 'owner-years' : 'signature'));
  let pickGoal = R.get(recipeId).goal;
  const recipe = () => R.get(recipeId);
  const plan = () => PLANS[form.plan.value] || PLANS.trial;

  /* ---------- dishes ---------- */
  const dishBox = $('#dishes');
  const dishEx = [['e.g. Claypot chicken rice', '例：瓦煲鸡饭', 'S$5'], ['e.g. Lup cheong add-on', '例：加腊肠', 'S$1.5'], ['e.g. Herbal soup', '例：药材汤', 'S$3']];
  dishEx.forEach((ex, i) => {
    const row = document.createElement('div');
    row.className = 'row-3';
    row.innerHTML = `<input type="text" name="dish${i}" data-ph-en="${ex[0]}" data-ph-zh="${ex[1]}" ${i === 0 ? 'required' : ''}>
      <input type="text" name="price${i}" data-ph-en="${ex[2]}" data-ph-zh="${ex[2]}" ${i === 0 ? 'required' : ''}>
      <span class="muted small">${i === 0 ? bi('main', '主推') : bi('optional', '选填')}</span>`;
    dishBox.appendChild(row);
  });

  /* ---------- prefill: ?demo=1 sample shop, or what was typed on a recipe page ---------- */
  const fillForm = v => Object.entries(v).forEach(([k, val]) => { if (form[k] && val != null && val !== '') form[k].value = val; });
  if (q.get('demo') === '1') {
    const zh = RM.lang === 'zh';
    fillForm({
      name: zh ? '亚发瓦煲饭 Ah Huat' : 'Ah Huat Claypot Rice', address: zh ? '红山熟食中心 #01-12' : 'Bukit Merah Food Centre #01-12',
      hours: zh ? '11am–2pm，周一休息' : '11am–2pm, closed Mon', dish0: zh ? '瓦煲鸡饭' : 'Claypot chicken rice', price0: 'S$5',
      dish1: zh ? '加腊肠' : 'Lup cheong add-on', price1: 'S$1.5', dish2: zh ? '药材汤' : 'Herbal soup', price2: 'S$3',
      selling: zh ? '每一煲都还是用炭火煮的' : 'We still cook every pot over charcoal', years: '20', contact: 'Ah Huat', phone: '+65 9123 4567'
    });
    form.owner.value = 'yes';
    form.speak.value = zh ? 'zh' : 'en';
  } else {
    try {
      const s = JSON.parse(sessionStorage.getItem('reelmakan-shop') || 'null');
      if (s) fillForm({ name: s.name, address: s.addr, hours: s.hours, dish0: s.dish, price0: s.price, dish1: s.dish2, price1: s.price2, dish2: s.dish3, price2: s.price3, years: s.years, selling: s.selling, promo: s.promo, date: s.date });
    } catch (e) { /* ignore */ }
  }

  /* ---------- recipe picker (step 1) ---------- */
  function renderPicker() {
    const { goals } = R.data;
    $('#pickGoals').innerHTML = Object.entries(goals).map(([k, g]) =>
      `<button type="button" class="chip chip-sm ${pickGoal === k ? 'on' : ''}" data-pick-goal="${k}">${bi(g.en, g.zh)}</button>`).join('');
    const own = { none: bi('no one on camera', '不用出镜'), optional: bi('on camera optional', '出镜可选'), required: bi('owner on camera', '老板出镜') };
    $('#recipePick').innerHTML = R.list().filter(r => r.goal === pickGoal).map(r =>
      `<label class="choice"><input type="radio" name="recipe" value="${r.id}" ${r.id === recipeId ? 'checked' : ''}>
        <span><b>${bi(esc(r.title.en), esc(r.title.zh))}</b><em>${r.length}s · ${bi(`film ${r.filmMin} min`, `拍 ${r.filmMin} 分钟`)} · ${own[r.owner]}</em></span></label>`).join('');
  }
  function applyRecipe(first) {
    const r = recipe();
    hookVariant = r.stats.bestHook || 0;
    if (!first || !q.get('length')) setRadio('length', String(r.length));
    const sel = form.owner;
    sel.disabled = r.owner !== 'optional';
    if (r.owner === 'required') sel.value = 'yes';
    if (r.owner === 'none') sel.value = 'no';
    $('#owner').closest('.field').querySelector('label').title = r.owner === 'optional' ? '' : RM.t('Set by this recipe', '由这套脚本决定');
  }
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-pick-goal]');
    if (!g) return;
    pickGoal = g.dataset.pickGoal;
    renderPicker();
  });
  $('#recipePick').addEventListener('change', e => {
    if (e.target.name !== 'recipe') return;
    recipeId = e.target.value;
    applyRecipe(false);
    renderSummary();
  });

  function data() {
    const f = new FormData(form);
    const o = Object.fromEntries(f.entries());
    o.owner = form.owner.value;
    o.xhs = form.xhs.checked;
    o.rush = form.rush.checked;
    o.recipe = recipeId;
    o.dishes = [0, 1, 2].map(i => ({ name: (o['dish' + i] || '').trim(), price: (o['price' + i] || '').trim() })).filter(d => d.name);
    return o;
  }
  const shopOf = o => ({
    name: o.name, addr: o.address, hours: o.hours, years: o.years, selling: o.selling, promo: o.promo, date: o.date,
    dish: o.dishes[0]?.name, price: o.dishes[0]?.price, dish2: o.dishes[1]?.name, price2: o.dishes[1]?.price, dish3: o.dishes[2]?.name, price3: o.dishes[2]?.price
  });

  /* ---------- pricing ---------- */
  function quote(d) {
    const p = PLANS[d.plan];
    if (p.scriptOnly) return { lines: [{ label: bi('Script only · 1 recipe', '只要脚本 · 1 套'), amt: p.price }], total: p.price, monthly: false };
    const n = p.videos;
    const lines = [{ label: bi(`${p.en} · ${n} video${n > 1 ? 's' : ''}`, `${p.zh} · ${n} 条`), amt: p.price }];
    const lf = LEN_FEE[d.length] || 0;
    if (lf) lines.push({ label: bi(`${d.length}s length × ${n}`, `${d.length} 秒 × ${n}`), amt: lf * n });
    if (d.xhs) {
      const paid = Math.max(0, n - p.xhsFree);
      lines.push({ label: bi(`小红书 cut × ${n}` + (p.xhsFree ? ` (${Math.min(p.xhsFree, n)} incl.)` : ''), `小红书版 × ${n}` + (p.xhsFree ? `（含 ${Math.min(p.xhsFree, n)} 条）` : '')), amt: paid * 15 });
    }
    let sub = lines.reduce((a, l) => a + l.amt, 0);
    if (d.rush && !p.rushFree) { const r = Math.round(sub * 0.3); lines.push({ label: bi('24h rush +30%', '24 小时加急 +30%'), amt: r }); sub += r; }
    if (d.rush && p.rushFree) lines.push({ label: bi('24h delivery (included)', '24 小时交付（已含）'), amt: 0 });
    return { lines, total: sub, monthly: p.monthly };
  }

  function renderSummary() {
    const d = data();
    const qt = quote(d);
    const p = PLANS[d.plan];
    const r = recipe();
    document.body.classList.toggle('plan-script', !!p.scriptOnly);
    $('#step4Label').innerHTML = p.scriptOnly ? bi('Editing tips', '剪辑提示') : bi('Upload clips', '上传素材');
    $('#xhsHint').innerHTML = p.xhsFree >= p.videos ? bi('included', '已含') : p.xhsFree ? bi(`${p.xhsFree} included, then +S$15`, `含 ${p.xhsFree} 条，其余 +S$15`) : '+S$15 / ' + bi('video', '条');
    $('#rushHint').innerHTML = p.rushFree ? bi('included in Pro', '专业版已含') : '+30%';
    $('#summary').innerHTML = `
      <h3>${bi('Order summary', '订单摘要')}</h3>
      <div class="sum-row"><span>${bi('Restaurant', '餐厅')}</span><span>${esc(d.name) || '—'}</span></div>
      <div class="sum-row"><span>${p.scriptOnly ? bi('Recipe', '脚本') : bi('First video', '第一条')}</span><span>${bi(esc(r.title.en), esc(r.title.zh))}</span></div>
      <div class="sum-row"><span>${bi('Length', '长度')}</span><span>${d.length}s</span></div>
      <div class="sum-row"><span>${bi('Subtitles', '字幕')}</span><span>${{ bi: 'EN + 中文', en: 'EN', zh: '中文' }[d.subs]}</span></div>
      <div style="margin-top:14px"></div>
      ${qt.lines.map(l => `<div class="sum-row"><span>${l.label}</span><span>${RM.money(l.amt)}</span></div>`).join('')}
      <div class="sum-total"><span>${qt.monthly ? bi('Per month', '每月') : bi('Total', '合计')}</span><b>${RM.money(qt.total)}</b></div>
      <div class="note">${p.scriptOnly
        ? bi('You get the script, hook options, caption and editing tips. Upgrade to an edited video later — the S$12 counts towards your trial.', '你会拿到脚本、开头备选、文案和剪辑提示。之后想让我们剪，S$12 可抵扣试单。')
        : bi('You pay only after we confirm your order. Script + footage check are free.', '确认订单后才付款。拍摄脚本和素材检查免费。')}</div>
      <p class="small muted" style="margin:10px 0 0">${bi('Demo prices.', '示例价格。')}</p>`;
    $('#mTotal').innerHTML = `<b>${RM.money(qt.total)}</b><small>${qt.monthly ? bi('/mo', '/月') + ' · ' : ''}${bi('details', '明细')} ▴</small>`;
  }
  const sheet = open => document.body.classList.toggle('sheet-open', open);
  $('#mTotal').addEventListener('click', () => sheet(!document.body.classList.contains('sheet-open')));
  $('#sheetBackdrop').addEventListener('click', () => sheet(false));

  /* ---------- filming script (recipe engine) ---------- */
  function renderScript() {
    const d = data();
    const r = recipe();
    const shop = shopOf(d);
    const built = R.build(r, shop, { hookIndex: hookVariant, length: Number(d.length), ownerOn: d.owner === 'yes' });
    $('#scriptOut').innerHTML = R.scriptHTML(r, built, { speak: d.speak || 'en', subs: d.subs });
    $('#scriptExtras').innerHTML = R.extrasHTML(r, shop, { tips: !!plan().scriptOnly });
    const best = r.stats.bestHook || 0;
    const i = hookVariant % r.hooks.length;
    $('#hookNote').innerHTML = i === best
      ? `★ ${bi(`This opening has the best 3-second retention for this recipe so far (${R.pct(r.stats.hookRetention[best])}, sample data).`, `这个开头是这套脚本目前 3 秒留存最好的（${R.pct(r.stats.hookRetention[best])}，示例数据）。`)}`
      : bi(`Alternative opening · 3-second retention ${R.pct(r.stats.hookRetention[i])} (sample data).`, `备选开头 · 3 秒留存 ${R.pct(r.stats.hookRetention[i])}（示例数据）。`);
  }

  function renderScriptOnly() {
    const r = recipe();
    $('#scriptOnlyBox').innerHTML = `
      <h3 style="margin-top:0">${bi('No upload needed', '不用上传素材')}</h3>
      <p class="muted small">${bi('With Script only you film and edit yourself. Here is everything you need to edit it. We also send it to your WhatsApp.', '只要脚本的话，你自己拍、自己剪。下面是剪辑需要的全部内容，也会发到你的 WhatsApp。')}</p>
      ${R.extrasHTML(r, shopOf(data()), { tips: true })}
      <div class="note">${bi('Stuck while editing? Send us your clips and we finish it — your S$12 counts towards the S$39 trial.', '剪不下去？把素材发给我们来剪，已付的 S$12 可以抵扣 S$39 试单。')}</div>`;
  }

  /* ---------- clip checks (real, in-browser) ---------- */
  function checkFile(file) {
    return new Promise(resolve => {
      const url = URL.createObjectURL(file);
      const v = document.createElement('video');
      v.muted = true; v.preload = 'auto'; v.src = url;
      const done = r => { URL.revokeObjectURL(url); resolve({ name: file.name, ...r }); };
      const timer = setTimeout(() => done({ unreadable: true }), 8000);
      v.onerror = () => { clearTimeout(timer); done({ unreadable: true }); };
      v.onloadedmetadata = () => { v.currentTime = Math.min(1, (v.duration || 2) / 2); };
      v.onseeked = () => {
        clearTimeout(timer);
        let lum = null;
        try {
          const c = document.createElement('canvas'); c.width = 48; c.height = 48;
          const g = c.getContext('2d'); g.drawImage(v, 0, 0, 48, 48);
          const px = g.getImageData(0, 0, 48, 48).data; let s = 0;
          for (let i = 0; i < px.length; i += 4) s += 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
          lum = s / (px.length / 4);
        } catch (e) { /* ignore */ }
        done({ w: v.videoWidth, h: v.videoHeight, dur: v.duration, lum });
      };
    });
  }

  function verdict(r) {
    if (r.unreadable) return { ok: null, msgs: [bi('Format not previewable in browser — we\'ll check it on upload', '浏览器无法预览此格式，上传后由服务器检查')] };
    const m = []; let ok = true;
    if (r.w > r.h) { ok = false; m.push(bi('Horizontal — please re-film vertically', '横屏，请竖着重拍')); }
    if (r.dur < 3) { ok = false; m.push(bi(`Only ${r.dur.toFixed(1)}s — hold for at least 3s`, `只有 ${r.dur.toFixed(1)} 秒，至少拍 3 秒`)); }
    if (Math.min(r.w, r.h) < 720) { ok = false; m.push(bi(`Low resolution (${r.w}×${r.h})`, `分辨率太低（${r.w}×${r.h}）`)); }
    if (r.lum != null && r.lum < 55) { ok = false; m.push(bi('Too dark — film near a window or turn on lights', '太暗，请靠窗或开灯拍')); }
    if (ok) m.push(bi(`${r.w}×${r.h} · ${r.dur.toFixed(1)}s · good light`, `${r.w}×${r.h} · ${r.dur.toFixed(1)} 秒 · 光线好`));
    return { ok, msgs: m };
  }

  function nextLabel(n) {
    if (n === 4) return bi('Submit order', '提交订单');
    if (n === 3 && !plan().scriptOnly) return clipResults.length ? bi('Continue', '下一步') : bi('Skip — upload later', '跳过，稍后上传');
    return bi('Continue', '下一步');
  }

  function renderClips() {
    $('#fileList').innerHTML = clipResults.map(r => {
      const v = verdict(r);
      const st = v.ok === null ? `<span class="st muted">${bi('Pending', '待检查')}</span>` : v.ok ? `<span class="st ok">✓ ${bi('Passed', '通过')}</span>` : `<span class="st bad">✕ ${bi('Re-shoot', '需补拍')}</span>`;
      return `<div class="file-item"><div><b>${esc(r.name)}</b><div class="muted">${v.msgs.join(' · ')}</div></div>${st}</div>`;
    }).join('');
    const bad = clipResults.filter(r => verdict(r).ok === false);
    const note = $('#reshootNote');
    if (bad.length) {
      note.style.display = 'block';
      note.innerHTML = bi(`${bad.length} clip(s) need a re-shoot. In production we'd WhatsApp/email you this list automatically, with the matching line from your script.`, `有 ${bad.length} 段需要补拍。正式版会自动通过 WhatsApp / 邮件把清单发给你，并对应到脚本里的镜头。`);
    } else note.style.display = 'none';
    if (step === 3) $('#next').innerHTML = nextLabel(3);
  }

  $('#files').addEventListener('change', async e => {
    const files = [...e.target.files];
    for (const f of files) {
      clipResults.push({ name: f.name, unreadable: true });
      renderClips();
      const r = await checkFile(f);
      clipResults[clipResults.length - 1] = r;
      renderClips();
    }
    e.target.value = '';
  });
  $('#sampleFiles').addEventListener('click', () => {
    clipResults = [
      { name: 'IMG_2041.MOV', w: 1080, h: 1920, dur: 6.2, lum: 128 },
      { name: 'IMG_2042.MOV', w: 1920, h: 1080, dur: 5.1, lum: 120 },
      { name: 'IMG_2043.MOV', w: 1080, h: 1920, dur: 4.4, lum: 31 },
      { name: 'IMG_2044.MOV', w: 1080, h: 1920, dur: 1.6, lum: 140 },
      { name: 'IMG_2045.MOV', w: 1080, h: 1920, dur: 8.0, lum: 112 }
    ];
    renderClips();
  });

  /* ---------- confirm & submit ---------- */
  function renderConfirm() {
    const d = data();
    const qt = quote(d);
    const p = PLANS[d.plan];
    const r = recipe();
    const pass = clipResults.filter(c => verdict(c).ok === true).length;
    $('#confirmBox').innerHTML = `
      <h3 style="margin-top:0">${bi('Check your details', '核对信息')}</h3>
      <div class="sum-row"><span>${bi('Restaurant', '餐厅')}</span><span>${esc(d.name)}</span></div>
      <div class="sum-row"><span>${bi('Address', '地址')}</span><span>${esc(d.address)}</span></div>
      <div class="sum-row"><span>${bi('Recipe', '脚本')}</span><span>${bi(esc(r.title.en), esc(r.title.zh))}</span></div>
      <div class="sum-row"><span>${bi('Dishes (exactly as shown in video)', '菜品（视频里就这样显示）')}</span><span>${d.dishes.map(x => esc(x.name) + (x.price ? ' ' + esc(x.price) : '')).join('<br>')}</span></div>
      <div class="sum-row"><span>${bi('Contact', '联系方式')}</span><span>${esc(d.contact)} · ${esc(d.phone)}</span></div>
      <div class="sum-row"><span>${bi('Clips checked', '已检查素材')}</span><span>${p.scriptOnly ? bi('Not needed (script only)', '不需要（只要脚本）') : clipResults.length ? `${pass}/${clipResults.length} ${bi('passed', '通过')}` : bi('Upload later', '稍后上传')}</span></div>
      <div class="sum-row"><span>${qt.monthly ? bi('Monthly price', '月费') : bi('Price', '价格')}</span><span>${RM.money(qt.total)}</span></div>`;
  }

  function submit() {
    const d = data();
    const qt = quote(d);
    const p = PLANS[d.plan];
    const no = 'RM-' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 9000);
    const orders = JSON.parse(localStorage.getItem('reelmakan-orders') || '[]');
    orders.unshift({ no, name: d.name, plan: d.plan, type: d.recipe, format: d.format, cuisine: d.cuisine, length: d.length, total: qt.total, clips: clipResults.length, at: Date.now() });
    localStorage.setItem('reelmakan-orders', JSON.stringify(orders.slice(0, 20)));
    $('#doneBox').innerHTML = p.scriptOnly ? `
      <div class="big">✓</div>
      <h2>${bi('Your script is on its way!', '脚本已发出！')}</h2>
      <p class="lead" style="margin:0 auto">${bi(`Order <b>${no}</b>. We'll WhatsApp you the script, hook options and editing tips after payment. Want us to edit it later? Your S$12 counts towards the trial.`, `订单号 <b>${no}</b>。付款后我们会通过 WhatsApp 把脚本、开头备选和剪辑提示发给你。之后想让我们剪，S$12 可抵扣试单。`)}</p>
      <div style="display:flex;gap:10px;justify-content:center;margin-top:24px;flex-wrap:wrap">
        <a class="btn btn-primary" href="recipe.html?id=${encodeURIComponent(d.recipe)}">${bi('Open my script', '打开我的脚本')}</a>
        <a class="btn btn-ghost" href="library.html">${bi('Browse more recipes', '再看看其他脚本')}</a>
        <a class="btn btn-ghost op-only" href="admin.html">${bi('See it in the operator dashboard', '在运营后台查看')}</a>
      </div>` : `
      <div class="big">✓</div>
      <h2>${bi('Order received!', '订单已收到！')}</h2>
      <p class="lead" style="margin:0 auto">${bi(`Order <b>${no}</b>. We'll WhatsApp you within 2 working hours to confirm and send a secure payment link.`, `订单号 <b>${no}</b>。我们会在 2 个工作小时内通过 WhatsApp 联系你确认，并发送安全付款链接。`)}</p>
      <div style="display:flex;gap:10px;justify-content:center;margin-top:24px;flex-wrap:wrap">
        <a class="btn btn-primary" href="review.html">${bi('Preview the review page', '看看审片页面')}</a>
        ${p.monthly ? `<a class="btn btn-ghost" href="calendar.html">${bi('See your content calendar', '看看内容日历')}</a>` : ''}
        <a class="btn btn-ghost op-only" href="admin.html">${bi('See it in the operator dashboard', '在运营后台查看')}</a>
      </div>`;
  }

  /* ---------- step navigation ---------- */
  function validate(n) {
    if (n === 1) {
      const req = ['name', 'address', 'dish0', 'price0', 'contact', 'phone'];
      const miss = req.filter(k => !String(form[k].value || '').trim());
      if (miss.length) { form[miss[0]].focus(); RM.toast(RM.t('Please fill in the required fields (*)', '请填写带 * 的必填项')); return false; }
    }
    if (n === 4 && !$('#agree').checked) { RM.toast(RM.t('Please tick the confirmation box', '请勾选确认项')); return false; }
    return true;
  }

  function go(n) {
    step = n;
    sheet(false);
    const so = !!plan().scriptOnly;
    $('#stepper').style.setProperty('--p', Math.min(1, (n + 1) / 5));
    document.body.classList.toggle('order-done', n === 5);
    $$('.panel').forEach(p => p.classList.toggle('on', Number(p.dataset.panel) === n));
    $$('#stepper div').forEach(s => {
      const k = Number(s.dataset.step);
      s.classList.toggle('on', k === n);
      s.classList.toggle('done', k < n);
    });
    $('#actions').style.display = n === 5 ? 'none' : 'flex';
    $('#back').style.visibility = n === 0 ? 'hidden' : 'visible';
    $('#next').innerHTML = nextLabel(n);
    $('#scriptOnlyBox').hidden = !so;
    $('#uploadBox').hidden = so;
    if (n === 2) renderScript();
    if (n === 3 && so) renderScriptOnly();
    if (n === 4) renderConfirm();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  $('#next').addEventListener('click', () => {
    if (!validate(step)) return;
    if (step === 4) { submit(); go(5); return; }
    go(step + 1);
  });
  $('#back').addEventListener('click', () => go(Math.max(0, step - 1)));
  $('#regen').addEventListener('click', () => { hookVariant++; renderScript(); });
  form.addEventListener('input', renderSummary);
  form.addEventListener('change', renderSummary);
  document.addEventListener('langchange', () => {
    renderPicker(); renderSummary();
    if (step === 2) renderScript();
    if (step === 3 && plan().scriptOnly) renderScriptOnly();
  });

  renderPicker();
  applyRecipe(true);
  renderSummary();
  go(0);
})();
