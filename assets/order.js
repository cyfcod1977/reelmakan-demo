/* ReelMakan demo — order flow, pricing, filming-script generator, clip checks */
(function () {
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const bi = (en, zh) => RM.bi(en, zh);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const PLANS = {
    trial: { en: 'Trial', zh: '试单', price: 39, videos: 1, monthly: false, xhsFree: 0 },
    p4: { en: 'Starter', zh: '入门', price: 199, videos: 4, monthly: true, xhsFree: 0 },
    p8: { en: 'Growth', zh: '成长', price: 349, videos: 8, monthly: true, xhsFree: 1 },
    p12: { en: 'Pro', zh: '专业', price: 469, videos: 12, monthly: true, xhsFree: 12, rushFree: true }
  };
  const TYPES = {
    template: ['Shop-visit template', '探店模板片'],
    owner: ['Owner on camera', '老板出镜'],
    launch: ['New menu / promo', '新品 / 促销'],
    festive: ['Festive / CNY', '节日 / 新年']
  };
  const LEN_FEE = { 20: 0, 30: 0, 40: 10, 60: 20 };

  const form = $('#orderForm');
  let step = 0;
  let hookVariant = 0;
  let clipResults = [];

  /* ---------- defaults from URL ---------- */
  const q = new URLSearchParams(location.search);
  const setRadio = (name, v) => { const el = form.querySelector(`input[name="${name}"][value="${v}"]`); if (el) el.checked = true; };
  setRadio('plan', PLANS[q.get('plan')] ? q.get('plan') : 'trial');
  setRadio('type', TYPES[q.get('type')] ? q.get('type') : 'template');
  setRadio('length', '30');
  setRadio('subs', 'bi');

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

  /* ?demo=1 pre-fills a sample restaurant so a live demo takes seconds */
  if (q.get('demo') === '1') {
    const zh = RM.lang === 'zh';
    const v = {
      name: zh ? '亚发瓦煲饭 Ah Huat' : 'Ah Huat Claypot Rice', address: zh ? '红山熟食中心 #01-12' : 'Bukit Merah Food Centre #01-12',
      hours: zh ? '11am–2pm，周一休息' : '11am–2pm, closed Mon', dish0: zh ? '瓦煲鸡饭' : 'Claypot chicken rice', price0: 'S$5',
      dish1: zh ? '加腊肠' : 'Lup cheong add-on', price1: 'S$1.5', dish2: zh ? '药材汤' : 'Herbal soup', price2: 'S$3',
      selling: zh ? '每一煲都还是用炭火煮的' : 'We still cook every pot over charcoal', years: '20', contact: 'Ah Huat', phone: '+65 9123 4567'
    };
    Object.entries(v).forEach(([k, val]) => { if (form[k]) form[k].value = val; });
    form.owner.value = 'yes';
    form.speak.value = zh ? 'zh' : 'en';
    if (!q.get('type')) setRadio('type', 'owner');
  }

  function data() {
    const f = new FormData(form);
    const o = Object.fromEntries(f.entries());
    o.xhs = form.xhs.checked;
    o.rush = form.rush.checked;
    o.dishes = [0, 1, 2].map(i => ({ name: (o['dish' + i] || '').trim(), price: (o['price' + i] || '').trim() })).filter(d => d.name);
    if (o.type === 'owner') o.owner = 'yes';
    return o;
  }

  /* ---------- pricing ---------- */
  function quote(d) {
    const p = PLANS[d.plan];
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
    const t = TYPES[d.type];
    const p = PLANS[d.plan];
    $('#xhsHint').innerHTML = p.xhsFree >= p.videos ? bi('included', '已含') : p.xhsFree ? bi(`${p.xhsFree} included, then +S$15`, `含 ${p.xhsFree} 条，其余 +S$15`) : '+S$15 / ' + bi('video', '条');
    $('#rushHint').innerHTML = p.rushFree ? bi('included in Pro', '专业版已含') : '+30%';
    $('#summary').innerHTML = `
      <h3>${bi('Order summary', '订单摘要')}</h3>
      <div class="sum-row"><span>${bi('Restaurant', '餐厅')}</span><span>${esc(d.name) || '—'}</span></div>
      <div class="sum-row"><span>${bi('First video', '第一条')}</span><span>${bi(t[0], t[1])}</span></div>
      <div class="sum-row"><span>${bi('Length', '长度')}</span><span>${d.length}s</span></div>
      <div class="sum-row"><span>${bi('Subtitles', '字幕')}</span><span>${{ bi: 'EN + 中文', en: 'EN', zh: '中文' }[d.subs]}</span></div>
      <div style="margin-top:14px"></div>
      ${qt.lines.map(l => `<div class="sum-row"><span>${l.label}</span><span>${RM.money(l.amt)}</span></div>`).join('')}
      <div class="sum-total"><span>${qt.monthly ? bi('Per month', '每月') : bi('Total', '合计')}</span><b>${RM.money(qt.total)}</b></div>
      <div class="note">${bi('You pay only after we confirm your order. Script + footage check are free.', '确认订单后才付款。拍摄脚本和素材检查免费。')}</div>
      <p class="small muted" style="margin:10px 0 0">${bi('Demo prices.', '示例价格。')}</p>`;
    $('#mTotal').innerHTML = `<b>${RM.money(qt.total)}</b><small>${qt.monthly ? bi('/mo', '/月') : ''} · ${bi('details', '明细')} ▴</small>`;
  }
  const sheet = open => document.body.classList.toggle('sheet-open', open);
  $('#mTotal').addEventListener('click', () => sheet(!document.body.classList.contains('sheet-open')));
  $('#sheetBackdrop').addEventListener('click', () => sheet(false));

  /* ---------- filming script generator ---------- */
  const HOOKS = {
    template: [
      d => [`${d.d1} for just ${d.p1}?!`, `${d.d1}只要${d.p1}？！`],
      d => [`Locals queue for this ${d.d1}`, `本地人排队也要吃的${d.d1}`],
      d => [`${d.area}'s best-kept secret`, `${d.area}藏得最深的一家`]
    ],
    owner: [
      d => [`${d.years ? d.years + ' years' : 'Years'} cooking ${d.d1}`, `做了${d.years ? d.years + '年' : '这么多年'}的${d.d1}`],
      d => [`The boss reveals his secret`, `老板说出他的秘方`],
      d => [`Why we still do it the old way`, `为什么我们还是用老方法`]
    ],
    launch: [
      d => [`NEW: ${d.d1}`, `新品：${d.d1}`],
      d => [d.promo ? `${d.promo}` : `Just launched at ${d.name}`, d.promo ? `${d.promo}` : `${d.name}新品上市`],
      d => [`You've never tried ${d.d1} like this`, `这样的${d.d1}你没吃过`]
    ],
    festive: [
      d => [`CNY reunion dinner — bookings open`, `年夜饭预订开始了`],
      d => [`Huat ah! ${d.d1} for the whole family`, `发啊！全家一起吃${d.d1}`],
      d => [`Book before it's full`, `订满就没有了`]
    ]
  };

  const LINES = {
    intro: { en: d => `Hi, I'm the boss of ${d.name}.`, zh: d => `大家好，我是${d.name}的老板。`, sg: d => `Hello ah, I'm the boss of ${d.name}.` },
    hook: { en: d => `I've been making ${d.d1} for ${d.years || 'many'} years.`, zh: d => `我做${d.d1}已经${d.years ? d.years + '年' : '很多年'}了。`, sg: d => `${d.d1} I make ${d.years || 'very long'} years already, you know.` },
    secret: { en: d => d.selling || `Everything is made fresh every morning.`, zh: d => d.selling || `每样东西都是早上现做的。`, sg: d => d.selling || `Every morning we make fresh one, confirm.` },
    must: { en: d => `Must try: ${d.d1}, only ${d.p1}.`, zh: d => `必点${d.d1}，只要${d.p1}。`, sg: d => `Must try our ${d.d1} — ${d.p1} only lah.` },
    cta: { en: d => `Come find us at ${d.addr}. See you!`, zh: d => `来${d.addr}找我们，等你哦！`, sg: d => `Come ${d.addr} find us ok? See you!` }
  };

  function shotsFor(d, hook) {
    const D = d.dishes;
    const dish = i => D[i] ? `${D[i].name}${D[i].price ? ' · ' + D[i].price : ''}` : null;
    const S = [];
    const add = (key, sec, en, zh, subEn, subZh, line) => S.push({ key, sec, en, zh, subEn, subZh, line });

    if (d.type === 'festive' || d.type === 'launch') {
      add('hook', 3, `Wide shot of ${d.d1} on the table, festive decor or menu board behind it. Slowly push in.`, `${d.d1}放在桌上的全景，背景有节日装饰或菜单牌，镜头慢慢推近。`, hook[0], hook[1], d.ownerOn ? 'hook' : null);
    } else {
      add('hook', 3, `Extreme close-up of ${d.d1}: lift it with chopsticks / spoon so the steam shows. Phone 20 cm away.`, `${d.d1}大特写：用筷子或勺子夹起来，拍到热气。手机离菜 20 厘米。`, hook[0], hook[1], d.ownerOn ? 'hook' : null);
    }
    if (d.ownerOn) add('intro', 4, `Owner at the counter, phone at eye level, chest-up framing. Smile, then speak.`, `老板站在柜台前，手机与眼睛同高，拍到胸口以上。先笑一下再说话。`, `${d.name}`, `${d.name}`, 'intro');
    else add('store', 3, `Walk slowly towards your shopfront / stall sign.`, `慢慢走向店面或招牌。`, `${d.name}`, `${d.name}`, null);
    add('process', 4, `Hands cooking ${d.d1}: wok toss, pouring sauce or plating. Keep the phone still, let the action move.`, `拍手部做${d.d1}的过程：颠锅、淋酱或装盘。手机别动，让动作动。`, `Made fresh, every order`, `每一份都现做`, d.ownerOn ? 'secret' : null);
    add('dish1', 4, `Top-down shot of ${d.d1}, then slowly lower the phone to a side angle.`, `俯拍${d.d1}，然后慢慢放低到侧面角度。`, dish(0), dish(0), d.ownerOn ? 'must' : null);
    if (D[1]) add('dish2', 3, `Side close-up of ${D[1].name}. Good light from a window if possible.`, `${D[1].name}侧面特写，最好靠窗有自然光。`, dish(1), dish(1), null);
    if (D[2]) add('dish3', 3, `${D[2].name} — a quick action shot (pour, cut, dip).`, `${D[2].name}，拍一个动作（倒、切、蘸）。`, dish(2), dish(2), null);
    add('people', 3, `Customers enjoying the food or the lunch queue (ask permission first).`, `客人吃得开心的样子或排队（先征得同意）。`, d.type === 'festive' ? `Reunion tables for 4–10` : `The queue says it all`, d.type === 'festive' ? `4 到 10 人团圆桌` : `排队就知道了`, null);
    if (d.selling) add('proof', 4, `A detail that proves it: "${d.selling}"`, `拍一个能证明这句话的细节：“${d.selling}”`, d.selling, d.selling, null);
    if (d.promo) add('offer', 3, `Menu board or the promo item held to camera.`, `拍菜单牌，或者把优惠品拿到镜头前。`, d.promo, d.promo, null);
    add('cta', 3, d.ownerOn ? `Owner waves at camera in front of the shop.` : `Wide shot of the shopfront with the sign readable.`, d.ownerOn ? `老板在店门前对镜头挥手。` : `店面全景，招牌要看得清。`, `${d.addr}${d.hours ? ' · ' + d.hours : ''}`, `${d.addr}${d.hours ? ' · ' + d.hours : ''}`, d.ownerOn ? 'cta' : null);
    return S;
  }

  function fit(shots, target) {
    // drop optional shots for short videos, then scale durations to the target length
    const order = ['people', 'dish3', 'store', 'proof', 'dish2', 'offer'];
    let list = shots.slice();
    const maxShots = { 20: 5, 30: 7, 40: 9, 60: 11 }[target] || 7;
    for (const k of order) { if (list.length <= maxShots) break; list = list.filter(s => s.key !== k); }
    const sum = list.reduce((a, s) => a + s.sec, 0);
    let t = 0;
    return list.map((s, i) => {
      const sec = i === list.length - 1 ? target - t : Math.max(2, Math.round(s.sec * target / sum));
      const r = { ...s, from: t, to: t + sec };
      t += sec;
      return r;
    });
  }

  const ts = s => `0:${String(s).padStart(2, '0')}`.replace('0:60', '1:00');

  function renderScript() {
    const raw = data();
    const D = raw.dishes;
    const d = {
      ...raw,
      name: esc(raw.name || 'Your shop'),
      d1: esc(D[0]?.name || 'signature dish'),
      p1: esc(D[0]?.price || 'S$—'),
      addr: esc(raw.address || 'your address'),
      area: esc((raw.address || 'Singapore').split(/[#,]/)[0].trim()),
      hours: esc(raw.hours || ''),
      selling: esc(raw.selling || ''),
      promo: esc(raw.promo || ''),
      years: esc(raw.years || ''),
      ownerOn: raw.owner === 'yes',
      dishes: D.map(x => ({ name: esc(x.name), price: esc(x.price) }))
    };
    const hooks = HOOKS[d.type];
    const hook = hooks[hookVariant % hooks.length](d);
    const shots = fit(shotsFor(d, hook), Number(d.length));
    const speak = raw.speak || 'en';
    const showSub = raw.subs;
    const sub = s => s.subEn === s.subZh ? `<span>${s.subEn}</span>` : (showSub !== 'zh' ? `<span>${s.subEn}</span>` : '') + (showSub !== 'en' ? `<span class="${showSub === 'bi' ? 'sub-en' : ''}">${s.subZh}</span>` : '');
    const t = TYPES[d.type];
    $('#scriptOut').innerHTML = `
      <div class="script-meta">
        <span class="pill red">${bi(t[0], t[1])}</span>
        <span class="pill">${d.length}s · ${shots.length} ${bi('shots', '个镜头')}</span>
        <span class="pill yellow">${bi('Hook: ', '钩子：')}${hook[RM.lang === 'zh' ? 1 : 0]}</span>
        ${d.ownerOn ? `<span class="pill green">${bi('Owner on camera', '老板出镜')} · ${{ en: 'English', zh: '华语', sg: 'Singlish' }[speak]}</span>` : ''}
      </div>
      <table class="script">
        <thead><tr><th>${bi('TIME', '时间')}</th><th>${bi('WHAT TO FILM', '拍什么')}</th><th>${bi('ON-SCREEN TEXT', '画面字幕')}</th>${d.ownerOn ? `<th>${bi('SAY THIS', '台词')}</th>` : ''}</tr></thead>
        <tbody>${shots.map(s => `<tr>
          <td>${ts(s.from)}–${ts(s.to)}</td>
          <td data-label="${RM.t('Film', '拍')}">${bi(s.en, s.zh)}</td>
          <td data-label="${RM.t('Text', '字幕')}">${sub(s)}</td>
          ${d.ownerOn ? (s.line ? `<td data-label="${RM.t('Say', '台词')}">“${LINES[s.line][speak](d)}”</td>` : '<td class="m-hide"><span class="muted">—</span></td>') : ''}
        </tr>`).join('')}</tbody>
      </table>`;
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
    if (step === 3) $('#next').innerHTML = clipResults.length ? bi('Continue', '下一步') : bi('Skip — upload later', '跳过，稍后上传');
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
    const pass = clipResults.filter(r => verdict(r).ok === true).length;
    $('#confirmBox').innerHTML = `
      <h3 style="margin-top:0">${bi('Check your details', '核对信息')}</h3>
      <div class="sum-row"><span>${bi('Restaurant', '餐厅')}</span><span>${esc(d.name)}</span></div>
      <div class="sum-row"><span>${bi('Address', '地址')}</span><span>${esc(d.address)}</span></div>
      <div class="sum-row"><span>${bi('Dishes (exactly as shown in video)', '菜品（视频里就这样显示）')}</span><span>${d.dishes.map(x => esc(x.name) + (x.price ? ' ' + esc(x.price) : '')).join('<br>')}</span></div>
      <div class="sum-row"><span>${bi('Contact', '联系方式')}</span><span>${esc(d.contact)} · ${esc(d.phone)}</span></div>
      <div class="sum-row"><span>${bi('Clips checked', '已检查素材')}</span><span>${clipResults.length ? `${pass}/${clipResults.length} ${bi('passed', '通过')}` : bi('Upload later', '稍后上传')}</span></div>
      <div class="sum-row"><span>${qt.monthly ? bi('Monthly price', '月费') : bi('Price', '价格')}</span><span>${RM.money(qt.total)}</span></div>`;
  }

  function submit() {
    const d = data();
    const qt = quote(d);
    const no = 'RM-' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' + Math.floor(1000 + Math.random() * 9000);
    const orders = JSON.parse(localStorage.getItem('reelmakan-orders') || '[]');
    orders.unshift({ no, name: d.name, plan: d.plan, type: d.type, length: d.length, total: qt.total, clips: clipResults.length, at: Date.now() });
    localStorage.setItem('reelmakan-orders', JSON.stringify(orders.slice(0, 20)));
    $('#doneBox').innerHTML = `
      <div class="big">✓</div>
      <h2>${bi('Order received!', '订单已收到！')}</h2>
      <p class="lead" style="margin:0 auto">${bi(`Order <b>${no}</b>. We'll WhatsApp you within 2 working hours to confirm and send a secure payment link.`, `订单号 <b>${no}</b>。我们会在 2 个工作小时内通过 WhatsApp 联系你确认，并发送安全付款链接。`)}</p>
      <div style="display:flex;gap:10px;justify-content:center;margin-top:24px;flex-wrap:wrap">
        <a class="btn btn-primary" href="review.html">${bi('Preview the review page', '看看审片页面')}</a>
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
    $('#next').innerHTML = n === 4 ? bi('Submit order', '提交订单') : n === 3 ? bi(clipResults.length ? 'Continue' : 'Skip — upload later', clipResults.length ? '下一步' : '跳过，稍后上传') : bi('Continue', '下一步');
    if (n === 2) renderScript();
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
  document.addEventListener('langchange', () => { if (step === 2) renderScript(); });

  renderSummary();
  go(0);
})();
