// Accueil avec carte de dresseur, et box en fiches.
(() => {
  const CAPS = [['Champion Brawly', 21], ['Championne Roxanne', 25], ['Champion Wattson', 35], ['Champion Norman', 42], ['Championne Flannery', 57],
    ['Championne Winona', 69], ['Champions Tate & Liza', 85], ['Champion Juan', 91], ['Maître Marc', 99]];
  const COULEURS = { vert: '#3fae7c', rouge: '#d96060', bleu: '#5b8def', or: '#d9a93a', violet: '#9b76d9' };
  const pref = () => Object.assign({ nom: 'Dresseur', perso: 'brendan', couleur: 'vert', verso: false }, store('carte') || {});
  const save = p => { store('carte', Object.assign(pref(), p)); render(); };
  const beaten = (S, i, j) => battusEnJeu().has(D.splits[i].trainers[j]) || !S.cells[i][j].left.length || S.cells[i][j].values.every(v => v.v !== '');
  const heures = s => s >= 0 ? `${Math.floor(s / 3600)} h ${String(Math.floor(s / 60) % 60).padStart(2, '0')}` : '–';
  const vivants = S => S.mons.filter(m => !m.dead && m.present).sort((a, b) => (a.where === 'party' ? a.pos : 99) - (b.where === 'party' ? b.pos : 99));
  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
  const chiffre = (v, l) => `<div class="tc-n"><b>${v}</b><small>${l}</small></div>`;

  function carte(S) {
    const p = pref(), i = Math.min(S.hidden ? 0 : live.badges || 0, D.splits.length - 1);
    const total = D.splits.reduce((a, s) => a + s.trainers.length, 0);
    const gagnes = D.splits.reduce((a, s, k) => a + s.trainers.filter((t, j) => beaten(S, k, j)).length, 0);
    const battus = S.hidden ? 0 : Math.max(gagnes, (live.defeated || []).length), pct = Math.round(100 * battus / total), morts = S.mons.filter(m => m.dead).length, alive = vivants(S);
    const top = [...S.mons].sort((a, b) => b.total - a.total || !!a.dead - !!b.dead).slice(0, 6);
    const pal = top[0];
    const badges = S.hidden ? 0 : live.badges || 0;
    const recto = `<div class="tc-corps">
      <div class="tc-perso"><img class="qui" src="https://play.pokemonshowdown.com/sprites/trainers/${p.perso}-gen3.png" alt="" onerror="this.remove()">${pal ? `<span class="pal">${sprite(pal.species)}</span>` : ''}</div>
      <div class="tc-infos"><input class="tc-nom" maxlength="14" value="${esc(p.nom)}" aria-label="Nom du dresseur">
        <div class="tc-2"><div class="tc-c"><small>Temps de jeu</small><b>${heures(live.playTime)}</b></div><div class="tc-c"><small>Level cap</small><b><em>${CAPS[i][1]}</em> ${esc(CAPS[i][0])}</b></div></div>
        <div class="tc-c tc-combats"><i class="rond" style="--v:${pct}"><b>${pct} %</b></i><span><small>Combats</small><b>${battus} / ${total}</b><small>${total - battus} restants</small></span></div>
        <div class="tc-3">${chiffre(alive.length, 'vivants')}${chiffre(morts, pluriel(morts, 'mort').split(' ')[1])}${chiffre(S.nKills, 'KO')}</div></div>
      <div class="tc-droite"><h3>Top tueurs</h3><div class="tc-6">${top.map(m => `<div class="tc-m${m.dead ? ' mort' : ''}" style="--c:${tc(m.species)}">${sprite(m.species)}<b>${esc(m.nick || m.species)}</b><small>${m.total} KO</small></div>`).join('')}${'<div class="tc-m vide"></div>'.repeat(6 - top.length)}</div>
        <h3>Badges <span>${Math.min(badges, 8)} / 8</span></h3><ol class="tc-badges">${SPLITS.slice(0, 8).map((n, k) => `<li class="${k < badges ? 'on' : ''}" style="--c:${TC[['Fighting','Rock','Electric','Normal','Fire','Flying','Psychic','Water'][k]]}"><i></i><small>${esc(n)}</small></li>`).join('')}</ol></div></div>`;
    const best = top[0], entre = [...S.mons].sort((a, b) => b.ent - a.ent)[0], boss = [...S.mons].sort((a, b) => b.bk - a.bk)[0];
    const ligne = (l, v, s) => `<div class="tc-c"><small>${l}</small><b>${v}</b>${s ? `<small>${s}</small>` : ''}</div>`;
    const verso = `<div class="tc-verso">${ligne('Captures', S.mons.length)}${ligne('Survivants', S.mons.length ? Math.round(100 * alive.length / S.mons.length) + ' %' : '–', pluriel(morts, 'mort'))}
      ${ligne('Meilleur tueur', best?.total ? esc(best.nick || best.species) : '–', best?.total ? best.total + ' KO' : '')}${ligne('Contre les boss', boss?.bk ? esc(boss.nick || boss.species) : '–', boss?.bk ? boss.bk + ' KO' : '')}
      ${ligne('Le plus envoyé', entre?.ent ? esc(entre.nick || entre.species) : '–', entre?.ent ? pluriel(entre.ent, 'entrée') : '')}${ligne('Split en cours', esc(SPLITS[i]))}
      <div class="tc-c"><small>Personnage</small><span>${['brendan', 'may'].map(g => `<button data-perso="${g}" class="${p.perso === g ? 'on' : ''}">${g === 'may' ? 'Flora' : 'Brice'}</button>`).join('')}</span></div>
      <div class="tc-c"><small>Couleur</small><span>${Object.entries(COULEURS).map(([k, v]) => `<button class="pastille${p.couleur === k ? ' on' : ''}" data-couleur="${k}" style="--p:${v}" aria-label="${k}"></button>`).join('')}</span></div></div>`;
    return `<section class="tc" style="--tc:${COULEURS[p.couleur]}"><header><h2>Carte de dresseur</h2><span class="tc-onglets"><button data-face="0" class="${p.verso ? '' : 'on'}">Recto</button><button data-face="1" class="${p.verso ? 'on' : ''}">Verso</button></span></header>${p.verso ? verso : recto}</section>`;
  }

  const tuile = m => `<div class="tuile${m.where === 'party' ? ' eq' : ''}${m.dead ? ' mort' : ''}" style="--c:${tc(m.species)}">${sprite(m.species)}<div><b>${esc(m.nick || m.species)}</b><small>${esc(m.species)}${m.level ? ' · N.' + m.level : ''}</small></div></div>`;

  views['Accueil'] = S => {
    const i = Math.min(S.hidden ? 0 : live.badges || 0, D.splits.length - 1), split = D.splits[i];
    const alive = vivants(S), dead = S.mons.filter(m => m.dead);
    const next = split.trainers.find((t, k) => !beaten(S, i, k) && !t.name.includes('[Optional]'));
    return `<div class="essai">${carte(S)}
      <section class="bloc"><header><h2>Box</h2><button data-tab="Box Overview">Ouvrir la box</button></header><div class="tuiles">${alive.map(tuile).join('') || '<p class="mut">Aucun Pokémon pour l\'instant.</p>'}</div></section>
      ${next ? `<section class="bloc suivant"><div><small>Prochain combat · ${esc(next.route)}</small><b>${esc(next.name)}</b></div><div class="en-face">${next.mons.map(x => { const n = x.split(' Lv.')[0]; return `<figure title="${esc(x)}">${sprite(n)}<figcaption>${esc(n)}</figcaption></figure>`; }).join('')}</div></section>` : ''}
      <div class="splits">${D.splits.map((s, k) => { const won = s.trainers.filter((t, n) => beaten(S, k, n)).length;
        return `<button data-tab="${esc(s.name)}" class="${k === i ? 'now' : ''}" style="--c:${TC[['Fighting','Rock','Electric','Normal','Fire','Flying','Psychic','Water','Dragon'][k]]}"><b>${esc(s.name)}</b><span>${won}/${s.trainers.length}</span><i><u style="width:${100 * won / s.trainers.length}%"></u></i></button>`; }).join('')}</div>
      ${dead.length ? `<section class="bloc"><header><h2>Cimetière</h2></header><div class="tuiles">${dead.map(tuile).join('')}</div></section>` : ''}</div>`;
  };

  let filtre = 'tous', tri = 'equipe';
  views['Box Overview'] = S => {
    const F = { tous: ['Tous', () => true], equipe: ['Équipe', m => !m.dead && m.where === 'party'], vivants: ['Vivants', m => !m.dead], morts: ['Morts', m => m.dead] };
    const T = { equipe: ['Équipe d\'abord', (a, b) => !!a.dead - !!b.dead || (a.where === 'party' ? a.pos : 99) - (b.where === 'party' ? b.pos : 99)], ko: ['Par KO', (a, b) => b.total - a.total], niveau: ['Par niveau', (a, b) => (b.level || 0) - (a.level || 0)], nom: ['Par nom', (a, b) => (a.nick || a.species).localeCompare(b.nick || b.species)] };
    const tous = S.mons.filter(m => m.present || m.dead), list = tous.filter(F[filtre][1]).sort(T[tri][1]), alive = vivants(S);
    const fiche = m => `<article class="fiche${m.dead ? ' mort' : ''}" style="--c:${tc(m.species)}">
      <div class="haut">${sprite(m.species)}<div class="qui"><b>${esc(m.nick || m.species)}</b><small>${esc(m.species)}${m.level ? ' · N.' + m.level : ''}</small><span>${types(m.species)}</span></div><div class="ko"><b>${m.total}</b><small>KO</small></div></div>
      <div class="det2"><span>${esc(m.ability || '')}</span>${m.item ? tenu(m.item) : ''}</div><div class="att">${(m.moves || []).map(x => `<i>${esc(x)}</i>`).join('')}</div>
      <footer><small>${esc(m.location || '?')}</small>${m.where === 'party' && !m.dead ? '<em>Équipe</em>' : ''}<button class="state ${m.dead ? 'ko' : 'ok'}" data-dead="${m.pid}" data-v="${m.dead ? 0 : 1}">${m.dead ? 'Mort' : 'Vivant'}</button></footer></article>`;
    const count = {}; alive.forEach(m => (sp(m.species).types || []).forEach(t => count[t] = (count[t] || 0) + 1));
    const AB = { 'Shell/Battle Armor': ['shellarmor', 'battlearmor'] };
    const outils = D.boxMoves.filter(x => x !== 'Abilities').map(x => {
      const keys = AB[x] || [norm(x)];
      const who = alive.filter(m => keys.includes(norm(m.ability || '')) || (m.moves || []).some(v => keys.includes(norm(v))) || x === 'Momentum' && (m.moves || []).some(v => ['uturn','voltswitch','flipturn','partingshot','teleport','batonpass'].includes(norm(v))));
      return { x, who };
    });
    return `<div class="essai"><div class="barre"><span class="tc-onglets">${Object.entries(F).map(([k, [t, f]]) => `<button data-filtre="${k}" class="${k === filtre ? 'on' : ''}">${t} <small>${tous.filter(f).length}</small></button>`).join('')}</span>
      <select id="tri" aria-label="Trier">${Object.entries(T).map(([k, [t]]) => `<option value="${k}"${k === tri ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="fiches">${list.map(fiche).join('') || '<p class="mut">Rien ici.</p>'}</div>
      <div class="deux"><section class="bloc"><header><h2>Types en vie</h2></header><div class="types">${Object.keys(TC).map(t => `<div class="${count[t] ? '' : 'zero'}">${badge(t)}<b>${count[t] || 0}</b></div>`).join('')}</div></section>
        <section class="bloc"><header><h2>Attaques et talents utiles</h2></header><div class="outils">${outils.map(o => `<div class="${o.who.length ? '' : 'zero'}"><b>${esc(o.x)}</b><small>${o.who.length ? o.who.map(m => esc(m.nick || m.species)).join(', ') : 'personne'}</small></div>`).join('')}</div></section></div></div>`;
  };

  document.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = b.dataset;
    if (d.face) save({ verso: d.face === '1' });
    if (d.perso) save({ perso: d.perso });
    if (d.couleur) save({ couleur: d.couleur });
    if (d.filtre) { filtre = d.filtre; render(); }
  });
  document.addEventListener('change', e => {
    if (e.target.classList.contains('tc-nom')) save({ nom: e.target.value.trim().slice(0, 14) || 'Dresseur' });
    if (e.target.id === 'tri') { tri = e.target.value; render(); }
  });
  tab = 'Accueil'; render();
})();
