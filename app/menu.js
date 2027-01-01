// menu en haut avec listes déroulantes. Ne modifie pas le tracker.
(() => {
  const GROUPS = [
    ['Accueil'], ['Pokémon'], ['Box Overview'], ['Leaderboard'], ['Rencontres'], ['Dresseurs'],
    ['Champions', SPLITS],
    ['Stats avancées', ['Stats avancées', 'Apparitions', 'Boss']],
    ['Historique', ['Cimetière', 'Archive']],
    ['Inventaire', ['Objets', 'Candy / Scale']],
    ['Guides', ['Evolutions & movesets', 'Moves', 'IA', 'Bugs', 'Misc']],
    ['Plus', []],
  ];
  const nav = document.getElementById('nav'), main = document.getElementById('main');
  let openGrp = null;
  const openDocs = new Set();
  document.documentElement.classList.add('topnav');

  function build() {
    const btns = new Map([...nav.querySelectorAll('button[data-tab]')].map(b => [b.dataset.tab, b]));
    if (!btns.size) return;
    const listed = new Set(GROUPS.flatMap(([n, l]) => l || [n]));
    const out = [];
    for (const [name, list] of GROUPS) {
      if (!list) { if (btns.has(name)) out.push(btns.get(name)); continue; }
      const items = (name === 'Plus' ? [...btns.keys()].filter(k => !listed.has(k)) : list).map(k => btns.get(k)).filter(Boolean);
      if (!items.length) continue;
      const box = document.createElement('div'); box.className = 'grp' + (openGrp === name ? ' open' : '');
      const head = document.createElement('button'); head.type = 'button'; head.dataset.grp = name;
      const cur = items.find(b => b.classList.contains('on'));
      head.className = cur ? 'on' : '';
      head.textContent = (cur ? `${name} · ${cur.dataset.tab}` : name) + ' ▾';
      const menu = document.createElement('div'); menu.className = 'menu'; menu.append(...items);
      box.append(head, menu); out.push(box);
    }
    nav.replaceChildren(...out);
  }
  function setOpen(name) {
    openGrp = name;
    nav.querySelectorAll('.grp').forEach(g => g.classList.toggle('open', g.firstChild.dataset.grp === name));
  }
  // capture : passe avant le gestionnaire du tracker, qui reconstruit le menu
  document.addEventListener('click', e => {
    const head = e.target.closest('[data-grp]');
    if (head) setOpen(openGrp === head.dataset.grp ? null : head.dataset.grp);
    else setOpen(null);
    const a = e.target.closest('.doc a[href^="#"]');
    if (a) {
      const t = document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
      const d = t && t.closest('details');
      if (d) { d.open = true; openDocs.add(d.dataset.k); e.preventDefault(); t.scrollIntoView(); }
    }
  }, true);
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setOpen(null); });

  // Bugs et IA : chaque catégorie se déplie au clic
  function fold() {
    main.querySelectorAll('.doc > section').forEach(s => {
      const h = s.querySelector('h1'); if (!h) return;
      const d = document.createElement('details'), sum = document.createElement('summary');
      d.style.cssText = s.style.cssText; d.dataset.k = h.id; d.open = openDocs.has(h.id);
      d.addEventListener('toggle', () => d.open ? openDocs.add(d.dataset.k) : openDocs.delete(d.dataset.k));
      sum.append(h); d.append(sum, ...s.childNodes); s.replaceWith(d);
    });
    // le sommaire de l'IA ferait doublon avec les titres repliables
    const doc = main.querySelector('.doc.ai');
    if (doc && !doc.querySelector(':scope > details.toc')) {
      const start = [...doc.children].find(c => c.textContent.trim() === 'Sommaire');
      if (start) {
        const toc = document.createElement('details'), sum = document.createElement('summary');
        toc.className = 'toc'; sum.textContent = 'Sommaire'; toc.append(sum);
        while (start.nextElementSibling && start.nextElementSibling.tagName !== 'DETAILS') toc.append(start.nextElementSibling);
        start.replaceWith(toc);
      }
    }
  }
  const obs = new MutationObserver(() => { obs.disconnect(); build(); fold(); watch(); });
  const watch = () => { obs.observe(nav, { childList: true }); obs.observe(main, { childList: true }); };
  build(); fold(); watch();
})();

// page d'accueil
(() => {
  // Level caps : onglet Misc du sheet (le dernier de chaque liste est le champion)
  const CAPS = [
    [['Grunt Aqua (Route 104)', 12], ['Grunts Aqua (Musée)', 17], ['Champion Brawly', 21]],
    [['Championne Roxanne', 25]],
    [['Chelle (Route 117)', 32], ['Champion Wattson', 35]],
    [['Rival (Piste cyclable)', 38], ['Champion Norman', 42]],
    [['Vito (Autéquia)', 48], ['Maxie (Mont Chimnée)', 54], ['Championne Flannery', 57]],
    [['Shelley (Centre Météo)', 65], ['Rival (Route 119)', 66], ['Championne Winona', 69]],
    [['Rival (Nénucrique)', 73], ['Arthur (Mont Mémoria)', 76], ['Maxie (Planque Magma)', 79], ['Matt (Planque Aqua)', 81], ['Champions Tate & Liza', 85]],
    [['Arthur (Caverne Fondmer)', 89], ['Champion Juan', 91]],
    [['Vito (Route Victoire)', 95], ['Maître Marc', 99]],
  ];
  const beaten = (S, i, j) => !S.cells[i][j].left.length || S.cells[i][j].values.every(v => v.v !== '');
  const card = m => `<div class="mon-card${m.where === 'party' ? ' party' : ''}" style="--c:${tc(m.species)}">${sprite(m.species)}<div><b>${esc(m.nick || m.species)}</b><span>${esc(m.species)}${m.level ? ' · N.' + m.level : ''}</span></div></div>`;

  views['Accueil'] = S => {
    const i = Math.min(S.hidden ? 0 : live.badges || 0, D.splits.length - 1), split = D.splits[i];
    const alive = S.mons.filter(m => !m.dead && m.present).sort((a, b) => (a.where === 'party' ? a.pos : 99) - (b.where === 'party' ? b.pos : 99));
    const dead = S.mons.filter(m => m.dead);
    const caps = CAPS[i], last = caps[caps.length - 1];
    const j = split.trainers.findIndex((t, k) => !beaten(S, i, k) && !t.name.includes('[Optional]'));
    const next = split.trainers[j];
    return `<div class="home-page">
      <section class="home-box cap"><b class="big">${last[1]}</b><div><b>Level cap</b><span>jusqu'à : ${esc(last[0])}</span>${caps.length > 1 ? `<span>avant : ${caps.slice(0, -1).map(c => `${esc(c[0])} ${c[1]}`).join(' · ')}</span>` : ''}</div>
        <div class="count"><b>${alive.length}</b><span>vivants</span></div><div class="count"><b>${dead.length}</b><span>morts</span></div></section>
      <section class="home-box"><header><h2>Box</h2><button data-tab="Box Overview">Ouvrir la box</button></header>
        <div class="mon-grid">${alive.map(card).join('') || '<p class="mut">Aucun Pokémon pour l\'instant.</p>'}</div></section>
      ${next ? `<section class="home-box next"><div><span>Prochain combat · ${esc(next.route)}</span><b>${esc(next.name)}</b></div><div class="foes">${next.mons.map(x => { const n = x.split(' Lv.')[0]; return `<figure title="${esc(x)}">${sprite(n)}<figcaption>${esc(n)}</figcaption></figure>`; }).join('')}</div></section>` : ''}
      <div class="champs">${D.splits.map((s, k) => { const won = s.trainers.filter((t, n) => beaten(S, k, n)).length, col = TC[GYM[k]];
        return `<button data-tab="${esc(s.name)}" class="${k === i ? 'now' : ''}" style="--c:${col}"><b>${esc(s.name)}</b><span>${won}/${s.trainers.length}</span><i><u style="width:${100 * won / s.trainers.length}%"></u></i></button>`; }).join('')}</div>
      <section class="home-box"><header><h2>Cimetière</h2></header>${dead.length ? `<div class="mon-grid">${dead.map(card).join('')}</div>` : '<p class="mut">Personne pour l\'instant. Pourvu que ça dure.</p>'}</section>
    </div>`;
  };
  const mark = () => document.documentElement.classList.toggle('home', tab === 'Accueil');
  new MutationObserver(mark).observe(document.getElementById('main'), { childList: true });
  tab = 'Accueil'; render(); mark();
})();
