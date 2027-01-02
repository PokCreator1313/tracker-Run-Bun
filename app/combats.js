// onglet Dresseurs en cartes dépliables, avec K.O. et notes
(() => {
  const FR = { Acier:'Steel', Combat:'Fighting', Dragon:'Dragon', Eau:'Water', Electrik:'Electric', Fee:'Fairy', Feu:'Fire', Glace:'Ice', Insecte:'Bug', Normal:'Normal', Plante:'Grass', Poison:'Poison', Psy:'Psychic', Roche:'Rock', Sol:'Ground', Spectre:'Ghost', Tenebres:'Dark', Vol:'Flying' };
  const COL = ['#d5423c', '#c4ab45', '#f7d02c', '#a8a77a', '#ee8130', '#a98ff3', '#f95587', '#6390f0', '#7a4dff'];
  let filtre = 'tous', opt = true;
  const ouverts = () => store('fight.open') || {};
  function lire(m) {
    const [, name, lv, item, reste] = m.match(/^(.*?) Lv\.(\d+)(?: @([^:]+))?:? ?(.*)$/);
    const fin = reste.match(/\[([^\]]*)\]\s*$/), moves = reste.replace(/\[[^\]]*\]\s*$/, '').split(',').map(x => x.trim()).filter(Boolean);
    const [nature, ability] = fin ? fin[1].split('|') : [];
    return { name, lv, item, moves, nature, ability };
  }
  const fini = c => battusEnJeu().has(c.t) || !c.left.length || c.values.every(v => v.v !== '');
  views['Dresseurs'] = S => {
    const split = D.splits[trainerSplit], cells = S.cells[trainerSplit], notes = store('notes') || {}, o = ouverts();
    const suivant = cells.findIndex(c => !fini(c) && !/\[Optional\]/.test(c.t.name));
    const onglets = D.splits.map((s, i) => `<button data-split="${i}" class="${i === trainerSplit ? 'on' : ''}" style="--c:${COL[i]}"><i></i>${esc(s.name)} <small>${S.cells[i].filter(fini).length}/${s.trainers.length}</small></button>`).join('');
    let route = '', html = `<div class="cb"><div class="cb-bar">${onglets}</div><div class="cb-filtres"><div class="cb-bar">${[['tous', 'Tous'], ['faire', 'À faire'], ['boss', 'Boss']].map(([k, n]) => `<button data-filtre="${k}" class="${k === filtre ? 'on' : ''}">${n}</button>`).join('')}</div><label><input type="checkbox" id="cb-opt" ${opt ? 'checked' : ''}> Montrer les optionnels</label></div>`;
    split.trainers.forEach((t, j) => {
      const c = cells[j], ok = fini(c), boss = /\[Boss\]|^Elite Four/.test(t.name), k = trainerSplit + '|' + t.name;
      if ((filtre === 'faire' && ok) || (filtre === 'boss' && !boss) || (!opt && /\[Optional\]/.test(t.name))) return;
      if (t.route !== route) { route = t.route; html += `<h2>${esc(route)}</h2>`; }
      const mons = t.mons.map(lire), ouvert = k in o ? o[k] : j === suivant, idx = (window.CALC_IDX || {})[split.name + '|' + t.name];
      html += `<article class="cb-f ${ouvert ? 'ouvert' : ''} ${ok ? 'ok' : ''} ${j === suivant ? 'next' : ''} ${boss ? 'boss' : ''}">
        <div class="cb-h" data-fight="${esc(k)}" data-o="${ouvert ? 1 : ''}"><div class="cb-nom"><b>${ok ? '✓ ' : ''}${esc(t.name)}</b>${ouvert ? '' : `<small>${mons.map(m => esc(m.name) + ' ' + m.lv).join(', ')}</small>`}</div>
        ${j === suivant ? '<em>Suivant</em>' : ''}<span class="cb-mini">${mons.map(m => sprite(m.name)).join('')}</span>${idx == null ? '' : `<button data-calc="${idx}">Calc</button>`}${notes[k] ? '<span title="Note écrite">📝</span>' : ''}</div>`;
      if (ouvert) html += `<div class="cb-corps"><div class="cb-mons">${mons.map((m, n) => {
        const v = c.values[n];
        return `<div class="cb-mon" style="--c:${tc(m.name)}"><div class="cb-tete">${sprite(m.name)}<div><b>${esc(m.name)}</b> <small>Lv ${m.lv}</small><div>${types(m.name)}</div><small>${esc(m.ability || '')}</small></div></div>
          <small>${esc([m.nature, m.item && '@ ' + m.item].filter(Boolean).join(' · '))}</small>
          <ul>${m.moves.map(x => `<li><i style="background:${TC[FR[(window.MOVE_TYPES || {})[x]]] || '#888'}"></i>${esc(x)}</li>`).join('')}</ul>
          <div class="cb-ko"><input inputmode="numeric" maxlength="3" placeholder="Qui a fait le K.O. ? (n°)" data-cell="${esc(v.key)}" data-base="${v.base}" value="${v.v}"><span>${esc(v.name)}</span></div></div>`; }).join('')}</div>
        <div class="cb-notes"><b>Notes</b><textarea data-note="${esc(k)}" placeholder="Lead, switchs, attaques à surveiller…">${esc(notes[k] || '')}</textarea></div></div>`;
      html += '</article>';
    });
    return html + '</div>';
  };
  function ouvrirCalc(idx) {
    try { localStorage.setItem('rnb_selected_trainer_idx', String(idx)); localStorage.setItem('rnb_selected_team_v1', '[]'); } catch { }
    document.querySelector('nav [data-tab="Calculateur"]') || [...document.querySelectorAll('nav .tabs button')].find(b => b.textContent === 'Calculateur')?.click();
    tab = 'Calculateur'; render();
    let n = 0;
    const essayer = () => { const w = document.querySelector('iframe')?.contentWindow; if (w && w.selectTrainerByIdx && w.document.readyState === 'complete') w.selectTrainerByIdx(idx); else if (n++ < 40) setTimeout(essayer, 250); };
    essayer();
  }
  document.addEventListener('click', e => {
    const calc = e.target.closest('[data-calc]'), f = e.target.closest('[data-filtre]'), h = e.target.closest('[data-fight]');
    if (calc) return ouvrirCalc(+calc.dataset.calc);
    if (f) { filtre = f.dataset.filtre; render(); }
    else if (h) { const o = ouverts(); o[h.dataset.fight] = !h.dataset.o; store('fight.open', o); render(); }
    else { const s = e.target.closest('[data-split]'); if (s && e.target !== s) { trainerSplit = +s.dataset.split; render(); } }
  });
  document.addEventListener('change', e => { if (e.target.id === 'cb-opt') { opt = e.target.checked; render(); } });
  document.addEventListener('input', e => {
    const k = e.target.dataset.note; if (k === undefined) return;
    const n = store('notes') || {}; if (e.target.value) n[k] = e.target.value; else delete n[k]; store('notes', n);
  });
  // une mise à jour du jeu ne doit pas faire perdre le curseur pendant qu'on écrit une note
  const avant = render;
  render = function () {
    const a = document.activeElement, k = a?.dataset?.note, p = k === undefined ? 0 : a.selectionStart;
    avant();
    if (k !== undefined) { const t = document.querySelector(`[data-note="${CSS.escape(k)}"]`); if (t) { t.focus(); t.setSelectionRange(p, p); } }
  };
  render();
})();
