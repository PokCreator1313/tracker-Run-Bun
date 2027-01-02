// Suivi des runs (nouvelle partie détectée toute seule, wipe, runs perdues).
(() => {
  const lire = () => store('suivi') || { runs: [], attente: null };
  const ecrire = s => store('suivi', s);
  const jour = () => new Date().toLocaleDateString('fr-FR');
  const duree = s => s >= 0 ? `${Math.floor(s / 3600)} h ${String(Math.floor(s / 60) % 60).padStart(2, '0')}` : '–';

  // copie compacte de la run affichée : elle reste intacte même si le jeu repart de zéro
  function photo(r) {
    if (live.run !== r.key) return;
    const S = compute();
    r.badges = live.badges || 0; r.pt = live.playTime; r.combats = (live.defeated || []).length; r.ko = S.nKills;
    r.mons = S.mons.filter(m => m.present || m.dead).map(m => ({ species: m.species, nick: m.nick, level: m.level, total: m.total, dead: m.dead ? String(m.dead) : '', eq: m.where === 'party', lieu: m.location }));
  }

  function nouvelle(s, id) {
    const deja = s.runs.filter(r => r.id === id).length;
    const n = Math.max(0, ...s.runs.map(r => r.n)) + 1;
    const r = { key: deja ? `${id}#${deja + 1}` : id, id, n, nom: 'Run ' + n, statut: 'encours', debut: jour(), mons: [], pt: 0, badges: 0, ko: 0 };
    s.runs.push(r);
    return r;
  }

  // à quelle run appartient la partie ouverte dans mGBA ?
  function choisir(data) {
    const s = lire(), id = data.run;
    if (s.attente) {
      if (s.attente.id === id && data.playTime >= s.attente.pt) return { s, r: s.runs.find(x => x.key === s.attente.key), fige: true };
      s.attente = null;
    }
    const memes = s.runs.filter(x => x.id === id), finie = memes.at(-1);
    let r = memes.filter(x => x.statut === 'encours').at(-1);
    if (!r && finie && data.playTime >= finie.pt) return { s, r: finie, fige: true };
    if (!r) r = nouvelle(s, id);
    // même dresseur, mais temps de jeu reparti en arrière avec un seul Pokémon : on demande
    const debut = data.mons.length <= 1 && r.mons.length > 1 && data.playTime < r.pt;
    if (debut && r.refus !== true) r.doute = true;
    if (!debut) { delete r.doute; delete r.refus; }
    return { s, r, fige: !!r.doute };
  }

  const base = window.onLive;
  let dernier = null;
  window.onLive = data => {
    if (!data || !data.run) return base(data);
    dernier = data;
    const { s, r, fige } = choisir(data);
    ecrire(s);
    base({ ...data, run: r.key });
    if (!fige) { photo(r); ecrire(s); }
    bandeau();
  };

  function perdre(key) {
    const s = lire(), r = s.runs.find(x => x.key === key);
    if (!r) return;
    if (!r.doute) photo(r);
    const douteux = r.doute;
    r.statut = 'perdue'; r.fin = jour(); delete r.doute;
    // on attend que le jeu reparte avant d'ouvrir la suivante (sauf s'il est déjà reparti)
    if (!douteux && dernier && dernier.run === r.id) s.attente = { id: r.id, key: r.key, pt: r.pt };
    ecrire(s);
    store('hidden', r.key);
    if (dernier) window.onLive(dernier);
    render();
  }

  function bandeau() {
    const s = lire(), r = s.runs.find(x => x.doute);
    let el = document.getElementById('bandeau-run');
    if (!r && !s.attente) return el?.remove();
    if (!el) { el = document.createElement('div'); el.id = 'bandeau-run'; document.querySelector('#nav').before(el); }
    el.innerHTML = r ? `<span>Ta partie est revenue au début. <b>${esc(r.nom)}</b> est perdue ?</span><button data-run="perdre" data-key="${esc(r.key)}">Oui, nouvelle run</button><button data-run="continuer" data-key="${esc(r.key)}">Non, c'est la même</button>`
      : '<span>Run rangée dans les runs perdues. La suivante s\'ouvrira toute seule quand tu relanceras une partie.</span>';
  }

  const vignette = m => `<div class="tuile${m.dead ? ' mort' : ''}${m.eq && !m.dead ? ' eq' : ''}" style="--c:${tc(m.species)}">${sprite(m.species)}<div><b>${esc(m.nick || m.species)}</b><small>${m.level ? 'N.' + m.level + ' · ' : ''}${m.total} KO</small></div></div>`;
  const ETAT = { encours: 'En cours', perdue: 'Perdue', gagnee: 'Gagnée' };
  function carteRun(r, detail) {
    const vivants = r.mons.filter(m => !m.dead), morts = r.mons.filter(m => m.dead), actif = r.key === live.run;
    const equipe = r.mons.filter(m => m.eq), tueurs = [...r.mons].filter(m => m.total).sort((a, b) => b.total - a.total).slice(0, 6);
    const groupe = (t, l) => l.length ? `<h3>${t} <span>${l.length}</span></h3><div class="tuiles">${l.map(vignette).join('')}</div>` : '';
    const note = (store('notes') || {})['run|' + r.key] || '';
    return `<article class="bloc run ${r.statut}${actif ? ' actif' : ''}"><div class="run-tete"><span class="etat">${ETAT[r.statut]}</span><input class="run-nom" data-key="" data-nom="${esc(r.key)}" maxlength="30" value="${esc(r.nom)}" aria-label="Nom de la run"><small>${esc(r.debut)}${r.fin ? ' → ' + esc(r.fin) : ''}</small></div>
      <div class="run-chiffres">${[[duree(r.pt), 'de jeu'], [esc(SPLITS[Math.min(r.badges, SPLITS.length - 1)]), 'split'], [r.mons.length, 'captures'], [vivants.length, 'vivants'], [morts.length, 'morts'], [r.ko, 'KO']].map(([v, l]) => `<div class="tc-n"><b>${v}</b><small>${l}</small></div>`).join('')}</div>
      ${detail ? groupe('Cimetière', morts) + groupe('Dernière équipe', equipe) + groupe('Meilleurs tueurs', tueurs) + `<h3>Ce qui a mal tourné</h3><textarea data-note="run|${esc(r.key)}" placeholder="Le combat, le lead, ce que tu referais autrement…">${esc(note)}</textarea>` : `<div class="run-sprites">${(equipe.length ? equipe : vivants.slice(0, 6)).map(m => sprite(m.species)).join('')}</div>`}
      <div class="run-actions">${r.statut === 'encours' ? `<button class="rouge" data-run="wipe" data-key="${esc(r.key)}">Wipe</button><button data-run="gagner" data-key="${esc(r.key)}">Gagnée</button>` : `<button data-run="rouvrir" data-key="${esc(r.key)}">Rouvrir</button>`}<button data-run="supprimer" data-key="${esc(r.key)}">Supprimer</button></div></article>`;
  }

  views['Runs'] = () => {
    const l = [...lire().runs].reverse();
    return `<div class="essai">${l.map(r => carteRun(r, false)).join('') || '<p class="mut">Lance ta partie dans mGBA : la première run se crée toute seule.</p>'}</div>`;
  };
  views['Runs perdues'] = () => {
    const l = lire().runs.filter(r => r.statut === 'perdue').reverse();
    if (!l.length) return '<div class="essai"><section class="bloc"><h2>Aucune run perdue</h2><p class="mut">Quand tu perds, touche Wipe dans l\'onglet Runs : la run est rangée ici avec ses KO et son cimetière.</p></section></div>';
    const loin = Math.max(...l.map(r => r.badges));
    return `<div class="essai"><div class="run-chiffres">${[[l.length, 'runs perdues'], [l.reduce((a, r) => a + r.ko, 0), 'KO au total'], [l.reduce((a, r) => a + r.mons.filter(m => m.dead).length, 0), 'morts'], [esc(SPLITS[Math.min(loin, SPLITS.length - 1)]), 'meilleur split']].map(([v, t]) => `<div class="tc-n"><b>${v}</b><small>${t}</small></div>`).join('')}</div>${l.map(r => carteRun(r, true)).join('')}</div>`;
  };

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-run]');
    if (!b) return;
    const a = b.dataset.run, key = b.dataset.key, s = lire(), r = s.runs.find(x => x.key === key);
    if (!r) return;
    if (a === 'wipe') { if (confirm(`Wipe « ${r.nom} » ? Elle va dans les runs perdues.`)) perdre(key); return; }
    if (a === 'perdre') return perdre(key);
    if (a === 'continuer') { delete r.doute; r.refus = true; }
    if (a === 'gagner') { if (!confirm(`Marquer « ${r.nom} » comme gagnée ?`)) return; photo(r); r.statut = 'gagnee'; r.fin = jour(); }
    if (a === 'rouvrir') { if (store('hidden') === key) store('hidden', null); r.statut = 'encours'; delete r.fin; if (s.attente?.key === key) s.attente = null; }
    if (a === 'supprimer') { if (!confirm(`Supprimer « ${r.nom} » de la liste ?`)) return; s.runs = s.runs.filter(x => x !== r); if (s.attente?.key === key) s.attente = null; }
    ecrire(s);
    if (dernier) window.onLive(dernier);
    bandeau(); render();
  });
  document.addEventListener('change', e => {
    const key = e.target.dataset.nom;
    if (key === undefined) return;
    const s = lire(), r = s.runs.find(x => x.key === key);
    if (r) { r.nom = e.target.value.trim() || 'Run ' + r.n; ecrire(s); render(); }
  });
  render();
})();
