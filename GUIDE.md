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
Le menu est en haut. Quand une rubrique regroupe plusieurs pages, leurs onglets s'affichent juste en dessous.

- **Accueil** : level cap, équipe et box, prochain combat, cimetière.
- **Ma run** : talents, natures, IV, vivants et morts. Les objets tenus s'affichent sur l'équipe.
- **Rencontres** : Pokémon possibles par zone avec leurs %. Les zones faites sont en vert (filtres « Faits » ou « Tous »).
- **Pokédex** : Pokémon (types, talents, stats), attaques et talents, avec une recherche. Les descriptions sont en anglais et viennent du jeu de base : un effet modifié par Run & Bun peut différer.
- **Combats** : **Dresseurs** affiche une carte par combat (Pokémon, attaques, K.O., notes, bouton **Calc**). Les onglets des champions gardent les tableaux de KO.
- **Calculateur** (en anglais) : voir plus bas.
- **Classements** : KO, apparitions, boss, morts.
- **Objets** et **Guides** : objets à récupérer et informations sur le jeu.

## Le calculateur
Ta box arrive toute seule avec niveaux, IV, natures, talents et objets tenus. Choisis un dresseur pour voir les dégâts des deux côtés.

- **Changer de combat** : boutons **Previous / Next Trainer**, ⏮ pour revenir au premier, ou la recherche. Ça ne fait pas avancer ta partie.
- **Ta progression** : **Back to my progress** ramène à ton prochain combat, et **Next unbeaten** liste les suivants.
- **Starter** : Turtwig, Chimchar ou Piplup. **Auto** le détecte depuis ton équipe ou ta box. L'équipe de la rivale en dépend.
- **Méga** : un Pokémon qui tient sa Méga-Gemme a deux cases (normale et Méga), chacune avec ses couleurs. Le bouton **Mega** passe de l'une à l'autre. Rayquaza n'a pas de gemme : utilise la liste **Forme**.
- **Pourcentages de l'IA** : à côté des dégâts de l'adversaire, la chance estimée qu'il choisisse chaque attaque. En combat simple seulement.

## Les Pokémon échangés
Le Pokémon reçu a sa propre ligne et son propre numéro. Celui que tu as donné garde la sienne, avec ses KO et le statut **Échangé**.

## Ce qui se remplit à la main
- Les objets ramassés, les Super Bonbons et les Écailles Cœur.
- Les notes de chaque combat (elles restent d'une partie à l'autre).
- « Résolu sans capture » dans Rencontres si tu as raté ou fui.
- Le bouton Vivant / Mort pour les morts d'avant l'installation.

## Boutons sous ⚙
- **Style** : change l'apparence.
- **Sauvegarder / Restaurer** : garde tes données avant une mise à jour ou un changement d'ordinateur.
- **Reset run** : vide le tracker pour la partie en cours (ta sauvegarde de jeu n'est pas touchée).

Si tu recharges une sauvegarde plus ancienne (ou une savestate), le tracker retire ce qui s'est passé après.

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
- Pokémon Showdown (@pkmn/dex, licence MIT) : descriptions et sprites ; PokeAPI : les sprites d'objets manquants
