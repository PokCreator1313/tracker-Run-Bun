/* Rubrique Evolutions & movesets, en version lisible (données reprises du sheet). */
(() => {
  const NAME = 'Evolutions & movesets';
  const doc = new DOMParser().parseFromString(D.grids[NAME], 'text/html');
  const rows = [], span = [];
  [...doc.querySelectorAll('tr')].forEach((tr, y) => {
    const row = rows[y] = rows[y] || [];
    let x = 0;
    for (const td of tr.children) {
      while (row[x] !== undefined) x++;
      td.querySelectorAll('br').forEach(b => b.replaceWith('\n'));
      const text = td.textContent.trim();
      for (let dy = 0; dy < td.rowSpan; dy++) for (let dx = 0; dx < td.colSpan; dx++) (rows[y + dy] = rows[y + dy] || [])[x + dx] = text;
      x += td.colSpan;
    }
  });
  const pairs = (a, b, c) => {
    let from = '';
    return rows.slice(5).map(r => { if (r[a]) from = r[a]; return r[b] ? { from, to: r[b], how: r[c] || '' } : null; }).filter(Boolean);
  };
  const LEVEL = pairs(3, 5, 7), ITEM = pairs(10, 12, 15);
  const all = [...LEVEL, ...ITEM];
  const names = [...new Set(all.flatMap(p => [p.from, p.to]))];
  let view = 'mine', q = '';

  const moveList = (name, m) => {
    const list = String(sp(name).moves || '').split(',').map(s => s.match(/^\s*Lv\.(\d+) - (.+?)\s*$/)).filter(Boolean);
    if (!list.length) return '<p class="mut">Moveset absent du sheet.</p>';
    const known = new Set((m?.moves || []).map(norm));
    const next = m?.level ? list.find(x => +x[1] > m.level) : null;
    return `<ul class="moves">${list.map(x => {
      const cls = known.has(norm(x[2])) ? 'has' : next && x[1] === next[1] ? 'next' : m?.level && +x[1] <= m.level ? 'past' : '';
      return `<li class="${cls}"><span>${x[1]}</span>${esc(x[2])}</li>`;
    }).join('')}</ul>`;
  };
  const evoLines = name => {
    const out = all.filter(p => norm(p.from) === norm(name));
    return out.length ? out.map(p => `<div class="evo-next">→ <b>${esc(p.to)}</b> <span>${esc(p.how)}</span></div>`).join('') : '<div class="evo-next mut">Pas d\'évolution listée</div>';
  };
  const card = (name, m) => `<div class="card poke mv" style="--c:${tc(name)}"><div class="mv-head">${sprite(name)}<div><b>${esc(m?.nick || name)}</b> <span class="mut">${m ? esc(name) + (m.level ? ' · N.' + m.level : '') : ''}</span><div>${types(name)}</div></div></div>${evoLines(name)}${moveList(name, m)}</div>`;

  const results = S => {
    const nq = norm(q), hit = s => norm(s).includes(nq);
    if (view === 'mine') {
      if (nq) {
        const found = [...new Set([...names, ...Object.keys(window.DATA.species)])].filter(hit).slice(0, 12);
        return found.length ? `<div class="cards">${found.map(n => card(n)).join('')}</div>` : '<p class="mut">Aucun Pokémon trouvé.</p>';
      }
      const mine = S.mons.filter(m => !m.dead && m.present).sort((a, b) => (b.where === 'party') - (a.where === 'party'));
      return mine.length ? `<p class="mut legend"><i class="has"></i>Attaque connue <i class="next"></i>Prochaine à apprendre</p><div class="cards">${mine.map(m => card(m.species, m)).join('')}</div>`
        : '<p class="mut">Aucun Pokémon pour l\'instant. Cherche un nom ci-dessus.</p>';
    }
    const list = (view === 'level' ? LEVEL : ITEM).filter(p => !nq || hit(p.from) || hit(p.to) || hit(p.how));
    if (view === 'level') return table(['Pokémon', 'Évolue en', 'Condition'], list.map(p => `<tr><td>${sprite(p.from)} ${esc(p.from)}</td><td><b>${esc(p.to)}</b></td><td class="wrap">${esc(p.how).replace(/\n/g, '<br>')}</td></tr>`));
    const by = new Map();
    for (const p of list) { if (!by.has(p.how)) by.set(p.how, []); by.get(p.how).push(p); }
    return `<div class="cards">${[...by].sort((a, b) => a[0].localeCompare(b[0])).map(([how, l]) => {
      const m = how.match(/^(.*?)\s*\((.*)\)\s*$/);
      return `<div class="card"><h3 class="evo-item">${esc(m ? m[1] : how)}</h3>${m ? `<div class="mut">${esc(m[2])}</div>` : ''}${l.map(p => `<div class="evo-next">${esc(p.from)} → <b>${esc(p.to)}</b></div>`).join('')}</div>`;
    }).join('')}</div>`;
  };

  views[NAME] = S => `<div class="bar-tools">${[['mine', 'Mes Pokémon'], ['level', 'Par niveau'], ['item', 'Par objet']].map(([k, t]) => `<button data-evo="${k}" class="${k === view ? 'on' : ''}">${t}</button>`).join('')}
    <input type="search" id="evoq" placeholder="Chercher un Pokémon…" value="${esc(q)}"></div><div id="evores">${results(S)}</div>`;
  document.addEventListener('click', e => { if (e.target.dataset.evo) { view = e.target.dataset.evo; render(); } });
  document.addEventListener('input', e => { if (e.target.id === 'evoq') { q = e.target.value; $('#evores').innerHTML = results(compute()); } });
  render();
})();
