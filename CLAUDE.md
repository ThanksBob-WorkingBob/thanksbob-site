# Site de Thanks Bob : règles de travail

Ce dépôt contient tout le site https://thanksbob.app/, et rien d'autre. L'application (web, ordinateur, iPhone) est dans `ThanksBob-WorkingBob/workingbob-appPC` : une demande sur l'application ne se traite pas ici.

## Travailler et publier

- Tout est sur `main`, sans autre branche (demande du propriétaire). Un envoi sur `main` se publie tout seul si les essais passent.
- Un changement visible se montre au propriétaire en images avant d'être envoyé sur `main`, puisque l'envoi le met en ligne.
- Avant chaque envoi : `git pull --rebase origin main`, puis :

      npm test          # règles, liens, traductions
      npm run essai     # le site dans un vrai navigateur (demande Playwright : npm install)

- Ne retirez pas un essai pour passer au vert : corrigez, ou dites ce qui ne passe pas.

## Numéro du site

- Il est dans `site/version.json`, s'écrit A.B.C, et n'a pas de lien avec ceux des applications. **A** : site refait. **B** : nouveauté (page, section, nouvel habillage). **C** : corrections. Quand un chiffre monte de 1, ceux de droite reviennent à 0.
- Il avance à chaque envoi qui change `site/` ou `traductions/`. La session choisit le chiffre et dit pourquoi dans son message. Vérifier : `node outils/version.mjs origin/main`.

## Où mettre les choses

- Les pages s'écrivent en français, dans `site/*.html`. Leurs traductions vont dans `traductions/<langue>.json`, puis `npm run langues` refait les pages des cinq autres langues. Ne modifiez pas `site/en/`, `es/`, `de/`, `ja/`, `ko/` à la main.
- `site/site.css` ou un script change : augmentez le numéro derrière son nom dans les pages (`site.css?20`), sinon les visiteurs gardent l'ancien.
- Bob, le logo, les logos et la liste des IA viennent de l'application : `npm run app` les reprend. Ne les modifiez pas ici, la reprise suivante effacerait le changement. À lancer quand les IA proposées ou Bob changent ; chaque publication signale s'il y a un écart.
- Working Bob se télécharge depuis sa page d’accueil (`#telecharger`). Thanks Bob n’est pas sorti : ses pages proposent seulement de laisser son adresse mail (`#prevenir`). Sur Mac, l’application est Working Bob seul ; son fichier garde le nom `ThanksBob-Mac.dmg`.
- Une nouvelle version de Working Bob sort : mettez-la en grand en haut de `workingbob-nouveautes.html` (numéro, date, deux à quatre points courts et généraux, ou toutes ses nouveautés avec la classe `grande` pour une grande version comme la 7.0 : ce que ça apporte, jamais le détail ni la façon de faire, pour ne pas aider à copier). Chaque point dit ce que la personne peut faire ou ce qu’elle y gagne, jamais « plus simple », « mieux » ou « moins de » : on croirait que l’application n’était pas bonne avant (demande du propriétaire ; les versions 3 et 4 gardent ces tournures, c’étaient les premières). La page garde la dernière en grand, puis en cases les autres versions de la même grande version (7.1, 7.0). Les grandes versions d’avant ont un bouton chacune en bas (« Version 6 », sans numéro détaillé), avec toutes leurs nouveautés. Une grande version qui a son bouton n’apparaît plus du tout au-dessus (demande du propriétaire) : à la sortie de la 8.0, toutes les 7 passent dans « Version 7 ». Un nouveau bouton demande sa ligne `data-v` dans `site.css`.
- Les boutons de téléchargement mènent aux versions publiées par `ThanksBob-WorkingBob/workingbob-appPC`. `site/site.js` lit le numéro dans le nom de la version : `v2.4.0`, ou `v2.4.4-wb3.0.0` quand Working Bob a le sien.
- Les images montrent l'application dans un MacBook ou un iPhone, jamais l'application web. Celles du Mac, et le film de l'accueil de Working Bob, viennent de la vraie application faite avec Xcode, jamais de la version Windows ou Linux (demande du propriétaire). Elles se font dans le dépôt de l'application, branche `claude/photos-mac` (`apple/photos-site/`) : l'envoi lance un Mac de GitHub, qui rend les images et le film dans les six langues. Copiez-les ensuite dans `site/img/`.
- Le film a une version par langue (`img/workingbob-film-<langue>.webm` et `.mp4`), l'image de partage de Working Bob aussi (`img/partage-workingbob-<langue>.jpg`).
- `site/img/mail/` sert aux mails de compte (`supabase/mails/`, dépôt de l'application), même si aucune page ne les montre. Ne les renommez pas et ne les retirez pas : les mails déjà reçus les affichent encore.
- `ailleurs.js`, `404.html` et `sw.js` s'occupent des anciennes adresses et de l'application qui vivait ici autrefois : gardez-les.
- Liens internes sans « .html ». Vers l'application, écrivez l'adresse complète, `https://app.thanksbob.app/`.

## Choix du propriétaire

- Thanks Bob est clair : bleus très pâles et sections au bleu de l'application, pas de fond blanc, pas d'étoiles autour de Bob. La nuit est réservée à Working Bob.
- Pas de barre de séparation sur les pages Working Bob : des cases.
- Bob ne se chatouille pas sur le site : c'est réservé à l'application.
- Le guerrier ne combat pas le code sur le site (`img/combat.webm`) : c'est réservé à l'application.
- Peu de texte, des affirmations précises et vérifiables. Pas de tableau comparatif ni de liste à cocher sur la page Working Bob.

## À ne pas faire

- Aucune clé secrète : ce dépôt est public.
- Aucun script écrit dans une page, aucun `onclick` : les pages n'acceptent que des fichiers de script.
- Pas de lien vers les dépôts ni de mention du code sur le site. Les IA sont open source, pas l'application.
- Rien à vendre tant que l'abonnement est fermé dans l'application.
- La page des mentions légales n'est liée nulle part tant qu'elle contient « À COMPLÉTER ».
