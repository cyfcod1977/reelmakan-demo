/* ReelMakan demo — content calendar (Jan–Mar 2027) for a sample monthly-plan customer */
(function () {
  const $ = s => document.querySelector(s);
  const bi = (en, zh) => RM.bi(en, zh);
  const R = RM.recipes;

  // Public holidays: MOM 2027 list. Other events are common retail moments (not public holidays).
  const EVENTS = {
    '2027-01-01': { ph: true, en: "New Year's Day", zh: '元旦' },
    '2027-01-29': { en: 'Payday', zh: '发薪日' },
    '2027-02-06': { ph: true, en: 'Chinese New Year', zh: '农历新年' },
    '2027-02-07': { ph: true, en: 'Chinese New Year', zh: '农历新年' },
    '2027-02-08': { ph: true, en: 'CNY off-in-lieu (if rest day is 7 Feb)', zh: '新年补假（休息日在 2/7 者）' },
    '2027-02-14': { en: "Valentine's Day", zh: '情人节' },
    '2027-02-26': { en: 'Payday', zh: '发薪日' },
    '2027-03-10': { ph: true, en: 'Hari Raya Puasa', zh: '开斋节' },
    '2027-03-26': { ph: true, en: 'Good Friday', zh: '耶稣受难日' },
    '2027-03-31': { en: 'Payday', zh: '发薪日' }
  };

  // post date, film date, recipe, why this week
  const PLAN = [
    ['2027-01-06', '2027-01-04', 'signature', 'First week of the year: keep the weekly rhythm going.', '新年第一周：先把每周更新的节奏保持住。'],
    ['2027-01-12', '2027-01-10', 'cny-booking', 'Reunion-dinner tables fill up in January — post before 15 Jan.', '团圆饭 1 月就订满了，1 月 15 日前要发。'],
    ['2027-01-20', '2027-01-18', 'owner-years', 'One owner video a month, so people get to know the face behind the food.', '每月一条老板出镜，让客人认得你。'],
    ['2027-01-28', '2027-01-26', 'menu-tour', 'Day before payday: people are deciding where to eat.', '发薪日前一天，大家在想去哪里吃。'],
    ['2027-02-03', '2027-02-01', 'sellout', 'Last week before CNY: limited portions, sells out early.', '年前最后一周：限量供应，早卖完。'],
    ['2027-02-10', '2027-02-09', 'customer-voice', 'Back after CNY: film regulars taking their first bite.', '过年后开档：拍熟客回来吃第一口。'],
    ['2027-02-17', '2027-02-15', 'signature', 'Back to normal: the dish people come for.', '恢复日常：大家专程来吃的那道菜。'],
    ['2027-02-24', '2027-02-22', 'wok-process', 'Before payday weekend: sizzle gets people hungry.', '发薪日周末前：锅气最勾人。'],
    ['2027-03-03', '2027-03-01', 'heritage', 'Start of the month: tell the story of the stall.', '月初讲讲老店的故事。'],
    ['2027-03-17', '2027-03-15', 'delivery', 'Mid-month: remind people they can order you on GrabFood / foodpanda.', '月中提醒大家可以在 GrabFood / foodpanda 点你家。'],
    ['2027-03-24', '2027-03-22', 'new-launch', 'Before the Good Friday long weekend (26 Mar): launch something new.', '耶稣受难日长周末（3 月 26 日）前推新品。'],
    ['2027-03-30', '2027-03-29', 'sellout', 'Payday week: limited portions create urgency.', '发薪日这周：限量制造紧迫感。']
  ];
  const SKIPPED = { '2027-03': { date: '2027-03-10', recipe: 'raya', en: "Hari Raya Puasa (10 Mar) — skipped: the Raya recipe is for Malay / halal food businesses, and they get it planned in automatically.", zh: '开斋节（3 月 10 日）—— 已跳过：开斋节脚本适合马来 / 清真餐饮，这类客户会自动排进去。' } };

  const MONTHS = [['2027-01', 'Jan 2027', '2027 年 1 月'], ['2027-02', 'Feb 2027', '2027 年 2 月'], ['2027-03', 'Mar 2027', '2027 年 3 月']];
  const WD_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const WD_ZH = ['一', '二', '三', '四', '五', '六', '日'];
  const M_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  let month = '2027-01';

  const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(Date.UTC(y, m - 1, d)); };
  const wd = s => (parse(s).getUTCDay() + 6) % 7;            // 0 = Monday
  const label = s => { const d = parse(s); return bi(`${WD_EN[wd(s)]} ${d.getUTCDate()} ${M_EN[d.getUTCMonth()]}`, `${d.getUTCMonth() + 1} 月 ${d.getUTCDate()} 日 周${WD_ZH[wd(s)]}`); };
  const title = id => { const r = R.get(id); return r ? r.title : { en: id, zh: id }; };

  function renderTabs() {
    $('#monthTabs').innerHTML = MONTHS.map(([k, en, zh]) => `<button type="button" class="${k === month ? 'on' : ''}" data-month="${k}">${bi(en, zh)}</button>`).join('');
  }

  function renderGrid() {
    const [y, m] = month.split('-').map(Number);
    const days = new Date(Date.UTC(y, m, 0)).getUTCDate();
    const lead = wd(iso(y, m, 1));
    const posts = Object.fromEntries(PLAN.filter(p => p[0].startsWith(month)).map(p => [p[0], p]));
    const films = Object.fromEntries(PLAN.filter(p => p[1].startsWith(month)).map(p => [p[1], p]));
    let html = WD_EN.map((d, i) => `<div class="cal-wd">${bi(d, WD_ZH[i])}</div>`).join('');
    for (let i = 0; i < lead; i++) html += '<div class="cal-day empty"></div>';
    for (let d = 1; d <= days; d++) {
      const k = iso(y, m, d);
      const ev = EVENTS[k], post = posts[k], film = films[k];
      const t = post && title(post[2]);
      html += `<div class="cal-day ${ev && ev.ph ? 'ph' : ''} ${post ? 'has-post' : ''} ${wd(k) > 4 ? 'wkend' : ''}" ${post ? `data-jump="${k}"` : ''}>
        <span class="cal-num">${d}</span>
        ${ev ? `<span class="cal-ev ${ev.ph ? 'ph' : ''}">${bi(ev.en, ev.zh)}</span>` : ''}
        ${post ? `<span class="cal-post">${bi(R.esc(t.en), R.esc(t.zh))}</span>` : ''}
        ${film ? `<span class="cal-film">${bi('Film', '拍')}</span>` : ''}
        <span class="cal-dots">${ev ? `<i class="dot ${ev.ph ? 'dot-ph' : 'dot-ev'}"></i>` : ''}${post ? '<i class="dot dot-post"></i>' : ''}${film ? '<i class="dot dot-film"></i>' : ''}</span>
      </div>`;
    }
    $('#calGrid').innerHTML = html;
  }

  function renderList() {
    const items = PLAN.filter(p => p[0].startsWith(month));
    $('#calList').innerHTML = items.map(([post, film, id, en, zh], i) => {
      const r = R.get(id);
      const t = title(id);
      return `<div class="cal-item" id="post-${post}">
        <div class="cal-date"><b>${parse(post).getUTCDate()}</b><span>${bi(M_EN[parse(post).getUTCMonth()], (parse(post).getUTCMonth() + 1) + ' 月')}</span></div>
        <div class="cal-body">
          <a href="recipe.html?id=${encodeURIComponent(id)}"><b>${bi(R.esc(t.en), R.esc(t.zh))}</b></a>
          <p>${bi(en, zh)}</p>
          <div class="cal-meta"><span>${bi('Post', '发布')} ${label(post)}</span><span>${bi('Film by', '拍摄')} ${label(film)}</span>${r ? `<span>${bi(`~${r.filmMin} min`, `约 ${r.filmMin} 分钟`)}</span>` : ''}</div>
        </div>
        <span class="pill ${month === '2027-01' && i === 0 ? 'yellow' : ''}">${month === '2027-01' && i === 0 ? bi('Up next', '下一条') : bi('Planned', '已排期')}</span>
      </div>`;
    }).join('');
    const sk = SKIPPED[month];
    $('#calSkipped').innerHTML = sk ? `<div class="note warn" style="margin-top:12px">${bi(sk.en, sk.zh)}</div>` : '';
  }

  function render() { renderTabs(); renderGrid(); renderList(); }

  document.addEventListener('click', e => {
    const m = e.target.closest('[data-month]');
    if (m) { month = m.dataset.month; render(); return; }
    const j = e.target.closest('[data-jump]');
    if (j) { const el = document.getElementById('post-' + j.dataset.jump); if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('flash'); setTimeout(() => el.classList.remove('flash'), 1200); } }
  });
  document.querySelectorAll('.wa-quick span').forEach(s => s.addEventListener('click', () => RM.toast(RM.t('Demo: your reply goes straight to us on WhatsApp', '演示：你的回复会直接在 WhatsApp 里发给我们'))));

  render();
})();
