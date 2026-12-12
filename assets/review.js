/* ReelMakan demo — client review page */
(function () {
  const $ = s => document.querySelector(s);
  const bi = (en, zh) => RM.bi(en, zh);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LEN = 30, SCENES = 4;
  const fmt = s => `0:${String(Math.round(s)).padStart(2, '0')}`;

  const state = {
    version: 2,
    revisionsLeft: 1,
    approved: false,
    cur: 0,
    comments: {
      1: [{ t: 2, text: '开头的字太小了，看不清', ai: interpret('开头的字太小了，看不清', 2), resolved: true }],
      2: []
    }
  };

  /* AI turns a free-text comment into edit operations (keyword rules in this demo; an LLM in production) */
  function interpret(text, t) {
    const s = text.toLowerCase();
    const ops = [];
    const at = fmt(t);
    if (/music|song|音乐|歌/.test(s)) ops.push(['Swap background music for a more upbeat licensed track', '把背景音乐换成更欢快的授权曲目', `audio.replace(at=all, mood="upbeat")`]);
    if (/bigger|small|size|font|大|小|看不清/.test(s)) ops.push(['Increase subtitle size by 20% in this shot', '这个镜头的字幕放大 20%', `subtitle.style(at=${at}, size=+20%)`]);
    if (/price|\$|价格|价钱|多少钱/.test(s)) ops.push(['Price change detected — prices are locked to your order form, we will confirm with you first', '检测到改价格 —— 价格以订单为准，我们会先跟你确认', `subtitle.edit(field="price") → needs_confirmation`]);
    if (/shot|clip|scene|swap|replace|change this|镜头|换|画面/.test(s) && !/music|音乐/.test(s)) ops.push(['Swap this shot for the best alternative from your clips', '用你素材里最好的备选镜头替换这一段', `clip.swap(at=${at}, pick="best_alternative")`]);
    if (/fast|slow|pace|quick|快|慢|节奏/.test(s)) ops.push(['Adjust pacing of cuts', '调整剪辑节奏', `timeline.pace(${/slow|慢/.test(s) ? '-15%' : '+15%'})`]);
    if (/logo|商标|招牌/.test(s)) ops.push(['Add / enlarge your logo on the closing shot', '在结尾镜头加上或放大你的 logo', `overlay.logo(at=end, scale=1.3)`]);
    if (/premium|fancy|feel|vibe|高级|感觉|档次/.test(s)) ops.push(['Request is open-ended — we will ask: slower cuts, softer music, or fewer text overlays?', '这个要求比较笼统 —— 会先追问：要剪慢一点、音乐柔一点，还是字少一点？', `clarify(options=["slower cuts","softer music","less text"])`]);
    if (!ops.length) ops.push(['Passed to the editor as a note', '作为备注转给剪辑', `note.forward(to="editor", at=${at})`]);
    return ops;
  }

  function renderStatus() {
    const pills = [];
    if (state.approved) pills.push(`<span class="pill green">✓ ${bi('Approved', '已通过')}</span>`);
    else pills.push(`<span class="pill yellow">${bi('Waiting for your review', '等你审片')}</span>`);
    pills.push(`<span class="pill">${bi(`Version ${state.version}`, `第 ${state.version} 版`)}</span>`);
    pills.push(`<span class="pill ${state.revisionsLeft ? '' : 'red'}">${bi(`${state.revisionsLeft} of 2 free revisions left`, `免费修改还剩 ${state.revisionsLeft}/2 轮`)}</span>`);
    if (!state.approved) pills.push(`<span class="pill">${bi('Auto-approves in 2d 14h', '2 天 14 小时后自动通过')}</span>`);
    $('#statusPills').innerHTML = pills.join('');

    $('#versions').innerHTML = Array.from({ length: state.version }, (_, i) => i + 1)
      .map(v => `<button class="${v === state.view ? 'on' : ''}" data-v="${v}">V${v}${v < state.version ? ' · ' + RM.t('changes sent', '已提修改') : ' · ' + RM.t('current', '当前')}</button>`).join('');
    document.querySelectorAll('#versions button').forEach(b => b.onclick = () => { state.view = Number(b.dataset.v); renderStatus(); renderComments(); });
  }

  function renderComments() {
    const list = state.comments[state.view] || [];
    const readonly = state.view !== state.version || state.approved;
    $('#comments').innerHTML = list.length ? list.map((c, i) => `
      <div class="comment">
        <div><span class="ts">${fmt(c.t)}</span>${esc(c.text)} ${c.resolved ? `<span class="pill green" style="margin-left:6px">${bi('Fixed in next version', '下一版已改')}</span>` : ''}
          ${readonly ? '' : `<button class="btn btn-sm" style="float:right;padding:2px 8px;background:none;color:var(--ink-3)" data-del="${i}">✕</button>`}</div>
        <div class="ai-box"><b>${bi('AI understood:', 'AI 理解为：')}</b>
          ${c.ai.map(o => `<div>• ${bi(o[0], o[1])} <code>${o[2]}</code></div>`).join('')}
        </div>
      </div>`).join('') : `<p class="muted small">${readonly ? bi('No comments on this version.', '这一版没有留言。') : bi('No comments yet. Pause on a moment and tell us what to change — or approve if you love it.', '还没有留言。停在要改的地方告诉我们，满意就直接确认。')}</p>`;
    document.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { list.splice(Number(b.dataset.del), 1); renderComments(); renderPins(); });
    renderPins();
    $('#reviewCard').querySelectorAll('textarea, #addComment, #requestChanges, #approve, #chips button').forEach(el => el.disabled = readonly);
  }

  function renderPins() {
    const tl = $('#timeline');
    tl.querySelectorAll('.pin').forEach(p => p.remove());
    (state.comments[state.view] || []).forEach(c => {
      const p = document.createElement('div');
      p.className = 'pin'; p.style.left = (c.t / LEN * 100) + '%'; p.title = c.text;
      tl.appendChild(p);
    });
  }

  const CHIPS = [
    ['Bigger text', '字大一点'], ['Change music', '换音乐'], ['Swap this shot', '换这个镜头'], ['Faster pace', '节奏快一点'], ['Wrong price', '价格不对'], ['More premium feel', '更高级一点']
  ];
  $('#chips').innerHTML = CHIPS.map(c => `<button class="pill" style="border:0;cursor:pointer" data-en="${c[0]}" data-zh="${c[1]}">+ ${bi(c[0], c[1])}</button>`).join('');
  document.querySelectorAll('#chips button').forEach(b => b.onclick = () => {
    const ta = $('#commentText');
    ta.value = (ta.value ? ta.value + '; ' : '') + (RM.lang === 'zh' ? b.dataset.zh : b.dataset.en);
    ta.focus();
  });

  const player = $('#player');
  player.addEventListener('scene', e => {
    state.cur = e.detail.index * (LEN / SCENES) + 1;
    $('#curTime').textContent = fmt(state.cur);
    $('#atTime').textContent = fmt(state.cur);
    $('#fillbar').style.width = ((e.detail.index + 1) / SCENES * 100) + '%';
  });
  $('#timeline').addEventListener('click', e => {
    const r = e.currentTarget.getBoundingClientRect();
    const n = Math.min(SCENES - 1, Math.floor((e.clientX - r.left) / r.width * SCENES));
    player.seek && player.seek(n);
  });

  $('#addComment').onclick = () => {
    const text = $('#commentText').value.trim();
    if (!text) { RM.toast(RM.t('Type a comment first', '先写下留言')); return; }
    state.comments[state.version].push({ t: state.cur, text, ai: interpret(text, state.cur) });
    $('#commentText').value = '';
    renderComments();
  };

  $('#requestChanges').onclick = () => {
    const list = state.comments[state.version];
    if (!list.length) { RM.toast(RM.t('Add at least one comment first', '请先添加至少一条留言')); return; }
    if (!state.revisionsLeft) { RM.toast(RM.t('Free revisions used — an extra round is S$15. We\'ll send a payment link.', '免费修改已用完，额外一轮 S$15，我们会发付款链接。')); return; }
    list.forEach(c => c.resolved = true);
    state.revisionsLeft--;
    state.version++;
    state.comments[state.version] = [];
    state.view = state.version;
    renderStatus(); renderComments();
    RM.toast(RM.t(`Changes sent. Version ${state.version} is ready (in production: usually within a few hours).`, `修改已提交。第 ${state.version} 版已生成（正式版通常几小时内完成）。`));
  };

  // ?trial=1: free trial video — the watermark stays after approval
  const trial = new URLSearchParams(location.search).get('trial') === '1';
  if (trial) {
    document.addEventListener('DOMContentLoaded', () => {
      const wm = player.querySelector('.watermark');
      if (wm) wm.textContent = 'TRIAL · 试做';
      $('#wmNote').innerHTML = RM.bi('Free trial video: the watermark stays. Tap the timeline to jump; yellow dots are comments.', '免费试做版会保留水印。点时间轴可以跳转，黄点是留言。');
    });
  }

  $('#approve').onclick = () => {
    state.approved = true;
    if (trial) $('#trialNote').hidden = false;
    else player.querySelector('.watermark')?.remove();
    $('#reviewCard').style.display = 'none';
    $('#deliverCard').style.display = 'block';
    renderStatus();
    RM.toast(RM.t('Approved — thank you!', '已确认，谢谢！'));
  };

  document.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => {
    const ta = document.getElementById(b.dataset.copy);
    ta.select();
    (navigator.clipboard ? navigator.clipboard.writeText(ta.value) : Promise.reject()).catch(() => document.execCommand('copy'));
    RM.toast(RM.t('Copied', '已复制'));
  });
  document.querySelectorAll('[data-dl]').forEach(b => b.onclick = () => RM.toast(RM.t('Demo: files are delivered from cloud storage in production', '演示：正式版从云存储下载文件')));

  state.view = state.version;
  document.addEventListener('langchange', () => { renderStatus(); });
  renderStatus();
  renderComments();
})();
