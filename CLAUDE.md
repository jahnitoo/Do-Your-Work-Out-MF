# Do your work out MF : notes pour Claude

Site web perso pour téléphone : suivre une séance de muscu à la maison avec des cases à cocher et un chrono de repos de 1 min 30. L'utilisateur écoute un podcast en même temps et son attention décroche : il doit voir d'un coup d'œil où il en est.

Chrome sur Samsung Galaxy A36 (Android), portrait 412 × 780. 100 % client, pas de compte, pas de serveur, UI en français, pas d'emoji, pas de tiret cadratin.

Appli sœur la plus proche (lecture seule, jamais modifiée d'ici) : Gig Notes (https://github.com/jahnitoo/Gig-Notes). Référence du look and feel : Holy Pitch! (https://github.com/jahnitoo/octavia).

## Règle numéro un
Aucune automatisation, aucun historique, aucune statistique, **aucune fonction ajoutée sans demande explicite**. Rien ne se déclenche tout seul.

## Expérience partagée
Mes applications partagent un document d'expérience commun : « XP pour création d'application digitale », https://claude.ai/artifact/SDq6oKBZjYrccqHAzviH3i . C'est un document Claude Docs : le lire et le modifier avec les outils Claude Docs (`read` / `update`), jamais par un téléchargement web ni WebFetch.
- **Début de chaque session** : lire ce document EN ENTIER, en particulier son « Mode d'emploi », avant de proposer quoi que ce soit.
- **Fin de chaque livraison, ou quand l'utilisateur dit « capitalise »** : y ajouter ce qui a été appris, en suivant son Mode d'emploi :
  - ajouter sans rien effacer ni réécrire (une information devenue fausse se corrige par une ligne datée qui la remplace) ;
  - dans la bonne section, préfixé par [Do your work out MF] ;
  - seulement ce qui servira à une autre app : une décision, un pattern réutilisable, un piège (problème, cause, solution), un chiffre mesuré. Pas de récit de session ;
  - mettre à jour la fiche de l'app dans « Portefeuille » (statut, version, adresse) et ajouter une ligne en haut du « Journal des contributions ».
- **Relire le document juste avant d'écrire** : une autre session a pu le modifier.
- **Aucun secret dans le document** : ni mot de passe, ni clé d'API, ni jeton.
- Si les outils Claude Docs ne sont pas disponibles dans la session : le dire à l'utilisateur et lui donner le texte à ajouter, section par section, prêt à coller.
- Dernière capitalisation : 30/12/2026, v0.1.0 incluse.

## Stack
- Vite 5 + React 18 + TypeScript strict, versions exactes. Un seul `index.html` (`vite-plugin-singlefile`), polices comprises.
- Vitest (`tests/lib.test.ts`), Playwright Chromium headless (`npm run build && npm run e2e`, environ 10 s, horloge simulée par `page.clock`).
- Prod : GitHub Pages via `.github/workflows/pages.yml`, `base: "./"`. URL : https://jahnitoo.github.io/Do-Your-Work-Out-MF/

## Architecture
- `src/lib/workout.ts` : contenu de la séance. Changer un texte est sans risque ; changer un identifiant perd la coche correspondante.
- `src/lib/checks.ts` : coches = ensemble d'identifiants, clé localStorage `doyourworkout.checks.v1`.
- `src/lib/timer.ts` (pur) : seule l'heure de fin est gardée, le reste se calcule. Gardée dans sessionStorage (`doyourworkout.rest.v1`) : survit à un onglet déchargé par Android, pas à la fermeture de l'onglet.
- `src/lib/alarm.ts` : bip Web Audio et vibration. AudioContext créé dans l'appui sur Lancer. Jamais de balise `<audio>` : elle prendrait la priorité audio d'Android et couperait le podcast.
- `src/lib/wakeLock.ts` : écran allumé tant que la page est visible, redemandé au retour sur l'onglet.
- `src/components/` : `Check` (toutes les cases), `RestTimer` (barre fixe du bas).

## Choix produit (v0.1.0)
Décidés par l'utilisateur :
- Une case par bloc, par exercice et par série ; chacune indépendante, aucune n'en change une autre.
- Séries empilées, une par ligne, « Série 1 : 10-12 » (la version côte à côte a été proposée et refusée).
- Chrono : deux boutons, Lancer et Remettre à zéro, affichés en permanence.
- À la fin : bip court, vibration, changement franc de couleur jusqu'à la remise à zéro.
- « Tout décocher » avec confirmation.
- Pas de hors ligne ni d'installation (proposé, refusé).

Choisis par Claude, à confirmer à l'usage :
- Ambre = à faire ou en cours, gris = coché, barre entière verte = repos fini.
- Lancer est sans effet pendant le décompte (un appui de trop ne rallonge pas le repos). Une fois le repos fini, il repart directement à 1 min 30, sans passer par Remettre à zéro.
- « Tout décocher » est en bas de page, après le bonus, et ne touche pas au chrono.
- Un rechargement après la fin du repos garde la couleur mais ne sonne pas une seconde fois.

Limite connue : si Chrome passe en arrière-plan pendant le repos, bip et vibration ne sont pas garantis ; l'affichage est juste au retour.

## Façon de travailler
- Une version semver par livraison, commit en français (ce qui change + comment c'est testé), push sur `main`, vérifier le run GitHub Actions.
- Réponses courtes : ce qui a changé, comment c'est vérifié, quoi tester sur le téléphone.
- Playwright ne clique pas un bouton `aria-disabled` : `click({ force: true })`.
