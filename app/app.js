const ITEMS = window.ITEMS, SHEETS = window.SHEETS, D = window.DATA, $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const store = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem('rnb.' + k)); localStorage.setItem('rnb.' + k, JSON.stringify(v)); } catch { return null; } };
// Le jeu abrège les noms trop longs : on remet le nom complet dans tout ce qu'il envoie.
const ABBR = { Flechinder: 'Fletchinder', Crabminabl: 'Crabominable', Blacphalon: 'Blacephalon', Corvsquire: 'Corvisquire', Corvknight: 'Corviknight',
  Barraskewd: 'Barraskewda', Centskorch: 'Centiskorch', Polteageis: 'Polteageist', Stonjourne: 'Stonjourner', Basclegion: 'Basculegion' };
const fullNames = d => JSON.parse(JSON.stringify(d).replace(new RegExp(`\\b(${Object.keys(ABBR).join('|')})\\b`, 'g'), n => ABBR[n]));
let live = fullNames(store('last') || { mons: [], events: [], defeated: [], badges: 0 });
let tab = store('tab') || 'Pokémon', trainerSplit = 0, query = '', itemGroup = 'tms';
const NAT = 'Hardy Lonely Brave Adamant Naughty Bold Docile Relaxed Impish Lax Timid Hasty Serious Jolly Naive Modest Mild Quiet Bashful Rash Calm Gentle Sassy Careful Quirky'.split(' ');
const HP = 'Fighting Flying Poison Ground Rock Bug Ghost Steel Fire Water Grass Electric Psychic Ice Dragon Dark'.split(' ');
const norm = s => String(s).toLowerCase().replace(/é/g,'e').replace(/[^a-z0-9]/g,'');
const SP = {}; for (const [n, s] of Object.entries(D.species)) SP[norm(n)] = { name: n, ...s };
// noms du jeu -> noms du sheet (formes)
const sp = n => SP[norm(n)] || SP[norm(n + ' midday')] || SP[norm(n.replace(/-H$/, '-Hisui'))] || { name: n };
const sprite = n => { const s = sp(n).sprite; return s && s !== '-' ? `<img class="spr" loading="lazy" src="https://play.pokemonshowdown.com/sprites/gen5/${esc(s)}.png" onerror="this.remove()">` : ''; };
const family = n => sp(n).family || [sp(n).name];
const hpType = iv => HP[Math.floor([0,1,2,5,3,4].reduce((a, i, k) => a + ((iv[[0,1,2,5,3,4][k]] & 1) << k), 0) * 15 / 63)];

const TC = {Normal:'#a8a77a',Fire:'#ee8130',Water:'#6390f0',Electric:'#f7d02c',Grass:'#7ac74c',Ice:'#96d9d6',Fighting:'#d5423c',Poison:'#b857b5',Ground:'#e2bf65',Flying:'#a98ff3',Psychic:'#f95587',Bug:'#a6b91a',Rock:'#c4ab45',Ghost:'#8a6fc0',Dragon:'#7b4cff',Dark:'#8a7363',Steel:'#b7b7ce',Fairy:'#e68fc0'};
const GYM = ['Fighting','Rock','Electric','Normal','Fire','Flying','Psychic','Water','Dragon'];
const badge = t => `<span class="type" style="--c:${TC[t] || '#888'}">${esc(t)}</span>`;
const types = n => (sp(n).types || []).map(badge).join('');
const tc = n => TC[(sp(n).types || [])[0]] || '#6b6785';
const iv = v => `<span class="iv ${v === 31 ? 'max' : v >= 25 ? 'hi' : v >= 15 ? 'mid' : 'lo'}">${v}</span>`;
const hpBar = m => m.maxHp ? `<div class="hp"><i style="width:${100 * m.hp / m.maxHp}%;background:${m.hp / m.maxHp > .5 ? '#4ade80' : m.hp / m.maxHp > .2 ? '#facc15' : '#f87171'}"></i></div>` : '';
function hero(S) {
  const alive = S.mons.filter(m => !m.dead && m.present), team = alive.filter(m => m.where === 'party').sort((a, b) => a.pos - b.pos).slice(0, 6);
  const n = Math.min(S.hidden ? 0 : live.badges || 0, 8);
  const stat = (v, l, c) => `<div class="stat" style="--c:${c}"><b>${v}</b><span>${l}</span></div>`;
  return `<div class="progress"><span class="lbl">Split ${SPLITS[n]}</span><div class="badges">${SPLITS.slice(0, 8).map((x, i) => `<i class="${i < n ? 'got' : i === n ? 'now' : ''}" style="--c:${TC[GYM[i]]}" title="${x}"></i>`).join('')}</div></div>
  <div class="stats">${stat(alive.length, 'vivants', '#4ade80')}${stat(S.mons.filter(m => m.dead).length, 'morts', '#f87171')}${stat(S.nKills, 'KO', '#facc15')}</div>
  <div class="team">${[0,1,2,3,4,5].map(i => { const m = team[i]; return m ? `<div class="slot" style="--c:${tc(m.species)}"><span class="avec">${sprite(m.species)}${tenu(m.item)}</span><b>${esc(m.nick || m.species)}</b><small>${m.level ? 'N.' + m.level : '&nbsp;'}</small>${hpBar(m)}</div>` : '<div class="slot empty"></div>'; }).join('')}</div>`;
}

/* ---- état calculé à partir des événements ---- */
/* ---- boss : ceux marqués [Boss] sur le sheet, plus le Conseil 4 ---- */
const RIVAL = /^(Brendan|May|Brice|Flora)$/; // noms du rival, versions anglaise et française
const BOSSES = D.splits.flatMap(s => s.trainers.filter(t => /\[Boss\]|^Elite Four/.test(t.name)).map(t => ({ name: t.name, mons: t.mons.map(x => norm(x.split(' Lv.')[0])) })));
// un boss est reconnu à son équipe (au moins les 3/4 des Pokémon du sheet), le nom en jeu ne suffit pas (rivaux, duos)
const isBossTeam = team => BOSSES.some(b => {
  const left = (team || []).map(norm);
  const hit = b.mons.filter(x => { const i = left.findIndex(y => y && (x.startsWith(y) || y.startsWith(x))); if (i >= 0) left.splice(i, 1); return i >= 0; }).length;
  return hit >= Math.ceil(b.mons.length * .75);
});
// KO enregistrés avant le suivi des combats : reconnus au nom du dresseur et au Pokémon battu
function isBossKill(k) {
  const [who, foe] = (k.enemy || '').split("'s "), split = D.splits[k.split - 1];
  return !!foe && !!split && norm(who) !== 'grunt' && split.trainers.some(t => /\[Boss\]|^Elite Four/.test(t.name) && short(t.name).endsWith(norm(who)) && t.mons.some(x => norm(x).startsWith(norm(foe))));
}

// La ligne du sheet d'un dresseur affronté : par son équipe, sinon le rival, sinon son nom
function trainerRow(f) {
  const rows = D.splits.flatMap(s => s.trainers);
  const best = rows.map(t => ({ t, s: teamScore(t, f.team) })).sort((a, b) => b.s - a.s)[0];
  if (best && best.s >= .75) return best.t;
  return rows.find(t => t.name.split('&').some(n => short(n).endsWith(norm(f.who || ''))));
}
const CAUSE = { attack: 'Attaque adverse', status: 'Poison ou brûlure', 'friendly fire': 'Tir allié', 'self inflicted': 'Recul ou auto-dégâts' };
function deathInfo(e, log) {
  // anciennes morts sans indication : le dernier combat de dresseur où il est venu, s'il date de moins de 10 minutes
  const last = [...log].reverse().find(f => e.opp ? f.opp === e.opp : f.in.has(e.pid));
  const f = e.wild ? null : e.opp ? last : last && last === log.at(-1) && e.playTime - last.time < 600 ? last : null;
  const row = f && trainerRow(f);
  return {
    foe: row ? row.name : f ? f.who : e.wild ? 'Pokémon sauvage' : 'Combat non identifié',
    place: row?.route || '', cause: CAUSE[e.killedBy] || '', time: e.playTime,
  };
}

function compute() {
  const mons = new Map(), kills = [], seen = new Set(), fights = new Map(), current = new Map(), log = []; // log : les combats de dresseurs, dans l'ordre
  const get = pid => mons.get(pid) || mons.set(pid, { pid, kc: Array(9).fill(0), total: 0, dead: null, ent: 0, fights: new Set(), bossEnt: 0, bossFights: new Set(), bk: 0 }).get(pid);
  const hidden = store('hidden') === live.run; // run remise à zéro
  for (const e of hidden ? [] : live.events) {
    if (e.type === 'catch') Object.assign(get(e.pid), { species: e.species, nick: e.nick, location: e.location, from: log.length });
    if (e.type === 'evolve') Object.assign(get(e.pid), { species: e.to });
    if (e.type === 'trade') { Object.assign(get(e.old_pid), { traded: true, to: log.length }); Object.assign(get(e.pid), { species: e.species, nick: e.nick, location: e.location, from: log.length }); }
    if (e.type === 'battle') { const f = { opp: e.opp, who: e.trainer, time: e.playTime, team: e.team || [], boss: isBossTeam(e.team) || (RIVAL.test(e.trainer) && e.team?.length === 6), in: new Set(), lead: new Set(), ko: new Map() }; fights.set(e.bid, f); current.set(e.opp, f); log.push(f); }
    if (e.type === 'appear') {
      const m = get(e.pid), f = fights.get(e.bid);
      m.ent++; m.fights.add(e.bid);
      if (f) { if (e.lead ?? !f.in.size) f.lead.add(e.pid); f.in.add(e.pid); if (f.boss) { m.bossEnt++; m.bossFights.add(e.bid); } }
    }
    if (e.type === 'kill' && !seen.has(e.key)) { seen.add(e.key); const f = current.get(e.trainer); kills.push({ ...e, team: f?.team, boss: f ? f.boss : isBossKill(e) }); get(e.pid); if (f) f.ko.set(e.pid, (f.ko.get(e.pid) || 0) + 1); }
    if (e.type === 'death') {
      const g = deathInfo(e, log);
      Object.assign(get(e.pid), { dead: g.foe, grave: g, to: log.length });
    }
  }
  for (const [pos, m] of (hidden ? [] : live.mons).entries()) { const x = get(m.pid); Object.assign(x, m); x.pos = pos; x.present = true; if (m.where === 'party' && m.hp === 0 && !x.dead) x.dead = 'K.O.'; }
  // le jeu écrit « Mt. Chimney », le sheet « Mount Chimney »
  for (const m of mons.values()) { if (m.location === 'Mt. Chimney') m.location = 'Mount Chimney'; if (m.location === 'In-game Trade') m.location = 'Trade Encounter'; }
  const first = hidden ? null : live.events.find(e => e.type === 'catch');
  const starters = Object.values(D.encounters[0].methods).flat().map(r => norm(r.mon));
  if (first && mons.has(first.pid) && family(first.species).some(f => starters.includes(norm(f)))) mons.get(first.pid).location = 'Starter';
  // le starter est parfois noté « Fateful Encounter » par le jeu : on le reconnaît à son espèce
  if (![...mons.values()].some(m => m.location === 'Starter')) {
    const all = [...mons.values()].filter(m => m.species && family(m.species).some(f => starters.includes(norm(f))));
    const s = all.find(m => m.location === 'Fateful Encounter') || all[0];
    if (s) s.location = 'Starter';
  }
  const manual = store('dead.' + live.run) || {};
  for (const [pid, d] of Object.entries(manual)) if (mons.has(pid)) mons.get(pid).dead = d ? (mons.get(pid).dead || 'Marqué à la main') : null;
  const list = hidden ? [] : [...mons.values()].filter(m => m.species);
  number(list);
  const cells = fillCells(list, kills, hidden);
  return { mons: list, log, kills, cells, nKills: list.reduce((a, m) => a + m.total, 0), hidden };
}
const slotOf = m => D.slots.find(s => norm(s.loc) === norm(m.location || ''))
  || D.slots.find(s => [s.loc, ...s.aliases].some(a => norm(a) === norm(m.location || '')))
  || D.slots.find(s => [s.loc, ...s.aliases].some(a => m.location && norm(a).startsWith(norm(m.location))));
const table = (head, rows) => `<table><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.join('')}</table>`;
const SPLITS = D.splits.map(s => s.name);

/* ---- cases de KO, comme sur le sheet ---- */
// Numéro d'un Pokémon = sa ligne dans l'onglet Pokémon (un 2e Pokémon sur le même lieu passe après la dernière ligne).
function number(list) {
  const used = new Set(); let extra = D.slots.length;
  for (const m of list) { const n = slotOf(m)?.n; m.num = n && !used.has(n) ? n : ++extra; used.add(m.num); }
}
const short = n => norm(n.replace(/\[.*?\]/g, ''));
// Dresseurs que le jeu marque comme battus. Pour les noms en double (les Grunt), on les coche dans l'ordre.
let dejaVus, dejaBattus;
function battusEnJeu() {
  if (store('hidden') === live.run) return new Set(); // run remise à zéro
  if (dejaVus === live.defeated) return dejaBattus;
  const set = new Set(), tous = D.splits.flatMap(s => s.trainers);
  const net = n => ' ' + n.replace(/\[.*?\]|\(.*?\)/g, '').trim().replace(/\bgrunt\b.*$/i, 'grunt').toLowerCase(); // « Grunt 2 » ou « Grunt Jazz » s'appellent « Grunt » en jeu
  for (const d of live.defeated || []) {
    const t = tous.find(t => !set.has(t) && t.name.split('&').some(n => net(n).endsWith(net(d.name.split(" ? ")[0]))));
    if (t) set.add(t);
  }
  dejaVus = live.defeated;
  return dejaBattus = set;
}
const sameMon = (a, b) => a.startsWith(b) || b.startsWith(a); // « Indeedee » et « Indeedee-Female »
// Part de l'équipe affrontée qui se retrouve chez ce dresseur (0 à 1)
function teamScore(t, team) {
  const left = team.map(norm);
  const hit = t.mons.filter(x => { const i = left.findIndex(y => sameMon(norm(x.split(' Lv.')[0]), y)); if (i >= 0) left.splice(i, 1); return i >= 0; }).length;
  return hit / Math.max(t.mons.length, team.length, 1);
}
// La ligne du tableau d'un KO : d'abord par l'équipe affrontée (un sbire s'appelle juste « Grunt » en jeu, et un duo
// ne donne qu'un des deux noms), sinon par le nom du dresseur.
function findRow(cells, k) {
  const [who, foe] = (k.enemy || '').split("'s "), split = cells[k.split - 1];
  if (!foe || !split) return;
  const free = c => c.left.some(x => sameMon(x, norm(foe)));
  const named = c => c.t.name.split('&').some(n => short(n).endsWith(norm(who)));
  if (k.team?.length) for (const rows of [split, cells.flat()]) {
    const best = rows.filter(free).map(c => ({ c, s: teamScore(c.t, k.team) + (named(c) ? .01 : 0) })).sort((a, b) => b.s - a.s)[0];
    if (best && best.s >= .75) return best.c;
  }
  // le rival a une autre équipe selon le starter : sa ligne dans le split, même si les Pokémon diffèrent
  return split.find(c => free(c) && named(c)) || (RIVAL.test(who) ? split.find(c => /Rival/.test(c.t.name) && c.left.length) : undefined);
}
function fillCells(list, kills, hidden) {
  const manual = hidden ? {} : store('cell.' + live.run) || {}, byPid = new Map(list.map(m => [m.pid, m])), byNum = new Map(list.map(m => [m.num, m]));
  const cells = D.splits.map(s => s.trainers.map(t => ({ t, auto: [], left: t.mons.map(x => norm(x.split(' Lv.')[0])), values: [] })));
  const loose = D.splits.map(() => new Map()); // KO dont le dresseur n'a pas été reconnu
  const looseBoss = new Map(), typedBoss = new Map();
  for (const k of kills) {
    const m = byPid.get(k.pid), foe = (k.enemy || '').split("'s ")[1];
    if (!m || !cells[k.split - 1]) continue;
    const c = findRow(cells, k);
    if (c) { c.left.splice(Math.max(0, c.left.findIndex(x => sameMon(x, norm(foe)))), 1); c.auto.push(m.num); }
    else { loose[k.split - 1].set(m.pid, (loose[k.split - 1].get(m.pid) || 0) + 1); if (k.boss) looseBoss.set(m.pid, (looseBoss.get(m.pid) || 0) + 1); }
  }
  cells.forEach((split, i) => {
    const typed = new Map();
    for (const c of split) c.values = c.t.mons.map((_, j) => {
      const key = `${i}|${c.t.name}|${j}`, v = key in manual ? manual[key] : c.auto[j] ?? '';
      const m = byNum.get(+v);
      if (m) { m.kc[i]++; m.total++; if (key in manual) typed.set(m.pid, (typed.get(m.pid) || 0) + 1); }
      if (m && /\[Boss\]|^Elite Four/.test(c.t.name)) { m.bk++; if (key in manual) typedBoss.set(m.pid, (typedBoss.get(m.pid) || 0) + 1); }
      return { key, v, auto: !(key in manual) && v !== '', base: c.auto[j] ?? '', name: m ? m.nick || m.species : '' };
    });
    // un KO non reconnu reste compté, sauf s'il a été saisi à la main dans le tableau
    for (const [pid, n] of loose[i]) { const m = byPid.get(pid), x = Math.max(0, n - (typed.get(pid) || 0)); m.kc[i] += x; m.total += x; }
    split.loose = [...loose[i]].map(([pid, n]) => ({ m: byPid.get(pid), n }));
  });
  for (const [pid, n] of looseBoss) byPid.get(pid).bk += Math.max(0, n - (typedBoss.get(pid) || 0));
  return cells;
}

/* ---- rencontres ---- */
// Les étages d'une même grotte partagent la même rencontre : on raisonne par ligne du sheet.
const area = name => (D.slots.find(s => s.aliases.some(a => norm(a) === norm(name || ''))) || slotOf({ location: name }))?.n ?? norm(name || '');
function locCards(S) {
  const picks = store('pick.' + live.run) || {}, res = store('res.' + live.run) || {}, open = store('open') || {};
  const owned = new Set([...S.mons.flatMap(m => family(m.species)), ...Object.values(picks).flatMap(family)].map(norm));
  const q = norm(query);
  const html = D.encounters.map(e => {
    const here = S.mons.filter(m => area(m.location) === area(e.loc));
    const mine = new Set(here.flatMap(m => family(m.species)).map(norm));
    const pick = picks[e.loc], done = here.length || pick || res[e.loc];
    const all = Object.values(e.methods).flat();
    if (store('hideDone') && done) return '';
    if (q && !norm(e.loc).includes(q) && !all.some(r => norm(r.mon).includes(q))) return '';
    let body = '';
    if (open[e.loc]) for (const [meth, rows] of Object.entries(e.methods)) {
      const dup = r => owned.has(norm(r.mon));
      const free = rows.filter(r => !dup(r)).reduce((a, r) => a + (+r.pct || 0), 0);
      const ticked = new Set();
      body += `<h3>${esc(meth)}</h3>` + table(['', 'Niv.', 'Pokémon', '%'], rows.map(r => {
        const key = norm(r.mon), auto = mine.has(key) && !ticked.has(key), manual = !here.length && pick === r.mon && !ticked.has(key);
        if (auto || manual) ticked.add(key);
        const gone = !auto && !manual && dup(r);
        const pct = !r.pct ? '' : done || gone || !free ? '0 %' : Math.round(100 * r.pct / free) + ' %';
        return `<tr class="${auto || manual ? 'got' : gone ? 'gone' : ''}"><td><input type="checkbox" data-pick="${esc(e.loc)}" data-mon="${esc(r.mon)}" ${auto || manual ? 'checked' : ''} ${here.length ? 'disabled' : ''}></td><td>${esc(r.lvl)}</td><td>${sprite(r.mon)} <span class="n">${esc(r.mon)}</span> ${types(r.mon)}</td><td>${pct}</td></tr>`;
      }));
    }
    const label = here.length ? here.map(m => `${sprite(m.species)} ${esc(m.nick || m.species)}`).join(' ') + ' <small>auto</small>' : pick ? esc(pick) : res[e.loc] ? 'Résolu' : 'À faire';
    const c = here.length ? tc(here[0].species) : pick ? tc(pick) : '';
    return `<div class="card loc ${done ? 'done-loc' : ''}" ${c ? `style="--c:${c}"` : ''}><button class="head" data-open="${esc(e.loc)}" aria-expanded="${!!open[e.loc]}"><b>${open[e.loc] ? '▾' : '▸'} ${esc(e.loc)}</b><span>${label}</span></button>` +
      (open[e.loc] ? `<label class="mut"><input type="checkbox" data-res="${esc(e.loc)}" ${res[e.loc] ? 'checked' : ''}> Résolu sans capture (raté, fui…)</label>${body}` : '') + '</div>';
  }).join('');
  return html ? `<div class="cards">${html}</div>` : '<p class="mut">Aucun lieu ne correspond.</p>';
}

/* ---- onglets ---- */
const podium = (m, i, rank, big, stats) => `<div class="pod p${i + 1} ${m.dead ? 'dead' : ''}" style="--c:${tc(m.species)}"><div class="rk">${rank}</div>
  <div class="who">${sprite(m.species)}<div class="name">${esc(m.nick || m.species)}</div><div class="mut">${esc(m.species)}${m.dead ? ' · mort' : ''}</div><div class="kc">${big}</div></div>
  <div class="sp">${stats.map(([l, v]) => `<div><span class="mut">${l}</span><b>${v}</b></div>`).join('')}</div></div>`;
const views = {
  'Pokémon'(S) {
    const used = new Set(), rows = [];
    const row = (n, loc, m) => `<tr class="${m?.dead ? 'dead' : ''}"><td>${n}</td><td>${esc(loc)}</td>` + (m ? `<td class="mon" style="--c:${tc(m.species)}">${sprite(m.species)} ${esc(m.species)} ${types(m.species)}</td><td><b>${esc(m.nick)}</b></td><td>${esc(m.ability)}</td><td>${NAT[m.nature] || ''}</td>` +
      [0,1,2,3,4,5].map(i => `<td>${m.ivs ? iv(m.ivs[i]) : ''}</td>`).join('') +
      `<td>${m.ivs ? (m.ivs.reduce((a, b) => a + b) / 6).toFixed(1) : ''}</td><td>${m.ivs ? badge(hpType(m.ivs)) : ''}</td><td>${esc(m.dead || '')}</td>` +
      `<td>${m.traded && !m.dead ? '<span class="state traded">Échangé</span>' : `<button class="state ${m.dead ? 'ko' : 'ok'}" data-dead="${m.pid}" data-v="${m.dead ? 0 : 1}">${m.dead ? 'Mort' : 'Vivant'}</button>`}</td><td><b>${m.total}</b></td>` + m.kc.map(k => `<td>${k || ''}</td>`).join('') : '<td></td>'.repeat(25)) + '</tr>';
    for (const s of D.slots) {
      const here = S.mons.filter(m => !used.has(m.pid) && slotOf(m) === s);
      here.forEach(m => used.add(m.pid));
      if (here.length) here.forEach(m => rows.push(row(m.num, s.loc, m))); else rows.push(row(s.n, s.loc));
    }
    S.mons.filter(m => !used.has(m.pid)).forEach(m => rows.push(row(m.num, m.location || '?', m)));
    return table(['#','Lieu','Pokémon','Surnom','Talent','Nature','PV','Atk','Déf','SpA','SpD','Vit','Moy.','Puiss. cachée','Tombé contre','Statut','Total', ...SPLITS], rows);
  },
  'Leaderboard'(S) {
    const top = [...S.mons].sort((a, b) => b.total - a.total), all = S.nKills;
    const pct = m => all ? (100 * m.total / all).toFixed(1) + ' %' : '0 %';
    const rank = m => 1 + top.filter(x => x.total > m.total).length; // ex æquo comme le sheet
    const podium = top.filter(m => m.total > 0).slice(0, 3).map((m, i) => `<div class="pod p${i + 1} ${m.dead ? 'dead' : ''}" style="--c:${tc(m.species)}">
      <div class="rk">${rank(m)}</div>
      <div class="who">${sprite(m.species)}<div class="name">${esc(m.nick || m.species)}</div><div class="mut">${esc(m.species)}${m.dead ? ' · mort' : ''}</div><div class="kc">${m.total} Kills</div></div>
      <div class="sp">${SPLITS.map((n, j) => `<div><span class="mut">${n}</span><b>${m.kc[j]}</b></div>`).join('')}<div><span class="mut">% des KO</span><b>${pct(m)}</b></div></div></div>`).join('');
    const next = D.splits[Math.min(live.badges || 0, D.splits.length - 1)];
    return (podium || '<p class="mut">Le podium apparaîtra au premier KO.</p>') +
      `<p class="mut">Split en cours : <b>${next.name}</b></p>` + '<h2>Classement complet</h2>' +
      table(['Rang','Pokémon','Surnom','Total', ...SPLITS, '% des KO'], top.map(m => `<tr class="${m.dead ? 'dead' : ''}"><td>${rank(m)}</td><td>${sprite(m.species)} ${esc(m.species)}</td><td>${esc(m.nick)}</td><td><b>${m.total}</b></td>${m.kc.map(k => `<td>${k}</td>`).join('')}<td>${pct(m)}</td></tr>`));
  },
  'Cimetière'(S) {
    const dead = S.mons.filter(m => m.dead).sort((a, b) => (a.grave?.time ?? Infinity) - (b.grave?.time ?? Infinity));
    if (!dead.length) return '<p class="mut">Aucun mort pour l\'instant.</p>';
    const line = (k, v) => v ? `<div><span class="mut">${k} :</span> ${esc(v)}</div>` : '';
    const clock = t => t == null ? '' : `${Math.floor(t / 3600)} h ${String(Math.floor(t / 60) % 60).padStart(2, '0')}`;
    return `<h2>${dead.length} Pokémon tombé${dead.length > 1 ? 's' : ''}</h2><div class="cards">` + dead.map(m => {
      const g = m.grave || {};
      return `<div class="card poke grave" style="--c:${tc(m.species)}">${sprite(m.species)} <b>${esc(m.nick || m.species)}</b> <span class="mut">${esc(m.species)}${m.level ? ' · N.' + m.level : ''}</span>` +
        line('Contre', g.foe || (m.dead === 'K.O.' ? '' : m.dead)) + line('Lieu', g.place) + line('Cause', g.cause) + line('Temps de jeu', clock(g.time)) + line('Capturé', m.location) +
        `<div class="gs"><b>${m.total}</b> KO · <b>${m.bk}</b> contre les boss · <b>${m.ent}</b> entrée${m.ent > 1 ? 's' : ''}</div></div>`;
    }).join('') + '</div>';
  },
  'Stats avancées'(S) {
    const log = S.log || [], alive = S.mons.filter(m => !m.dead).sort((a, b) => b.total - a.total), dead = S.mons.filter(m => m.dead).sort((a, b) => b.total - a.total);
    const pct = (a, b) => b ? Math.round(100 * a / b) + ' %' : '–';
    // participation, lead et part des KO d'un Pokémon sur une série de combats
    const stat = (pid, list) => {
      let part = 0, lead = 0, ko = 0, all = 0;
      for (const f of list) { if (f.in.has(pid)) part++; if (f.lead.has(pid)) lead++; ko += f.ko.get(pid) || 0; for (const n of f.ko.values()) all += n; }
      return { part, lead, ko, p: pct(part, list.length), l: pct(lead, list.length), k: pct(ko, all) };
    };
    const who = m => `<td class="who" style="--c:${tc(m.species)}"><b>${esc(m.nick || m.species)}</b><small>${esc(m.species)}</small></td>`;
    const g = 'class="g"';
    const rows = alive.map(m => {
      // depuis la capture jusqu'à la mort (ou jusqu'à maintenant)
      const idx = log.flatMap((f, i) => f.in.has(m.pid) ? [i] : []);
      const own = log.slice(Math.min(m.from || 0, idx[0] ?? Infinity), m.to ?? log.length);
      const t = stat(m.pid, log), b = stat(m.pid, log.filter(f => f.boss)), s = stat(m.pid, own), sb = stat(m.pid, own.filter(f => f.boss));
      return `<tr>${who(m)}<td class="tot">${m.total}</td><td>${m.ent}</td>` +
        `<td ${g}>${t.p}</td><td>${t.l}</td><td>${t.k}</td><td>${t.part ? (t.ko / t.part).toFixed(2) : '–'}</td>` +
        `<td ${g}>${b.p}</td><td>${b.l}</td><td>${b.k}</td>` +
        `<td ${g}>${s.p}</td><td>${s.l}</td><td>${s.k}</td><td>${sb.p}</td><td>${sb.l}</td><td>${sb.k}</td></tr>`;
    });
    const head = ['Partici-<br>pation','Lead','Part<br>des KO','KO par<br>combat','Partici-<br>pation','Lead','Part<br>des KO','Partici-<br>pation','Lead','Part<br>des KO','Partici-<br>pation boss','Lead<br>boss','Part des<br>KO boss'];
    return (log.length ? '' : '<p class="mut">Les pourcentages se remplissent à partir du prochain combat de dresseur.</p>') +
      `<div class="scroll"><table class="adv"><tr><th rowspan="2">Pokémon</th><th rowspan="2">KO<br>total</th><th rowspan="2">Entrées</th><th colspan="4" ${g}>Total</th><th colspan="3" ${g}>Contre les boss</th><th colspan="6" ${g}>Depuis la capture jusqu'à la mort</th></tr>` +
      `<tr>${head.map((h, i) => `<th ${[0, 4, 7].includes(i) ? g : ''}>${h}</th>`).join('')}</tr>${rows.join('')}</table></div>` +
      '<p class="mut">Participation = combats où il est venu. Lead = combats qu\'il a ouverts. Les pourcentages portent sur les combats de dresseurs suivis par le tracker.</p>' +
      (dead.length ? '<h2>Cimetière</h2>' + `<table class="adv"><tr><th>Pokémon</th><th>KO total</th></tr>${dead.map(m => `<tr>${who(m)}<td class="tot">${m.total}</td></tr>`).join('')}</table>` : '');
  },
  'Apparitions'(S) {
    const top = [...S.mons].sort((a, b) => b.ent - a.ent || b.fights.size - a.fights.size);
    const all = top.reduce((a, m) => a + m.ent, 0);
    const rank = m => 1 + top.filter(x => x.ent > m.ent).length;
    const cards = top.filter(m => m.ent > 0).slice(0, 3).map((m, i) => podium(m, i, rank(m), `${m.ent} entrée${m.ent > 1 ? 's' : ''}`,
      [['Combats', m.fights.size], ['KO', m.total], ['KO par entrée', (m.total / m.ent).toFixed(2)], ['% des entrées', (100 * m.ent / all).toFixed(1) + ' %']])).join('');
    return (cards || '<p class="mut">Le classement apparaîtra au premier combat contre un dresseur.</p>') +
      '<p class="mut">Une entrée = le Pokémon arrive sur le terrain (au début du combat ou par un switch). Combats de dresseurs uniquement.</p><h2>Classement des apparitions</h2>' +
      table(['Rang','Pokémon','Surnom','Entrées','Combats','KO','KO par entrée'], top.map(m => `<tr class="${m.dead ? 'dead' : ''}"><td>${rank(m)}</td><td>${sprite(m.species)} ${esc(m.species)}</td><td>${esc(m.nick)}</td><td><b>${m.ent}</b></td><td>${m.fights.size}</td><td>${m.total}</td><td>${m.ent ? (m.total / m.ent).toFixed(2) : ''}</td></tr>`));
  },
  'Boss'(S) {
    const top = [...S.mons].sort((a, b) => b.bk - a.bk || b.bossEnt - a.bossEnt);
    const same = (a, b) => a.bk === b.bk && a.bossEnt === b.bossEnt;
    const rank = m => 1 + top.findIndex(x => same(x, m));
    const cards = top.filter(m => m.bk || m.bossEnt).slice(0, 3).map((m, i) => podium(m, i, rank(m), `${m.bk} KO boss`,
      [['Entrées', m.bossEnt], ['Combats de boss', m.bossFights.size]])).join('');
    return (cards || '<p class="mut">Le classement apparaîtra au premier boss affronté.</p>') +
      '<p class="mut">Boss = les combats marqués [Boss] sur le sheet, plus le Conseil 4.</p><h2>Contre les boss</h2>' +
      table(['Rang','Pokémon','Surnom','KO boss','Entrées boss','Combats de boss'], top.map(m => `<tr class="${m.dead ? 'dead' : ''}"><td>${rank(m)}</td><td>${sprite(m.species)} ${esc(m.species)}</td><td>${esc(m.nick)}</td><td><b>${m.bk}</b></td><td>${m.bossEnt}</td><td>${m.bossFights.size}</td></tr>`));
  },
  'Box Overview'(S) {
    const alive = S.mons.filter(m => !m.dead && m.present);
    const count = {}; alive.forEach(m => (sp(m.species).types || []).forEach(t => count[t] = (count[t] || 0) + 1));
    const got = new Set(S.mons.map(m => slotOf(m)?.n));
    const cards = list => `<div class="cards">${list.map(m => `<div class="card poke" style="--c:${tc(m.species)}">${sprite(m.species)} <b>${esc(m.nick || m.species)}</b> <span class="mut">${esc(m.species)}${m.level ? ' · N.' + m.level : ''}</span><div>${types(m.species)}</div>${esc(m.ability)} · ${NAT[m.nature] || ''}${hpBar(m)}<span class="mut">${(m.moves || []).map(esc).join(', ')}</span></div>`).join('')}</div>`;
    const AB = { 'Shell/Battle Armor': ['shellarmor','battlearmor'] };
    const tools = D.boxMoves.filter(x => x !== 'Abilities').map(x => {
      const keys = AB[x] || [norm(x)];
      const who = alive.filter(m => keys.includes(norm(m.ability || '')) || (m.moves || []).some(v => keys.includes(norm(v))) ||
        x === 'Momentum' && (m.moves || []).some(v => ['uturn','voltswitch','flipturn','partingshot','teleport','batonpass'].includes(norm(v))));
      return `<tr><td>${esc(x)}</td><td>${who.map(m => esc(m.nick || m.species)).join(', ')}</td></tr>`;
    });
    return `<p>Rencontres restantes : <b>${D.slots.filter(s => !got.has(s.n)).length}</b> · Vivants : <b>${alive.length}</b> · Morts : <b>${S.mons.filter(m => m.dead).length}</b></p>` +
      '<h2>Équipe</h2>' + cards(alive.filter(m => m.where === 'party').sort((a, b) => a.pos - b.pos)) + '<h2>Box</h2>' + cards(alive.filter(m => m.where === 'box')) +
      '<h2>Types en vie</h2>' + table(['Type','#'], Object.entries(count).sort((a, b) => b[1] - a[1]).map(([t, n]) => `<tr><td>${badge(t)}</td><td><div class="bar" style="--c:${TC[t]};width:${n * 18}px"></div> ${n}</td></tr>`)) +
      '<h2>Attaques et talents utiles (équipés actuellement)</h2>' + table(['Outil','Qui'], tools);
  },
  'Rencontres'(S) {
    return `<div class="bar-tools"><input type="search" id="q" placeholder="Rechercher un lieu ou un Pokémon…" value="${esc(query)}">
      <label><input type="checkbox" id="hide" ${store('hideDone') ? 'checked' : ''}> Cacher les lieux résolus</label>
      <button data-all="1">Tout déplier</button><button data-all="0">Tout replier</button></div>
      <p class="mut">Les captures se cochent toutes seules. Coche à la main seulement pour corriger. Barré = famille déjà capturée ; le % affiché tient compte des doublons.</p>
      <div id="locs">${locCards(S)}</div>`;
  },
  'Objets'() {
    const done = store('item.' + live.run) || {};
    const main = g => ['collected', 'available'].find(f => g.fields.includes(f));
    const count = g => g.rows.filter((r, i) => done[g.key + '|' + i]?.[main(g)]).length;
    const nav = `<div class="bar-tools">${[...ITEMS.filter(g => !['heartscales', 'rarecandies'].includes(g.key)).map(g => [g.key, g.title + (main(g) ? ` ${count(g)}/${g.rows.length}` : '')]), ['sheet', 'Liste du sheet']]
      .map(([k, t]) => `<button data-group="${k}" class="${k === itemGroup ? 'on' : ''}">${esc(t)}</button>`).join('')}</div>`;
    const g = ITEMS.find(x => x.key === itemGroup);
    if (!g) return nav + D.grids.Items;
    const LABEL = { collected: 'Obtenu', available: 'Dispo', used: 'Utilisé', lost: 'Perdu' };
    const flags = g.fields.filter(f => LABEL[f]), on = g.fields.includes('usedOn');
    const slug = n => (/,/.test(n) ? n.split(',')[0] + ' berry' : n).toLowerCase().replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').replace(/^upgrade$/, 'up-grade').replace('nevermelt', 'never-melt').replace('cameruptitte', 'cameruptite');
    // Showdown d'abord, PokeAPI pour les images qu'il n'a pas
    const API = 'https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/items/';
    const icon = r => r.name && !['tms', 'tutors'].includes(g.key) ? `<img src="https://play.pokemonshowdown.com/sprites/itemicons/${slug(r.name)}.png" alt="" onerror="if(this.dataset.api)this.remove();else{this.dataset.api=1;this.src='${API}${slug(r.name)}.png'}">` : '';
    return nav + `<h2>${esc(g.title)}${main(g) ? ` · ${count(g)}/${g.rows.length}` : ''}</h2><div class="items">` + g.rows.map((r, i) => {
      const k = g.key + '|' + i, c = done[k] || {};
      return `<div class="it ${c[main(g)] ? 'got' : ''}"><span class="ic">${icon(r)}</span><span class="tx"><b>${esc(r.name || r.location)}</b><small>${esc(r.description || [r.name && r.location, r.yield].filter(Boolean).join(' · '))}</small></span>` +
        flags.map(f => `<label><input type="checkbox" data-item="${k}" data-f="${f}" ${c[f] ? 'checked' : ''}>${LABEL[f]}</label>`).join('') + (on ? `<input type="text" class="sur" data-item="${k}" data-f="usedOn" value="${esc(c.usedOn || '')}" placeholder="Utilisé sur…">` : '') + '</div>';
    }).join('') + '</div>';
  },
  'Archive'() {
    const runs = store('runs') || {};
    return table(['Run','Temps de jeu','Captures','KO','Morts'], Object.entries(runs).map(([id, r]) => `<tr><td>${esc(id)}</td><td>${Math.floor(r.time / 3600)} h ${Math.floor(r.time / 60) % 60}</td><td>${r.caught}</td><td>${r.kills}</td><td>${r.dead}</td></tr>`));
  },
};
for (const [i, sDef] of D.splits.entries()) views[sDef.name] = S => {
  const sheet = SHEETS[sDef.name], byName = new Map(S.cells[i].map(c => [c.t.name, c]));
  const blocks = sheet.blocks.map(items => {
    let odd = false;
    const cols = Math.max(...items.filter(x => x.t).map(x => byName.get(x.t)?.values.length || 1));
    return `<table class="ko-table"><tr class="hd"><th>Trainer Name</th><th colspan="${cols}">Kills</th></tr>` + items.map(x => {
      if (x.route) { odd = false; return `<tr class="hd"><td colspan="${cols + 1}">${esc(x.route)}</td></tr>`; }
      odd = !odd;
      const c = byName.get(x.t), v = c ? c.values : [];
      return `<tr class="${odd ? 'alt' : ''}"><td title="${esc(c ? c.t.mons.map(m => m.split(' @')[0].split(' Lv.')[0]).join(', ') : '')}">${esc(x.t)}</td>` + v.map(k =>
        `<td class="k"><input inputmode="numeric" maxlength="3" aria-label="KO ${esc(x.t)}" data-cell="${esc(k.key)}" data-base="${k.base}" value="${k.v}" title="${esc(k.name)}" class="${k.auto ? 'auto' : ''}"></td>`).join('') +
        '<td></td>'.repeat(cols - v.length) + '</tr>';
    }).join('') + '</table>';
  }).join('');
  const byNum = new Map(S.mons.map(m => [m.num, m]));
  const max = Math.max(D.slots.length, ...byNum.keys());
  const list = Array.from({ length: max }, (_, k) => { const m = byNum.get(k + 1); return `<li class="${m ? (m.dead ? 'dead' : 'in') : ''}"><b>${k + 1}</b>${m ? sprite(m.species) + `<span>${esc(m.nick || m.species)}</span>` : ''}</li>`; });
  const loose = S.cells[i].loose.map(x => `${esc(x.m.nick || x.m.species)} (n° ${x.m.num}) × ${x.n}`).join(', ');
  return `<div class="split" style="--g:#${sheet.color};--alt:#${sheet.alt}"><div class="ko-blocks">${blocks}</div>
    <aside><div class="hd">${esc(sDef.name)} Split</div><ol>${list.join('')}</ol></aside></div>` +
    (loose ? `<p class="mut">KO comptés mais dresseur non reconnu : ${loose}. Tu peux les placer dans le tableau, ils ne seront pas comptés deux fois.</p>` : '');
};
views['Dresseurs'] = S => {
  const sDef = D.splits[trainerSplit];
  let route = '', html = `<div class="bar-tools">${D.splits.map((s, i) => `<button data-split="${i}" class="${i === trainerSplit ? 'on' : ''}">${esc(s.name)}</button>`).join('')}</div>`;
  sDef.trainers.forEach((t, j) => {
    const done = !S.cells[trainerSplit][j].left.length || S.cells[trainerSplit][j].values.every(v => v.v !== '');
    if (t.route !== route) { html += (route ? '</div>' : '') + `<h2>${esc(t.route)}</h2><div class="cards">`; route = t.route; }
    html += `<div class="card trainer ${done ? 'done' : ''} ${t.name.includes('[Boss]') ? 'boss' : ''}"><b>${done ? '✓ ' : ''}${esc(t.name)}</b>` + t.mons.map(x => {
      const name = x.split(' Lv.')[0];
      return `<div class="foe" style="--c:${tc(name)}">${sprite(name)}<div><b>${esc(name)}</b> ${types(name)}<br><span class="mut">${esc(x.slice(name.length + 1))}</span></div></div>`; }).join('') + '</div>';
  });
  return html + '</div>';
};
for (const [n, g] of Object.entries(D.grids)) if (n !== 'Items') views[n] = () => g;
for (const [n, h] of Object.entries(window.DOCS || {})) views[n] = () => h;

function render() {
  const S = compute();
  const gym = SPLITS.indexOf(tab), cur = Math.min(S.hidden ? 0 : live.badges || 0, 8);
  document.documentElement.style.setProperty('--ac', TC[GYM[gym >= 0 ? gym : cur]]);
  $('#hero').innerHTML = hero(S);
  $('#nav').innerHTML = Object.keys(views).map(n => `<button data-tab="${esc(n)}" class="${n === tab ? 'on' : ''} ${SPLITS.includes(n) ? 'gym' : ''}" style="--c:${TC[GYM[SPLITS.indexOf(n)]] || 'var(--ac)'}">${esc(n)}</button>`).join('');
  $('#reset').textContent = S.hidden ? 'Annuler le reset' : 'Reset run';
  if (!views[tab]) tab = 'Pokémon';
  $('#main').innerHTML = (views[tab] || views['Pokémon'])(S);
  document.querySelectorAll('input[data-key]').forEach(c => c.checked = !!store('chk.' + live.run + c.dataset.key));
}
document.addEventListener('click', e => {
  const t = e.target.dataset;
  const btn = e.target.closest('button[data-open]');
  if (btn) { const o = store('open') || {}; o[btn.dataset.open] = !o[btn.dataset.open]; store('open', o); render(); }
  if (t.all) { store('open', t.all === '1' ? Object.fromEntries(D.encounters.map(x => [x.loc, true])) : {}); render(); }
  if (t.group) { itemGroup = t.group; render(); }
  if (t.split) { trainerSplit = +t.split; render(); }
  if (t.tab) { tab = t.tab; store('tab', tab); render(); scrollTo(0, 0); }
  if (t.dead) { const k = 'dead.' + live.run, m = store(k) || {}; m[t.dead] = +t.v; store(k, m); render(); }
});
const resetBtn = document.createElement('button');
const themeSel = document.createElement('select');
themeSel.id = 'theme'; themeSel.setAttribute('aria-label', 'Apparence'); themeSel.style.marginLeft = 'auto';
themeSel.innerHTML = [['noir', 'Noir pur'], ['pokedex', 'Pokédex blanc'], ['gba', 'Jeu GBA']].map(([v, t]) => `<option value="${v}">Style : ${t}</option>`).join('');
const applyTheme = v => { document.documentElement.dataset.theme = themeSel.value = v; };
applyTheme(['noir', 'pokedex', 'gba'].includes(store('theme')) ? store('theme') : 'noir');
themeSel.addEventListener('change', () => { store('theme', themeSel.value); applyTheme(themeSel.value); });
resetBtn.id = 'reset';
document.querySelector('header').append(themeSel, resetBtn);

/* ---- sauvegarde du tracker (cases remplies à la main, archive, historique) ---- */
const download = (name, text) => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text])); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); };
const saveBtn = document.createElement('button'), loadBtn = document.createElement('button'), fileIn = document.createElement('input');
saveBtn.id = 'save'; saveBtn.textContent = 'Sauvegarder'; loadBtn.id = 'load'; loadBtn.textContent = 'Restaurer';
fileIn.type = 'file'; fileIn.accept = '.json'; fileIn.hidden = true; fileIn.id = 'backup';
resetBtn.before(saveBtn, loadBtn, fileIn);
saveBtn.addEventListener('click', () => {
  const keys = {};
  try { for (const k of Object.keys(localStorage)) if (k.startsWith('rnb.')) keys[k] = localStorage.getItem(k); } catch { }
  download(`rnb-sauvegarde-${new Date().toLocaleDateString('sv')}.json`, JSON.stringify({ app: 'rnb', keys }));
});
loadBtn.addEventListener('click', () => fileIn.click());
fileIn.addEventListener('change', async () => {
  const file = fileIn.files[0]; fileIn.value = '';
  if (!file) return;
  let data, last;
  try { data = JSON.parse(await file.text()); if (data.app !== 'rnb') throw 0; last = JSON.parse(data.keys['rnb.last'] || 'null'); }
  catch { alert('Ce fichier n\'est pas une sauvegarde du tracker.'); return; }
  if (!confirm('Restaurer cette sauvegarde ? Elle remplace les cases et réglages actuels du tracker. Ta partie n\'est pas touchée.')) return;
  try { for (const [k, v] of Object.entries(data.keys)) if (k.startsWith('rnb.')) localStorage.setItem(k, v); }
  catch { alert('Le navigateur a refusé d\'enregistrer la sauvegarde.'); return; }
  if (last?.run && last.events?.length) {
    const name = `history-${last.run}.jsonl`;
    download(name, last.events.map(e => JSON.stringify(e)).join('\n') + '\n');
    alert(`Sauvegarde restaurée.\n\nSur un nouvel ordinateur ou un nouveau dossier : place le fichier ${name} (téléchargé à l'instant) dans rnb/app/, puis recharge live.lua dans mGBA.`);
  }
  live = last || live; render();
});
resetBtn.addEventListener('click', () => {
  if (!live.run) return;
  if (store('hidden') === live.run) store('hidden', null);
  else if (confirm('Vider le tracker pour cette run ? Ta sauvegarde de jeu n\'est pas touchée, et la run reste dans Archive.')) store('hidden', live.run);
  render();
});
document.addEventListener('change', e => {
  const t = e.target, d = t.dataset;
  const save = (key, k, v) => { const o = store(key + '.' + live.run) || {}; if (v) o[k] = v; else delete o[k]; store(key + '.' + live.run, o); };
  if (d.cell) {
    const o = store('cell.' + live.run) || {}, v = t.value.replace(/\D/g, '');
    if (v === d.base) delete o[d.cell]; else o[d.cell] = v;
    store('cell.' + live.run, o); setTimeout(() => { const next = document.activeElement?.dataset.cell; render(); if (next) document.querySelector(`[data-cell="${CSS.escape(next)}"]`)?.focus(); });
  }
  if (t.id === 'hide') { store('hideDone', t.checked); render(); }
  if (d.pick) { save('pick', d.pick, t.checked && d.mon); render(); }
  if (d.res) { save('res', d.res, t.checked); render(); }
  if (d.item) { const c = (store('item.' + live.run) || {})[d.item] || {}; save('item', d.item, { ...c, [d.f]: t.type === 'checkbox' ? t.checked : t.value }); if (t.type === 'checkbox') render(); }
  if (e.target.dataset.key) store('chk.' + live.run + e.target.dataset.key, e.target.checked);
});

// Bonbons et écailles côte à côte ; les cases sont les mêmes que dans l'onglet Objets.
views['Candy / Scale'] = () => {
  const done = store('item.' + live.run) || {};
  const col = (key, title, color) => {
    const g = ITEMS.find(x => x.key === key), n = g.rows.filter((r, i) => done[key + '|' + i]?.collected).length;
    return `<section><h2 style="border-color:${color}">${title} <span class="mut">${n}/${g.rows.length}</span></h2>` + table(['Obtenu', 'Lieu', 'Détail'], g.rows.map((r, i) => {
      const c = done[key + '|' + i]?.collected;
      return `<tr class="${c ? 'got' : ''}"><td><input type="checkbox" data-item="${key}|${i}" data-f="collected" ${c ? 'checked' : ''}></td><td><b>${esc(r.location)}</b></td><td class="wrap">${esc(r.description)}</td></tr>`;
    })) + '</section>';
  };
  return `<div class="two">${col('rarecandies', '🍬 Rare Candies', '#f95587')}${col('heartscales', '💗 Heart Scales', '#6390f0')}</div>`;
};

document.addEventListener('input', e => {
  if (e.target.id === 'q') { query = e.target.value; $('#locs').innerHTML = locCards(compute()); }
});

/* ---- lecture de live.js ---- */
let signature = '';
window.onLive = data => {
  data = fullNames(data);
  const sig = JSON.stringify({ ...data, updated: 0, playTime: 0 });
  $('#status').textContent = Date.now() / 1000 - data.updated < 10 ? `● En direct · split ${SPLITS[data.badges] || 'League'}` : '○ En combat, en pause ou mGBA fermé : dernières données connues';
  if (sig === signature) return;
  signature = sig; live = data; store('last', data);
  const S = compute(), runs = store('runs') || {};
  if (!S.hidden) runs[data.run] = { time: data.playTime, caught: S.mons.length, kills: S.nKills, dead: S.mons.filter(m => m.dead).length };
  store('runs', runs); render();
};
function poll() {
  const s = document.createElement('script');
  s.src = 'live.js?' + Date.now(); s.onload = s.onerror = () => { s.remove(); setTimeout(poll, 1500); };
  document.body.appendChild(s);
}
render(); addEventListener('DOMContentLoaded', poll); // après les scripts qui suivent les runs
