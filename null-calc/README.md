# Calculateur de Pokémon Null (code source)

Le calculateur de la page `app/null.html` vient du projet « Pokémon Null Calculator » (Null 1.2.6), lui-même
parti du calculateur de NathanMelons (https://github.com/NathanMelons/Null-1.2-Damage-Calc), de runbuncalc
(ForwardFeed) et de damage-calc (Smogon : Honko et contributeurs). Composants du Pokédex : Porydex (lhearachel).

## Licences
AGPL-3.0 (fichier `LICENSE`). Le moteur de calcul garde sa licence MIT (`licenses/MIT-damage-calc.txt`).
Les notices présentes dans les fichiers restent valables.

## Ce qui a été modifié pour le tracker (janvier 2027)
Couleurs, box remplie automatiquement, images prêtées par le tracker, boîtes de dialogue, stockage séparé,
bouton Pokédex qui ouvre celui du tracker. Le calcul n'est pas modifié.

- `docs/` : les fichiers d'origine utilisés, tels quels.
- `tracker/` : les ajouts du tracker.
- `build.py` : assemble le tout et le range dans `app/null.html` (`python3 null-calc/build.py`).

## Outils repris du calculateur de Baat01
Move Categories, filtre d'attaques, Range Calculator, mini-calculatrice, application d'un jet aux PV, fractions de PV
et Full HP viennent de https://github.com/Baat01/Null-1.2-Damage-Calc (licence MIT, `licenses/MIT-baat01.txt`).
Fichiers : `tracker/outils*`. Le calcul des dégâts n'est pas modifié.
