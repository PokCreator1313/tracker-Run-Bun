// onglet Pokédex : Pokémon, attaques, talents
(() => {
  const FR = { Acier:'Steel', Combat:'Fighting', Dragon:'Dragon', Eau:'Water', Electrik:'Electric', Fee:'Fairy', Feu:'Fire', Glace:'Ice', Insecte:'Bug', Normal:'Normal', Plante:'Grass', Poison:'Poison', Psy:'Psychic', Roche:'Rock', Sol:'Ground', Spectre:'Ghost', Tenebres:'Dark', Vol:'Flying' };
  const CAT = c => /^phy/i.test(c) ? 'Physique' : /^sp/i.test(c) ? 'Spéciale' : 'Statut';
  const en = t => FR[t] || t;
  let vue = 'pokemon', q = '', type = '', obtenable = true, cat = '', tri = 'nom', max = 100;
  const simple = s => String(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
  let obt = null;
  function obtenables() {
    if (obt) return obt;
    obt = new Set();
    for (const x of D.encounters) for (const r of Object.values(x.methods).flat()) for (const f of family(r.mon)) obt.add(simple(f));
    return obt;
  }
  const aLe = n => obtenables().has(simple(n)) || obtenables().has(simple(n.replace(/-(Mega|Primal)(-[XY])?$/, '')));
  const talent = a => (DEX.ab[a.replace(/_/g, '')] || [a.replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase())])[0];
  const puces = () => `<div class="dx-types">${Object.keys(TC).filter(t => t in TC).map(t => `<button data-dtype="${t}" class="${type && type !== t ? 'off' : ''}" style="--c:${TC[t]}">${t}</button>`).join('')}</div>`;
  const compte = (n, mot) => `<p class="mut">${n} ${mot}</p>`;
  const plus = n => n > max ? `<button data-dplus="1">Afficher plus (${n - max} restants)</button>` : '';
  function liste() {
    const s = simple(q);
    if (vue === 'pokemon') {
      const l = DEX.sp.filter(([n, , ty, , ab]) => (!obtenable || aLe(n)) && (!type || ty.map(en).includes(type)) && (!s || simple(n).includes(s) || ab.some(a => simple(talent(a)).includes(s))));
      return compte(l.length, 'Pokémon') + `<div class="dx-box">${l.slice(0, max).map(([n, , ty, st, ab, id]) => `<div class="dx-p"><img loading="lazy" src="https://play.pokemonshowdown.com/sprites/gen5/${id}.png" alt="" onerror="this.style.visibility='hidden'">
        <div class="dx-n"><b>${esc(n)}</b><div>${ty.map(en).map(badge).join('')}</div><small>${esc([...new Set(ab.map(talent))].join(' · '))}</small></div>
        ${['PV', 'Atk', 'Déf', 'AtS', 'DéS', 'Vit'].map((h, i) => `<span><small>${h}</small><b>${st[i]}</b></span>`).join('')}<span class="tot"><b>${st.reduce((a, b) => a + b, 0)}</b><small>total</small></span></div>`).join('')}</div>` + plus(l.length);
    }
    if (vue === 'moves') {
      const l = DEX.mv.filter(([n, d, t, c]) => (!type || en(t) === type) && (!cat || CAT(c) === cat) && (!s || simple(n).includes(s) || simple(d).includes(s)));
      l.sort(tri === 'nom' ? (a, b) => a[0].localeCompare(b[0]) : (a, b) => (parseInt(b[4]) || 0) - (parseInt(a[4]) || 0));
      return compte(l.length, 'attaques') + `<div class="dx-box">${l.slice(0, max).map(([n, d, t, c, p, a]) => `<div class="dx-m"><b>${esc(n)}</b><span class="d">${esc(d)}</span><span class="c">${badge(en(t))}<small>${CAT(c)}</small></span><span class="tot"><b>${+p || '–'}</b><small>${+a ? a + '%' : '–'}</small></span></div>`).join('')}</div>` + plus(l.length);
    }
    const n = {};
    for (const p of DEX.sp) if (!obtenable || aLe(p[0])) for (const a of new Set(p[4])) n[a.replace(/_/g, '')] = (n[a.replace(/_/g, '')] || 0) + 1;
    const l = Object.entries(DEX.ab).filter(([, [nom, d]]) => !s || simple(nom).includes(s) || simple(d).includes(s)).sort((a, b) => a[1][0].localeCompare(b[1][0]));
    return compte(l.length, 'talents') + `<div class="dx-box">${l.slice(0, max).map(([k, [nom, d]]) => `<div class="dx-m"><b>${esc(nom)}</b><span class="d">${esc(d)}</span><span class="tot"><b>${n[k] || 0}</b><small>Pokémon</small></span></div>`).join('')}</div>` + plus(l.length);
  }
  const barre = (attr, liste, actif) => `<div class="cb-bar">${liste.map(([k, t]) => `<button data-${attr}="${k}" class="${k === actif ? 'on' : ''}">${t}</button>`).join('')}</div>`;
  views['Pokédex'] = () => {
    const ph = { pokemon: 'Pokémon ou talent', moves: 'Attaque ou effet (en anglais), ex. paralyz', abilities: 'Talent ou effet (en anglais), ex. sun' }[vue];
    return `<div class="cb dx"><div class="cb-filtres">${barre('dvue', [['pokemon', 'Pokémon'], ['moves', 'Attaques'], ['abilities', 'Talents']], vue)}<input type="search" id="dx-q" placeholder="${ph}" value="${esc(q)}">
      ${vue === 'moves' ? barre('dcat', [['', 'Toutes'], ['Physique', 'Physique'], ['Spéciale', 'Spéciale'], ['Statut', 'Statut']], cat) + barre('dtri', [['nom', 'Par nom'], ['puissance', 'Par puissance']], tri) : `<label><input type="checkbox" id="dx-obt" ${obtenable ? 'checked' : ''}> Obtenables</label>`}</div>
      ${vue === 'abilities' ? '' : puces()}<div id="dx-liste">${liste()}</div></div>`;
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-dvue],[data-dcat],[data-dtri],[data-dtype],[data-dplus]'); if (!b) return;
    const d = b.dataset;
    if (d.dvue !== undefined) { vue = d.dvue; q = type = ''; max = 100; }
    else if (d.dplus) max += 200;
    else { if (d.dcat !== undefined) cat = d.dcat; if (d.dtri) tri = d.dtri; if (d.dtype) type = type === d.dtype ? '' : d.dtype; max = 100; }
    render();
  });
  document.addEventListener('input', e => { if (e.target.id === 'dx-q') { q = e.target.value; max = 100; document.getElementById('dx-liste').innerHTML = liste(); } });
  document.addEventListener('change', e => { if (e.target.id === 'dx-obt') { obtenable = e.target.checked; max = 100; render(); } });
  const avant = render;
  render = function () { const a = document.activeElement?.id === 'dx-q', p = a ? document.activeElement.selectionStart : 0; avant(); if (a) { const i = document.getElementById('dx-q'); if (i) { i.focus(); i.setSelectionRange(p, p); } } };
  render();
})();
