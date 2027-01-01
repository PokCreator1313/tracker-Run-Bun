# Tracker Run & Bun : installation et utilisation

## Ce qu'il faut
- mGBA 0.10.3 ou plus
- Pokémon Run & Bun 1.0.7
- Un navigateur

## Installation
1. Sur https://github.com/PokCreator1313/tracker-Run-Bun : bouton **Code** > **Download ZIP**.
2. Dézippe le fichier et garde le dossier entier : les fichiers ont besoin les uns des autres.

## Lancement (à chaque démarrage de mGBA)
1. Lance Run & Bun dans mGBA.
2. **Tools > Scripting**, puis **File > Load script** et choisis `lua/live.lua`.
3. Ouvre `app/index.html` dans ton navigateur.

Le script lit le jeu sans rien y modifier. La page se met à jour après chaque combat, pas pendant.

## Les rubriques
- **Accueil** : level cap, équipe et box, prochain combat, cimetière.
- **Pokémon / Box Overview** : talents, natures, IV, vivants et morts. Les objets tenus s'affichent sur l'équipe.
- **Leaderboard** et **Stats avancées** : KO, apparitions, boss, morts.
- **Rencontres** : Pokémon possibles par zone avec leurs %. Les zones faites sont en vert (filtres « Faits » ou « Tous »).
- **Dresseurs** et **Champions** : les équipes adverses.
- **Calculateur** (en anglais) : ta box arrive toute seule avec niveaux, IV, natures, talents et objets tenus. Choisis un dresseur pour voir les dégâts des deux côtés.
- **Inventaire** et **Guides** : objets à récupérer et informations sur le jeu.

## Ce qui se remplit à la main
- Les objets ramassés, les Super Bonbons et les Écailles Cœur.
- « Résolu sans capture » dans Rencontres si tu as raté ou fui.
- Le bouton Vivant / Mort pour les morts d'avant l'installation.

## Boutons sous ⚙
- **Style** : change l'apparence.
- **Sauvegarder / Restaurer** : garde tes données avant une mise à jour ou un changement d'ordinateur.
- **Reset run** : vide le tracker pour la partie en cours (ta sauvegarde de jeu n'est pas touchée).

## Mettre à jour
1. Dans l'ancien tracker : **Sauvegarder**.
2. Télécharge et dézippe la nouvelle version, sans supprimer l'ancienne.
3. Charge le nouveau `lua/live.lua` et ouvre le nouveau `app/index.html`.
4. **Restaurer**, puis place le fichier `history-….jsonl` téléchargé dans `app/` et recharge `live.lua`.

## En cas de problème
- **En attente de mGBA** : le script n'est pas chargé ou la partie n'est pas ouverte.
- **En combat, en pause ou mGBA fermé** : normal pendant un combat. Sinon, recharge le script.
- **Ce n'est pas Run & Bun 1.0.7** : mauvaise ROM ou mauvaise version.

## Merci
- btruhand : le code qui lit le jeu (github.com/btruhand/run-and-bun-mgba-tracking)
- Princess Autumn : le sheet « Run & Bun Tracking Document »
- LittleMLO : son sheet de suivi des KO
- dekzeh et son équipe : les créateurs de Run & Bun
