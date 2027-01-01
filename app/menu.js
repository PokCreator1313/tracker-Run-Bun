// menu en haut avec listes déroulantes. Ne modifie pas le tracker.
(() => {
  const GROUPS = [
    ['Accueil'], ['Pokémon'], ['Box Overview'], ['Leaderboard'], ['Rencontres'], ['Dresseurs'], ['Calculateur'],
    ['Champions', SPLITS],
    ['Stats avancées', ['Stats avancées', 'Apparitions', 'Boss', 'Cimetière', 'Archive']],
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
  const card = m => `<div class="mon-card${m.where === 'party' ? ' party' : ''}" style="--c:${tc(m.species)}"><span class="avec">${sprite(m.species)}${m.where === "party" ? tenu(m.item) : ""}</span><div><b>${esc(m.nick || m.species)}</b><span>${esc(m.species)}${m.level ? ' · N.' + m.level : ''}</span></div></div>`;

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

// Allègement : colonnes des splits, réglages sous ⚙, équipe masquée sur les pages de lecture
(() => {
  const root = document.documentElement, main = document.getElementById('main');
  const LECTURE = ['Rencontres', 'Dresseurs', ...SPLITS, 'Evolutions & movesets', 'Moves', 'IA', 'Bugs', 'Misc'];
  let details = false;
  function apply() {
    root.dataset.page = tab;
    root.classList.toggle('nohero', LECTURE.includes(tab));
    root.classList.toggle('details', details);
    if (tab === 'Leaderboard' && !main.querySelector('.det')) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'det'; b.textContent = details ? 'Masquer les splits' : 'Détails par split';
      b.addEventListener('click', () => { details = !details; b.textContent = details ? 'Masquer les splits' : 'Détails par split'; root.classList.toggle('details', details); });
      (main.querySelector('h2') || main.firstElementChild)?.before(b);
    }
  }
  new MutationObserver(apply).observe(main, { childList: true });
  apply();

  const gear = document.createElement('div'), btn = document.createElement('button'), panel = document.createElement('div');
  gear.className = 'gear'; btn.type = 'button'; btn.textContent = '⚙'; btn.title = 'Réglages'; btn.setAttribute('aria-label', 'Réglages');
  panel.hidden = true;
  panel.append(...['theme', 'save', 'load', 'backup', 'reset'].map(id => document.getElementById(id)).filter(Boolean));
  gear.append(btn, panel);
  document.querySelector('header').append(gear);
  btn.addEventListener('click', () => { panel.hidden = !panel.hidden; });
  document.addEventListener('click', e => { if (!gear.contains(e.target)) panel.hidden = true; });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') panel.hidden = true; });
})();

// Rencontres : liste des lieux à gauche, détail du lieu choisi à droite
(() => {
  const root = document.documentElement, main = document.getElementById('main');
  const FILTRES = [['todo', 'À faire'], ['done', 'Faits'], ['all', 'Tous']];
  let filtre = 'todo', aide = false, sel = null, scroll = 0;
  const make = (tag, cls) => { const e = document.createElement(tag); e.className = cls; if (tag === 'button') e.type = 'button'; return e; };
  // nombre de familles encore jamais capturées sur un lieu
  function nouvelles(S) {
    const picks = store('pick.' + live.run) || {};
    const owned = new Set([...S.mons.flatMap(m => family(m.species)), ...Object.values(picks).flatMap(family)].map(norm));
    return new Map(D.encounters.map(e => [e.loc, new Set(Object.values(e.methods).flat().filter(r => !owned.has(norm(r.mon))).map(r => family(r.mon)[0])).size]));
  }
  function choisir(loc) {
    sel = loc;
    store('open', { [loc]: true });
    document.getElementById('locs').innerHTML = locCards(compute());
  }
  function apply() {
    root.classList.toggle('aide', aide);
    const tools = tab === 'Rencontres' && main.querySelector('.bar-tools'), locs = main.querySelector('#locs');
    if (!tools || !locs) return;
    const hide = tools.querySelector('#hide');
    if (hide && hide.checked) { hide.checked = false; store('hideDone', false); render(); return; }
    if (!tools.querySelector('.filtres')) {
      const box = make('span', 'filtres'), help = make('button', 'help');
      for (const [id, label] of FILTRES) {
        const b = make('button', ''); b.dataset.f = id; b.dataset.label = label;
        b.addEventListener('click', () => { filtre = id; scroll = 0; sel = null; apply(); });
        box.append(b);
      }
      help.textContent = '?'; help.title = 'Aide';
      help.addEventListener('click', () => { aide = !aide; apply(); });
      tools.prepend(box); tools.append(help);
    }
    const cards = [...locs.querySelectorAll('.loc')];
    const done = cards.filter(c => c.classList.contains('done-loc')).length;
    const n = { all: cards.length, done, todo: cards.length - done };
    for (const b of tools.querySelectorAll('.filtres button')) {
      const text = `${b.dataset.label} ${n[b.dataset.f]}`;
      if (b.textContent !== text) b.textContent = text;
      b.classList.toggle('on', b.dataset.f === filtre);
    }
    const shown = cards.filter(c => filtre === 'all' || c.classList.contains('done-loc') === (filtre === 'done'));
    const name = c => c.querySelector('.head').dataset.open;
    // le lieu choisi reste affiché même s'il vient de passer dans « Faits »
    const cur = cards.find(c => name(c) === sel) || shown[0];
    if (cur) {
      sel = name(cur);
      if (cur.querySelector('.head').getAttribute('aria-expanded') !== 'true') { choisir(sel); return; }
      cur.classList.add('sel');
    }
    let list = main.querySelector('.lieux');
    if (!list) {
      list = make('div', 'lieux');
      list.addEventListener('scroll', () => { scroll = list.scrollTop; });
      list.addEventListener('click', e => { const b = e.target.closest('button[data-lieu]'); if (b) { choisir(b.dataset.lieu); apply(); } });
      locs.before(list);
    }
    const fam = nouvelles(compute()), num = new Map(D.encounters.map((e, i) => [e.loc, i + 1]));
    const html = shown.map(c => {
      const loc = name(c), fait = c.classList.contains('done-loc'), f = fam.get(loc);
      const info = fait ? c.querySelector('.head span').innerHTML : `${f} nouvelle${f > 1 ? 's' : ''} famille${f > 1 ? 's' : ''} possible${f > 1 ? 's' : ''}`;
      return `<button type="button" data-lieu="${esc(loc)}" class="${loc === sel ? 'on' : ''} ${fait ? 'fait' : ''}"><i>${num.get(loc)}</i><span><b>${esc(loc)}</b><small>${info}</small></span></button>`;
    }).join('') || '<p class="mut">Rien ici.</p>';
    if (list.dataset.html !== html) { list.dataset.html = html; list.innerHTML = html; list.scrollTop = scroll; }
  }
  new MutationObserver(apply).observe(main, { childList: true, subtree: true });
  apply();
})();

// rubrique Calculateur : calc.html reste chargé dans un cadre à part, pour ne pas repartir de zéro à chaque mise à jour
(() => {
  const main = document.getElementById('main');
  let cadre = null;
  views['Calculateur'] = () => '';
  function apply() {
    const ici = tab === 'Calculateur';
    if (ici && !cadre) {
      cadre = document.createElement('iframe');
      cadre.src = 'calc.html'; cadre.title = 'Calculateur de dégâts';
      cadre.style.cssText = 'display:block;width:100%;height:calc(100vh - 70px);border:0';
      main.after(cadre);
    }
    if (cadre) cadre.style.display = ici ? 'block' : 'none';
    main.style.display = ici ? 'none' : '';
    if (ici) document.documentElement.classList.add('nohero');
  }
  new MutationObserver(apply).observe(main, { childList: true });
  render(); apply();
})();
