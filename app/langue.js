// Interface en français ou en anglais. Les noms du jeu (Pokémon, attaques, lieux, dresseurs) restent ceux du jeu.
(() => {
  // textes écrits en français dans le tracker → anglais
  const EN = {
    "Réglages": "Settings",
    "Participation = combats où il est venu. Lead = combats qu'il a ouverts. Les pourcentages portent sur les combats de dresseurs suivis par le tracker.": "Participation = battles it showed up in. Lead = battles it opened. Percentages cover the trainer battles followed by the tracker.",
    "Une entrée = le Pokémon arrive sur le terrain (au début du combat ou par un switch). Combats de dresseurs uniquement.": "A send-out = the Pokémon enters the field (at the start or by switching). Trainer battles only.",
    "Boss = les combats marqués [Boss] sur le sheet, plus le Conseil 4.": "Boss = the battles marked [Boss] on the sheet, plus the Elite Four.",
    "Les captures se cochent toutes seules. Coche à la main seulement pour corriger. Barré = famille déjà capturée ; le % affiché tient compte des doublons.": "Catches tick themselves. Only tick by hand to fix mistakes. Struck through = family already caught; the % shown accounts for duplicates.",
    "Rechercher un lieu ou un Pokémon…": "Search an area or a Pokémon…",
    "Aide": "Help",
    'En attente de mGBA…': 'Waiting for mGBA…', '○ En combat, en pause ou mGBA fermé : dernières données connues': '○ In battle, paused or mGBA closed: last known data',
    'Sauvegarder': 'Back up', 'Restaurer': 'Restore', 'Annuler le reset': 'Undo reset', 'Pokédex blanc': 'White Pokédex',
    'Style : Noir pur': 'Style: Pure black', 'Style : Pokédex blanc': 'Style: White Pokédex', 'Style : Jeu GBA': 'Style: GBA game',
    'Accueil': 'Home', 'Mon équipe': 'My team', 'Combats': 'Battles', 'Calculateur': 'Calculator', 'Rencontres': 'Encounters', 'Objets': 'Items', 'Classements': 'Rankings', 'Runs perdues': 'Lost runs',
    'Dresseurs': 'Trainers', 'Cimetière': 'Graveyard', 'Stats avancées': 'Advanced stats', 'Apparitions': 'Appearances', 'IA': 'AI', 'Calculateur de dégâts': 'Damage calculator',
    'vivants': 'alive', 'morts': 'dead', 'mort': 'dead', 'Vivants': 'Alive', 'Morts': 'Dead', 'Vivant': 'Alive', 'Mort': 'Dead', 'Tous': 'All', 'Équipe': 'Team', 'captures': 'catches', 'Captures': 'Catches', 'de jeu': 'played', 'runs perdues': 'lost runs', 'KO au total': 'total KOs', 'meilleur split': 'best split',
    'Équipe d\'abord': 'Team first', 'Par KO': 'By KOs', 'Par niveau': 'By level', 'Par nom': 'By name', 'Trier': 'Sort', 'Rien ici.': 'Nothing here.',
    'Lieu': 'Location', 'Surnom': 'Nickname', 'Talent': 'Ability', 'Nature': 'Nature', 'PV': 'HP', 'Déf': 'Def', 'Vit': 'Spe', 'Moy.': 'Avg.', 'Puiss. cachée': 'Hidden Power', 'Tombé contre': 'Fainted to', 'Statut': 'Status', 'Pokémon tombé': 'Fallen Pokémon', 'Contre': 'Against', 'Cause': 'Cause', 'Temps de jeu': 'Play time', 'Capturé': 'Caught',
    'Aucun mort pour l\'instant.': 'No deaths so far.', 'Personne pour l\'instant. Pourvu que ça dure.': 'Nobody so far. Long may it last.', 'Poison ou brûlure': 'Poison or burn', 'Tir allié': 'Friendly fire', 'Recul ou auto-dégâts': 'Recoil or self-damage', 'Pokémon sauvage': 'Wild Pokémon', 'Combat non identifié': 'Unknown battle', 'Marqué à la main': 'Marked by hand',
    'Le podium apparaîtra au premier KO.': 'The podium appears after the first KO.', 'Split en cours :': 'Current split:', 'Split en cours': 'Current split', 'Détails par split': 'Details per split', 'Masquer les splits': 'Hide splits', 'Classement complet': 'Full ranking', 'Rang': 'Rank', '% des KO': '% of KOs',
    'Entrées': 'Send-outs', 'Contre les boss': 'Against bosses', 'Depuis la capture jusqu\'à la mort': 'From catch to death', 'Partici-': 'Partici-', 'Part': 'Share', 'des KO': 'of KOs', 'KO par': 'KOs per', 'combat': 'battle', 'pation boss': 'pation boss', 'Part des': 'Share of', 'KO boss': 'boss KOs', 'KO total': 'Total KOs', 'KO par entrée': 'KOs per send-out', '% des entrées': '% of send-outs', 'Entrées boss': 'Boss send-outs', 'Combats de boss': 'Boss battles',
    'Les pourcentages se remplissent à partir du prochain combat de dresseur.': 'Percentages fill in from the next trainer battle.', 'Le classement apparaîtra au premier combat contre un dresseur.': 'The ranking appears after the first trainer battle.', 'Classement des apparitions': 'Appearance ranking', 'Le classement apparaîtra au premier boss affronté.': 'The ranking appears after the first boss.',
    'À faire': 'To do', 'Faits': 'Done', 'Cacher les lieux résolus': 'Hide solved areas', 'Tout déplier': 'Expand all', 'Tout replier': 'Collapse all', 'Résolu sans capture (raté, fui…)': 'Solved without catch (missed, fled…)', 'Niv.': 'Lv.', 'Barré': 'Struck',
    'Liste du sheet': 'Sheet list', 'Obtenu': 'Got', 'Utilisé': 'Used', 'Utilisé sur…': 'Used on…', 'Détail': 'Details', '🍬 Rare Candies': '🍬 Rare Candies',
    'Montrer les optionnels': 'Show optional', 'Note écrite': 'Has a note', 'Notes': 'Notes', 'Lead, switchs, attaques à surveiller…': 'Lead, switches, moves to watch…', 'Qui a fait le K.O. ? (n°)': 'Who got the KO? (no.)', 'Suivant': 'Next', 'Boss': 'Boss',
    'Carte de dresseur': 'Trainer card', 'Recto': 'Front', 'Verso': 'Back', 'Temps de jeu ': 'Play time', 'Level cap': 'Level cap', 'Top tueurs': 'Top killers', 'Badges': 'Badges', 'Nom du dresseur': 'Trainer name', 'Dresseur': 'Trainer', 'Survivants': 'Survivors', 'Meilleur tueur': 'Best killer', 'Le plus envoyé': 'Most sent out', 'Personnage': 'Character', 'Couleur': 'Colour', 'Brice': 'Brendan', 'Flora': 'May',
    'Ouvrir la box': 'Open box', 'Aucun Pokémon pour l\'instant.': 'No Pokémon yet.', 'Types en vie': 'Types alive', 'Attaques et talents utiles': 'Useful moves and abilities', 'personne': 'nobody',
    'Maître Marc': 'Champion Wallace', 'Rusturf Tunnel': 'Rusturf Tunnel',
    'En cours': 'Ongoing', 'Perdue': 'Lost', 'Gagnée': 'Won', 'Rouvrir': 'Reopen', 'Supprimer': 'Delete', 'Dernière équipe': 'Last team', 'Meilleurs tueurs': 'Top killers', 'Ce qui a mal tourné': 'What went wrong', 'Le combat, le lead, ce que tu referais autrement…': 'The fight, the lead, what you would do differently…', 'Nom de la run': 'Run name', 'Aucune run perdue': 'No lost runs',
    'Lance ta partie dans mGBA : la première run se crée toute seule.': 'Start your game in mGBA: the first run is created on its own.', 'Quand tu perds, touche Wipe dans l\'onglet Runs : la run est rangée ici avec ses KO et son cimetière.': 'When you lose, press Wipe in the Runs tab: the run is stored here with its KOs and graveyard.',
    'Ta partie est revenue au début.': 'Your game went back to the start.', 'est perdue ?': 'is it lost?', 'Oui, nouvelle run': 'Yes, new run', 'Non, c\'est la même': 'No, same run', 'Run rangée dans les runs perdues. La suivante s\'ouvrira toute seule quand tu relanceras une partie.': 'Run moved to lost runs. The next one opens on its own when you start a game again.',
    'Mes Pokémon': 'My Pokémon', 'Par objet': 'By item', 'Évolue en': 'Evolves into', 'Attaque connue': 'Known move', 'Prochaine à apprendre': 'Next to learn', 'Pas d\'évolution listée': 'No evolution listed', 'Moveset absent du sheet.': 'Moveset missing from the sheet.', 'Chercher un Pokémon…': 'Search a Pokémon…', 'Aucun Pokémon trouvé.': 'No Pokémon found.',
    'Spéciale': 'Special', 'Physique': 'Physical', 'Attaques': 'Moves', 'Talents': 'Abilities', 'Obtenables': 'Obtainable', 'DéS': 'SpD', 'AtS': 'SpA', 'Pokémon ou talent': 'Pokémon or ability', 'Attaque ou effet (en anglais), ex. paralyz': 'Move or effect, e.g. paralyz', 'Talent ou effet (en anglais), ex. sun': 'Ability or effect, e.g. sun',
    'Ce fichier n\'est pas une sauvegarde du tracker.': 'This file is not a tracker backup.', 'Restaurer cette sauvegarde ? Elle remplace les cases et réglages actuels du tracker. Ta partie n\'est pas touchée.': 'Restore this backup? It replaces the current ticks and settings of the tracker. Your game is not touched.', 'Le navigateur a refusé d\'enregistrer la sauvegarde.': 'The browser refused to save the backup.', 'Vider le tracker pour cette run ? Ta sauvegarde de jeu n\'est pas touchée, et la run reste dans Archive.': 'Clear the tracker for this run? Your game save is not touched, and the run stays in Archive.',
  };
  // textes avec des nombres ou des noms
  const MOTIFS = [
    [/^● En direct · split (.+)$/, '● Live · $1 split'], [/^(\d+) restants$/, '$1 left'], [/^(\d+) morts?$/, '$1 dead'], [/^(\d+) entrées?$/, '$1 send-outs'],
    [/^(\d+) nouvelles? familles? possibles?$/, (m, n) => `${n} new ${n > 1 ? 'families' : 'family'} possible`], [/^(À faire|Faits|Tous) (\d+)$/, (m, a, n) => `${EN[a]} ${n}`],
    [/^Champion (.+)$/, '$1 (Leader)'], [/^Championne (.+)$/, '$1 (Leader)'], [/^Champions (.+)$/, '$1 (Leaders)'], [/^Wipe « (.+) » \? Elle va dans les runs perdues\.$/, 'Wipe "$1"? It goes to lost runs.'], [/^Marquer « (.+) » comme gagnée \?$/, 'Mark "$1" as won?'], [/^Supprimer « (.+) » de la liste \?$/, 'Delete "$1" from the list?'],
    [/^Split (.+)$/, '$1 split'], [/^Prochain combat · (.+)$/, 'Next battle · $1'], [/^(.+) jusqu'à :$/, '$1 until:'],
  ];
  // textes écrits en anglais dans le tracker → français
  const FR = { 'Box Overview': 'Box', 'Leaderboard': 'Classement', 'Moves': 'Attaques', 'Evolutions & movesets': 'Évolutions et attaques', 'Candy / Scale': 'Bonbons / Écailles', 'Misc': 'Divers', 'Pokémon League': 'Ligue Pokémon', 'Reset run': 'Réinitialiser', 'Trainer Name': 'Dresseur', 'Kills': 'KO', 'Level cap': 'Niveau max', 'Move': 'Attaque', 'Location': 'Lieu', 'Base Power': 'Puissance', 'Accuracy': 'Précision', 'Effect Chance': 'Chance d\'effet', 'Move Changes': 'Attaques modifiées', 'Passive Held Items': 'Objets tenus passifs', 'Consumable Held Items': 'Objets consommables', 'Mega Stones': 'Méga-gemmes', 'Evolution Items': 'Objets d\'évolution', 'Berries': 'Baies', 'Move Tutors': 'Maîtres des capacités' };

  let langue = store('langue') === 'en' ? 'en' : 'fr';
  const vus = new WeakMap();
  function dire(texte) {
    const t = texte.trim();
    if (!t) return texte;
    let r = (langue === 'en' ? EN : FR)[t];
    if (r === undefined && langue === 'en') for (const [re, par] of MOTIFS) if (re.test(t)) { r = t.replace(re, par); break; }
    // « Nom 3/12 » et « Nom · 3/12 » : on traduit le nom
    if (r === undefined) { const m = t.match(/^(.*?)((?: ·)? \d+\/\d+)$/); const nom = m && (langue === 'en' ? EN : FR)[m[1]]; if (nom) r = nom + m[2]; }
    return r === undefined ? texte : texte.replace(t, () => r);
  }
  function noter(noeud, cle, valeur, ecrire) {
    let m = vus.get(noeud);
    if (!m) vus.set(noeud, m = {});
    const c = m[cle] && m[cle].sortie === valeur ? m[cle] : (m[cle] = { source: valeur, sortie: valeur });
    c.sortie = dire(c.source);
    if (c.sortie !== valeur) ecrire(c.sortie);
  }
  const ignore = el => !el || el.closest('script,style,textarea,.doc,#langue');
  function traduire() {
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) if (!ignore(n.parentElement)) noter(n, 'texte', n.nodeValue, v => n.nodeValue = v);
    for (const el of document.body.querySelectorAll('[placeholder],[title],[aria-label]'))
      if (!el.closest('.doc,#langue')) for (const a of ['placeholder', 'title', 'aria-label']) if (el.hasAttribute(a)) noter(el, a, el.getAttribute(a), v => el.setAttribute(a, v));
    document.documentElement.lang = langue;
  }
  const regarder = () => obs.observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['placeholder', 'title', 'aria-label'] });
  const obs = new MutationObserver(() => { obs.disconnect(); traduire(); regarder(); });
  const demander = window.confirm.bind(window), prevenir = window.alert.bind(window);
  window.confirm = m => demander(dire(String(m)));
  window.alert = m => prevenir(dire(String(m)));

  const bouton = document.createElement('div');
  bouton.id = 'langue';
  const dessine = () => bouton.innerHTML = ['en', 'fr'].map(l => `<button type="button" data-langue="${l}" class="${l === langue ? 'on' : ''}">${l.toUpperCase()}</button>`).join('');
  bouton.addEventListener('click', e => {
    const l = e.target.dataset.langue;
    if (!l) return;
    e.stopPropagation(); langue = l; store('langue', l); dessine(); obs.disconnect(); traduire(); regarder();
  });
  document.querySelector('header').append(bouton);
  dessine(); traduire(); regarder();
})();
