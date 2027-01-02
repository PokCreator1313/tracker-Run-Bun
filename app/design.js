// Police Russo, cases en verre et sprites animés.
(() => {
  const etat = { police: 'russo', forme: 'verre', sprites: 'animes' };
  const html = document.documentElement;

  function anime(img) {
    const src = img.getAttribute('src') || '';
    const m = src.match(/sprites\/gen5(ani)?\/(.+)\.(png|gif)$/);
    if (!m) return;
    const veut = etat.sprites === 'animes';
    if (veut === !!m[1] || (veut && img.dataset.fixe)) return;
    const base = src.slice(0, src.indexOf('sprites/') + 8);
    // pas d'animation pour ce Pokémon : on garde l'image fixe
    img.onerror = veut ? () => { img.dataset.fixe = '1'; img.onerror = () => img.remove(); img.src = base + 'gen5/' + m[2] + '.png'; } : () => img.remove();
    img.src = base + (veut ? 'gen5ani/' + m[2] + '.gif' : 'gen5/' + m[2] + '.png');
  }
  const tout = () => document.querySelectorAll('img.spr').forEach(anime);
  new MutationObserver(tout).observe(document.body, { childList: true, subtree: true });

  for (const k in etat) html.dataset[k] = etat[k];
  tout();
})();
