// choix du jeu dans l'en-tête ; Pokémon Null a sa propre page (null.html)
(() => {
  const head = document.querySelector('body>header'), titre = head?.querySelector('b');
  if (!titre) return;
  const JEUX = [['Run & Bun', 'index.html'], ['Pokémon Null', 'null.html']];
  const bouton = document.createElement('button'), liste = document.createElement('div');
  bouton.id = 'choix-jeu'; bouton.type = 'button'; bouton.setAttribute('aria-expanded', 'false'); bouton.setAttribute('aria-label', 'Choisir le jeu');
  liste.id = 'liste-jeux'; liste.hidden = true;
  for (const [nom, page] of JEUX) {
    const a = document.createElement(page ? 'a' : 'span');
    a.textContent = nom;
    if (page) { a.href = page; if (page === 'index.html') a.className = 'actuel'; } else { const s = document.createElement('small'); s.textContent = 'bientôt'; a.append(s); }
    liste.append(a);
  }
  titre.after(bouton, liste);
  const ouvrir = o => { liste.hidden = !o; bouton.setAttribute('aria-expanded', String(o)); };
  bouton.onclick = titre.onclick = e => { e.stopPropagation(); ouvrir(liste.hidden); };
  titre.style.cursor = 'pointer';
  document.addEventListener('click', e => { if (!liste.contains(e.target)) ouvrir(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') ouvrir(false); });
  window.addEventListener('blur', () => ouvrir(false)); // clic dans le calculateur
})();
