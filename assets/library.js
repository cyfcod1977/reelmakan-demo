/* ReelMakan demo — Video Recipes library: goal tabs + format filter, synced to the URL */
(function () {
  const $ = s => document.querySelector(s);
  const bi = (en, zh) => RM.bi(en, zh);
  const R = RM.recipes;
  const { goals, formats } = R.data;
  const q = new URLSearchParams(location.search);
  let goal = goals[q.get('goal')] ? q.get('goal') : 'all';
  let format = formats[q.get('format')] ? q.get('format') : 'all';

  function chips() {
    $('#goalChips').innerHTML = [['all', { en: 'All', zh: '全部' }], ...Object.entries(goals)].map(([k, g]) =>
      `<button type="button" class="chip ${goal === k ? 'on' : ''}" data-goal="${k}" role="tab" aria-selected="${goal === k}">${bi(g.en, g.zh)}</button>`).join('');
    $('#formatChips').innerHTML = [['all', { en: 'All formats', zh: '所有业态' }], ...Object.entries(formats)].map(([k, f]) =>
      `<button type="button" class="chip chip-sm ${format === k ? 'on' : ''}" data-format="${k}">${bi(f.en, f.zh)}</button>`).join('');
    // keep the selected chip visible inside the horizontally scrolling rows (phones)
    requestAnimationFrame(() => document.querySelectorAll('.chips-scroll').forEach(row => {
      const on = row.querySelector('.chip.on');
      if (on && row.scrollWidth > row.clientWidth) row.scrollLeft = Math.max(0, on.offsetLeft - row.offsetLeft - 24);
    }));
  }

  function render() {
    const list = R.list().filter(r => (goal === 'all' || r.goal === goal) && (format === 'all' || r.formats.includes(format)));
    const fName = format === 'all' ? null : formats[format];
    $('#fmtNote').innerHTML = fName
      ? `<b>${bi(fName.en, fName.zh)}</b> · SSIC ${fName.ssic} · ${bi(fName.note.en, fName.note.zh)}`
      : bi('Categories follow SSIC 2025, Singapore\'s standard industry classification.', '业态按新加坡标准行业分类 SSIC 2025。');
    $('#libCount').innerHTML = bi(
      `${list.length} recipe${list.length === 1 ? '' : 's'}${fName ? ' for ' + fName.en : ''}`,
      `${fName ? fName.zh + '适用 ' : ''}${list.length} 套`);
    const groups = goal === 'all' ? Object.keys(goals) : [goal];
    $('#libOut').innerHTML = groups.map(g => {
      const items = list.filter(r => r.goal === g);
      if (!items.length) return '';
      return `<section class="lib-group">
        <div class="lib-group-head"><h3>${bi(goals[g].en, goals[g].zh)}</h3><span class="muted small">${bi(goals[g].desc.en, goals[g].desc.zh)}</span></div>
        <div class="rgrid">${items.map(R.cardHTML).join('')}</div>
      </section>`;
    }).join('') || `<p class="muted center">${bi('No recipe for this combination yet — request one below.', '这个组合还没有脚本，可以在下面提需求。')}</p>`;
    $('#statCount').textContent = R.list().length;
  }

  function sync() {
    const p = new URLSearchParams(location.search);
    goal === 'all' ? p.delete('goal') : p.set('goal', goal);
    format === 'all' ? p.delete('format') : p.set('format', format);
    history.replaceState(null, '', location.pathname + (p.toString() ? '?' + p : ''));
  }

  document.addEventListener('click', e => {
    const g = e.target.closest('[data-goal]');
    const f = e.target.closest('[data-format]');
    if (g) goal = g.dataset.goal;
    else if (f) format = f.dataset.format;
    else return;
    chips(); render(); sync();
  });
  document.querySelectorAll('[data-wa]').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    RM.toast(RM.t('Demo: this opens a WhatsApp chat with you', '演示：正式版会直接打开和你的 WhatsApp 对话'));
  }));

  chips();
  render();
})();
