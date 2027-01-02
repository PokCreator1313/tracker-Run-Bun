# Tracker Run & Bun en direct

1. Dans mGBA (0.10.3+) avec Run & Bun 1.0.7 lancé : Tools > Scripting > File > Load script > `lua/live.lua`.
2. Ouvrir `app/index.html` dans le navigateur.

La rubrique « Calculateur » lit l'équipe et la box en direct (recharger `lua/live.lua` après une mise à jour). À refaire à chaque démarrage de mGBA. La page se met à jour après chaque combat. Les morts antérieures se marquent avec le bouton Vivant/Mort. Le script ne modifie pas le jeu. L'historique est dans `app/history-*.jsonl`.

Les fichiers de `lua/vendor/` viennent de https://github.com/btruhand/run-and-bun-mgba-tracking (sans licence publiée : usage personnel).
Les données de référence viennent du sheet « Run & Bun Tracking Document » de Princess Autumn.

Guide complet : [GUIDE.md](GUIDE.md).

## Pokémon Null (1.2.6)

Même principe : charger `lua/null.lua` dans mGBA, puis ouvrir `app/null.html` (ou choisir Pokémon Null dans le menu du haut). Les combats gagnés avant le premier chargement du script ne sont pas comptés.

Le calculateur de Pokémon Null est sous licence AGPL-3.0 : code source et licences dans `null-calc/`.
