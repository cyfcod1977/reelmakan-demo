/* ReelMakan demo — operator dashboard (Chinese only) */
(function () {
  const $ = s => document.querySelector(s);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const COLS = [
    { k: 'pay', t: '待付款', who: '系统' },
    { k: 'footage', t: '等素材', who: '客户' },
    { k: 'check', t: '素材验收', who: 'AI' },
    { k: 'edit', t: '剪辑 + 质检', who: 'AI' },
    { k: 'qa', t: '待你把关', who: '你', me: true },
    { k: 'client', t: '客户审片', who: '客户' },
    { k: 'done', t: '本周已交付', who: '系统' }
  ];
  const PLAN = { script: '只要脚本', trial: '试单', p4: '4 条月包', p8: '8 条月包', p12: '12 条月包' };
  const OLD_TYPE = { template: '招牌菜特写', owner: '老板出镜', launch: '新品上市', festive: '新年团圆饭' };
  const R = RM.recipes;
  const typeName = t => (R.title(t) || {}).zh || OLD_TYPE[t] || '';

  const orders = [
    { id: 'o1', no: 'RM-261212-4821', name: 'Ah Huat Claypot Rice', plan: 'p4', type: 'signature', stage: 'qa', m: '第 1/4 条 · 30 秒', bg: 'bg-warm', food: 'food-rice',
      checks: [['时长 30.0 秒', 1], ['字幕不出画面', 1], ['响度 -14 LUFS', 1], ['无黑帧', 1], ['菜名价格与订单一致', 1]] },
    { id: 'o2', no: 'RM-261211-1290', name: '后港虾面', plan: 'p8', type: 'sellout', stage: 'qa', m: '第 3/8 条 · 20 秒', bg: 'bg-wood', food: 'food-noodle',
      checks: [['时长 20.0 秒', 1], ['字幕不出画面', 1], ['响度 -15 LUFS', 1], ['无黑帧', 1], ['字幕价格 “S$8.50” 与订单 “S$8” 不符，已自动改回', 2]] },
    { id: 'o3', no: 'RM-261210-7735', name: 'Seafood Paradise', plan: 'p12', type: 'cny-booking', stage: 'qa', m: '第 7/12 条 · 40 秒 · 加急', bg: 'bg-red', food: 'food-crab',
      checks: [['时长 40.0 秒', 1], ['字幕不出画面', 1], ['响度 -14 LUFS', 1], ['无黑帧', 1], ['菜名价格与订单一致', 1]] },
    { id: 'o4', no: 'RM-261212-5102', name: 'Mdm Tan Nasi Lemak', plan: 'trial', type: 'signature', stage: 'pay', m: '付款链接已发 · 3 小时前' },
    { id: 'o11', no: 'RM-261212-6630', name: 'Brew Lab Café', plan: 'script', type: 'new-launch', stage: 'done', m: '只要脚本 · 已发 WhatsApp · 可升级' },
    { id: 'o5', no: 'RM-261209-3307', name: '林记煮炒', plan: 'p4', type: 'owner-years', stage: 'footage', m: '2 段需补拍 · 已提醒 2 次' },
    { id: 'o6', no: 'RM-261211-8840', name: 'Kopi & Co', plan: 'p8', type: 'new-launch', stage: 'check', m: '收到 9 段 · 验收中' },
    { id: 'o7', no: 'RM-261208-2216', name: 'Bak Kut Teh 88', plan: 'p4', type: 'wok-process', stage: 'edit', m: '渲染中 · 预计 6 分钟' },
    { id: 'o8', no: 'RM-261207-6601', name: 'Sweet Spot Bakery', plan: 'p8', type: 'new-launch', stage: 'client', m: 'V2 · 剩 1 天自动通过' },
    { id: 'o9', no: 'RM-261205-4410', name: 'Prata Corner', plan: 'p4', type: 'owner-years', stage: 'done', m: '已交付 · 已发求好评' },
    { id: 'o10', no: 'RM-261204-0912', name: 'Seafood Paradise', plan: 'p12', type: 'cny-booking', stage: 'done', m: '已交付 · 第 6/12 条' }
  ];

  // orders submitted on order.html in this browser
  const local = JSON.parse(localStorage.getItem('reelmakan-orders') || '[]');
  local.slice(0, 5).forEach((o, i) => orders.unshift({
    id: 'l' + i, no: o.no, name: o.name || '（未填店名）', plan: o.plan, type: o.type, stage: 'pay', fresh: true,
    m: `S$${o.total} · ${o.length} 秒 · ${o.clips ? '已传 ' + o.clips + ' 段素材' : '素材待上传'}`
  }));

  function renderKanban() {
    $('#kanban').innerHTML = COLS.map(c => {
      const list = orders.filter(o => o.stage === c.k);
      return `<div class="col"><h4>${c.t} · ${list.length}<span class="who ${c.me ? 'me' : ''}">${c.who}</span></h4>
        ${list.map(o => `<div class="ocard">${o.fresh ? '<span class="pill red" style="float:right;padding:1px 7px">新</span>' : ''}<b>${esc(o.name)}</b>
          <div class="m">${PLAN[o.plan] || ''} · ${esc(typeName(o.type))}</div><div class="m">${esc(o.m)}</div></div>`).join('')}</div>`;
    }).join('');
  }

  function renderQa() {
    const list = orders.filter(o => o.stage === 'qa');
    $('#qaList').innerHTML = list.length ? list.map(o => `
      <div class="qa-item">
        <div class="thumb"><div class="bg ${o.bg}" style="position:absolute;inset:0"></div><div class="${o.food}"><div class="plate"></div></div></div>
        <div class="info"><b>${esc(o.name)}</b> <span class="muted">${o.no} · ${o.m}</span>
          <div class="checks">${o.checks.map(c => `<span class="pill ${c[1] === 1 ? 'green' : 'yellow'}">${c[1] === 1 ? '✓' : '!'} ${c[0]}</span>`).join('')}</div>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px">
          <a class="btn btn-ghost btn-sm" href="review.html" target="_blank">看片</a>
          <button class="btn btn-green btn-sm" data-ok="${o.id}">通过</button>
          <button class="btn btn-ghost btn-sm" data-fix="${o.id}">写意见</button>
        </div>
      </div>`).join('') : '<p class="muted">都看完了。今天没有待把关的成片。</p>';

    document.querySelectorAll('[data-ok]').forEach(b => b.onclick = () => {
      const o = orders.find(x => x.id === b.dataset.ok);
      o.stage = 'client'; o.m = 'V1 · 已发审片链接 · 刚刚';
      passed++; total++;
      RM.toast(`已通过，审片链接已自动发给 ${o.name}`);
      refresh();
    });
    document.querySelectorAll('[data-fix]').forEach(b => b.onclick = () => {
      const o = orders.find(x => x.id === b.dataset.fix);
      const note = prompt('写一句意见（AI 会转成修改指令并重剪）：', '开头换成老板颠锅的镜头');
      if (!note) return;
      o.stage = 'edit'; o.m = `按你的意见重剪：${note}`;
      total++;
      RM.toast('已退回重剪。这条意见会记进规则库，下次自动避免。');
      refresh();
    });
  }

  /* ---------- recipe performance (data loop) ---------- */
  const FMTS = R.data.formats;
  let fmt = 'stall';
  // deterministic per-format variation of the global sample stats, so each tab looks plausible
  const jitter = (s, k) => { let h = 0; for (const c of s + k) h = (h * 31 + c.charCodeAt(0)) >>> 0; return (h % 1000) / 1000; };
  const statFor = (r, f) => {
    const j = jitter(r.id, f);
    return { videos: Math.max(3, Math.round(r.stats.videos * (0.15 + j * 0.35))), completion: Math.min(0.7, r.stats.completion * (0.85 + j * 0.3)), views: Math.round(r.stats.avgViews * (0.7 + j * 0.6)) };
  };
  const pct = n => Math.round(n * 100) + '%';
  // hooks are shown filled with a sample shop so placeholders read naturally
  const SAMPLE = R.shop({ name: '本店', dish: '招牌菜', price: 'S$5', years: '20', addr: '后港 Blk 682', date: '1 月 15 日', promo: '买一送一', selling: '每天现做' });
  const hookZh = h => R.fill(h.zh, SAMPLE, 'zh').replace(/&amp;/g, '&');

  function renderRecipes() {
    $('#fmtTabs').innerHTML = Object.entries(FMTS).map(([k, f]) => `<button type="button" class="chip chip-sm ${k === fmt ? 'on' : ''}" data-fmt="${k}" title="SSIC ${f.ssic}">${f.zh}</button>`).join('');
    const rows = R.list().filter(r => r.formats.includes(fmt)).map(r => ({ r, s: statFor(r, fmt) })).sort((a, b) => b.s.completion - a.s.completion);
    $('#recipeTable').innerHTML = `<thead><tr><th>#</th><th>脚本</th><th>条数</th><th>完播率</th><th>平均播放</th><th>默认开头</th></tr></thead><tbody>` +
      rows.map(({ r, s }, i) => `<tr${i < 3 ? ' class="top"' : ''}><td>${i + 1}</td><td><a href="recipe.html?id=${r.id}" target="_blank">${esc(r.title.zh)}</a></td><td>${s.videos}</td>
        <td><span class="bar-cell"><i style="width:${Math.round(s.completion * 100)}px"></i>${pct(s.completion)}</span></td><td>${R.k(s.views)}</td>
        <td class="muted">${esc(hookZh(r.hooks[r.stats.bestHook]))}</td></tr>`).join('') + '</tbody>';
  }

  function renderHookAB() {
    const ids = ['signature', 'cny-booking', 'owner-years', 'sellout'].filter(id => R.get(id));
    $('#hookAB').innerHTML = ids.map(id => {
      const r = R.get(id);
      const best = r.stats.bestHook;
      const n = r.stats.videos;
      return `<div class="ab">
        <b>${esc(r.title.zh)}</b> <span class="muted small">样本 ${n} 条</span>
        ${r.hooks.map((h, i) => `<div class="ab-row ${i === best ? 'win' : ''}">
          <span class="ab-k">${'ABC'[i]}</span><span class="ab-t">${esc(hookZh(h))}</span>
          <span class="hook-bar"><i style="width:${Math.round(r.stats.hookRetention[i] * 100)}%"></i></span><b>${pct(r.stats.hookRetention[i])}</b>
          ${i === best ? `<span class="pill green">${best === 0 ? '默认' : '已自动设为默认'}</span>` : ''}
        </div>`).join('')}
        ${best !== 0 ? `<p class="small muted" style="margin:4px 0 0">上周 ${'ABC'[best]} 领先 A ${Math.round((r.stats.hookRetention[best] - r.stats.hookRetention[0]) * 100)} 个点，系统已把默认开头从 A 换成 ${'ABC'[best]}，新订单自动用新开头。</p>` : ''}
      </div>`;
    }).join('');
  }

  const GAPS = [
    { t: '斋月夜市（Ramadan bazaar）摊位脚本', n: 5, f: '熟食摊位 · 马来 / 清真' },
    { t: '马来文字幕版本', n: 4, f: '熟食摊位、餐馆 · 马来 / 清真' },
    { t: '外卖包装开箱：送到还是热的', n: 3, f: '外带 / 外卖小铺' },
    { t: '泰米尔文字幕版本', n: 2, f: '餐馆 · 印度餐饮' },
    { t: '素食 / 斋菜节日（农历初一、十五）', n: 2, f: '熟食摊位 · 华人餐饮' },
    { t: '公司年会、家庭聚会到会菜单', n: 2, f: '餐饮承办 / 到会' }
  ];
  function renderGaps() {
    $('#gaps').innerHTML = GAPS.map((g, i) => `<div class="gap"><div><b>${g.t}</b><div class="muted small">${g.n} 家客户提过 · ${g.f}</div></div>
      <button class="btn btn-ghost btn-sm" data-gap="${i}">排进本周</button></div>`).join('') +
      '<p class="small muted" style="margin:8px 0 0">新脚本上线流程：写脚本 → Singlish 与菜名审校 → 找 1 家店试拍 → 上线 → 30 条后看数据。</p>';
  }
  document.addEventListener('click', e => {
    const f = e.target.closest('[data-fmt]');
    if (f) { fmt = f.dataset.fmt; renderRecipes(); return; }
    const g = e.target.closest('[data-gap]');
    if (g) { g.disabled = true; g.textContent = '已排期'; RM.toast(`「${GAPS[g.dataset.gap].t}」已排进本周内容生产`); }
  });

  let passed = 17, total = 20;
  function refresh() {
    renderKanban();
    renderQa();
    const qa = orders.filter(o => o.stage === 'qa').length;
    $('#todoCount').textContent = qa;
    $('#kpiQa').textContent = qa;
    $('#kpiActive').textContent = orders.filter(o => o.stage !== 'done').length;
    // rolling window of the last 20 videos
    const rate = Math.round(passed / total * 100);
    $('#kpiPass').textContent = rate + '%';
    $('#passBar').style.width = Math.min(100, rate) + '%';
    const need = Math.max(0, Math.ceil(0.9 * total) - passed);
    $('#passText').textContent = rate >= 90
      ? `近 ${total} 条里 ${passed} 条一次通过（${rate}%），已达标，可以改为抽检。`
      : `近 ${total} 条里 ${passed} 条一次通过（${rate}%），还差 ${need} 条达到 90%。`;
  }

  const d = new Date();
  $('#today').textContent = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} · 新加坡时间与北京时间相同`;
  $('#report').textContent = `【好味短片 · 每日日报】
今日新订单 2 笔（1 笔试单、1 笔 4 条月包），收款 S$238。
交付成片 5 条，其中 4 条一次通过；1 条客户要求换音乐，AI 已重渲，等客户确认。
素材验收：收到 23 段，自动退回 4 段（2 段横屏、1 段过暗、1 段太短），补拍提醒已发出。
今日 AI + 渲染费用 ¥31.4，平均每条 ¥4.1，没有订单超过单笔上限。
需要你处理：3 条成片待把关；林记煮炒 48 小时没传素材，建议你亲自联系。
提醒：农历新年 2 月 6 日，1 月中前要发完新年视频，目前已排期 7 条。
脚本库：「团圆饭预订」开头 C 连续两周领先，已自动设为默认；「只要脚本」本周卖出 6 套，其中 1 家升级为试单。`;

  renderRecipes();
  renderHookAB();
  renderGaps();
  refresh();
})();
