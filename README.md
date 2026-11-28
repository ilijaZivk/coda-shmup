# Coda Shmup
This is the base project used as teaching material for the gamedev module at Coda

## Suivre le cours commit par commit
Forkez ce repo, clonez votre fork, puis lancez une seule fois, à la racine du clone :

```bash
git config alias.go '!f() { h=$(git rev-list --reverse main | sed -n "$((10#$1))p"); git clean -fdq && git switch -q -fC cours "$h" && git log -1 --oneline; }; f'
```

Ensuite, pour aller au commit numéro 09 du cours (le numéro affiché sur les slides) :

```bash
git go 09
```

`git go` efface vos changements locaux et place la branche `cours` sur ce commit. Si le jeu ne démarre plus après un changement de commit, lancez `npm install`.

## Configurer les ennemis

Les ennemis sont définis dans `public/assets/Data/enemies.json`. Chaque entrée crée un type d'ennemi avec son propre
pool et son propre timer de spawn : ajouter une entrée suffit à ajouter un ennemi, sans toucher au code.

| Champ                                    | Description                                                                      |
|------------------------------------------|----------------------------------------------------------------------------------|
| `texture`                                | Frame de l'atlas. L'animation de tir utilise `<texture>-shoot0` et `-shoot1`      |
| `health`                                 | Points de vie                                                                    |
| `spawn.delay` / `spawn.maxActive`        | Délai entre deux spawns (ms) / nombre maximum d'ennemis de ce type en vie        |
| `movement.speed`                         | Vitesse de descente (px/ms)                                                      |
| `movement.sine.amplitude` / `frequency`  | Optionnel : oscillation horizontale (px) / nombre d'oscillations par seconde      |
| `weapon.minShootDelay` / `maxShootDelay` | Délai aléatoire entre deux tirs (ms)                                             |
| `weapon.spread.count` / `angle`          | Optionnel : nombre de bullets par tir / angle total de l'éventail (degrés)        |
| `weapon.bullet`                          | Taille, couleur (`"#rrggbb"`), vitesse et dégâts des bullets                      |

Exemples de `weapon.spread` : `{"count": 3, "angle": 30}` pour un éventail de 3 bullets sur 30°,
`{"count": 60, "angle": 360}` pour un anneau de 60 bullets. Sans `spread`, l'ennemi tire une seule bullet.

## Matériel pédagogique
- [COURS.md](COURS.md) — support de cours : concepts Phaser, patterns, processus dev, idées de features
- [EVALUATION.md](EVALUATION.md) — sujet de l'évaluation notée (nouvel ennemi sinusoïdal + spread shot + config JSON, branche `eval` + PR)
- [docs/](docs/) — plan de cours jour par jour, outline des slides, présentation « coder avec un agent IA », review du matériel
- [slides/](slides/) — slides des 3 jours de cours (Slidev, voir [slides/README.md](slides/README.md))

## Credits
- [Phaser](https://phaser.io/) for the game engine
- [Kenney](https://kenney.nl/) for the assets (CC0 license — https://kenney.nl/support)