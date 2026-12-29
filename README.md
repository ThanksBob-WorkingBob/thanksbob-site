# Le site de Thanks Bob

Tout le site https://thanksbob.app/ est ici : pages, traductions, images, essais et publication. L'application est dans un autre dépôt (`ThanksBob-WorkingBob/workingbob-appPC`), en ligne sur https://app.thanksbob.app/.

| Dossier | Contenu |
|---|---|
| `site` | Le site, tel qu'il est publié. Pages françaises à la racine, autres langues dans `en`, `es`, `de`, `ja`, `ko` |
| `traductions` | Les textes traduits, une langue par fichier |
| `outils` | Pages traduites, liste des IA, reprise de l'application, numéro de version |
| `essais` | Essais automatiques |
| `supabase` | La liste d'attente avant la sortie, à coller dans Supabase |

Voir en local : `python3 -m http.server -d site`, puis http://localhost:8000.

Publier : envoyer sur `main`. Les essais passent, puis le site part en ligne, en quelques minutes.

## Droits

Le site, le nom, le logo et le personnage de Bob restent la propriété de leurs auteurs : aucune licence libre. Les polices Outfit et Atkinson Hyperlegible Next sont sous licence OFL 1.1 (`site/OFL-outfit.txt`, `site/polices/OFL-atkinson.txt`). Les logos des IA et des applications appartiennent à leurs propriétaires.
