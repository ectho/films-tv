# Films TV 2

Module TizenBrew en français conçu pour les télécommandes Samsung. Cette version vise notamment le téléviseur Q60R sous Tizen 5. Elle adapte le catalogue et le lecteur déjà présents sur le site.

## Installer la version 2

1. Dans **TizenBrew**, ouvre **Module Manager** puis **Add GitHub Module**.
2. Saisis `ectho/films-tv@salon` et valide. Laisse la première version en place.
3. Ferme complètement TizenBrew, puis rouvre-le et sélectionne **Films TV 2.0.1**. Le repère **2.0.1** apparaît en haut à droite du catalogue.

Pour retrouver la version précédente, lance l'ancienne vignette **Films TV**. La version d'origine est aussi disponible avec `ectho/films-tv@ec11559`.

## Parcourir le catalogue

- À l’accueil, utilise **gauche et droite** pour parcourir une rangée et **haut et bas** pour en changer. Depuis la première rangée, **haut** ouvre la barre de navigation.
- Choisis **À l’affiche** pour voir toute la grille. Les pages suivantes se chargent pendant la descente. En cas de coupure, sélectionne **Réessayer**.
- Dans **Genres**, choisis une catégorie avec les flèches et valide avec **OK**. **Retour** ramène au choix du genre.
- Dans **Recherche**, saisis le titre au clavier de la télé et valide. **Site** affiche la page d’origine. La touche rouge ou le bouton de retour à Films TV réaffiche le catalogue.
- Ouvre une fiche avec **OK**. Les flèches haut et bas font défiler un résumé long. Pour une série, ouvre **Épisodes**, choisis le numéro et valide.

## Pendant la lecture

| Touche | Effet |
| --- | --- |
| OK ou Lecture / Pause | Met en pause ou relance |
| Gauche ou droite | Recule ou avance de 10 secondes |
| Appui maintenu | Saute par pas de 30 secondes si la télé répète les événements |
| Haut ou bas | Affiche brièvement le temps et la progression |
| Retour ou Stop | Quitte la vidéo et recharge la fiche pour libérer le lecteur |
| Retour depuis la fiche | Revient à la sélection dans le catalogue |
| Rouge | Revient directement au catalogue |
| Vert | Lance ou quitte le lecteur |

La lecture occupe toute la surface disponible en conservant les proportions de la vidéo. Si le lecteur demande une action pour démarrer, appuie sur **OK**. Si la roue tourne toujours au bout de 8 secondes et que le message « Chargement en attente » apparaît, **OK** relance la demande. **Retour** reste disponible pendant le chargement.

## Reprise et affiches

La position est mémorisée à partir de 5 secondes, environ toutes les 5 secondes et lors d'une pause ou d'un retour. Choisis **Reprendre** ou **Du début**. Chaque épisode a sa propre position. Les titres terminés disparaissent de la rangée de reprise.

Les 60 dernières positions sont stockées dans le navigateur de la TV, sur le domaine du site. Les autres personnes qui utilisent ce profil peuvent les voir. Effacer les données du site supprime les positions. La reprise dépend du stockage local, de la durée fournie par le lecteur et de sa capacité à se déplacer dans la vidéo.

Le module limite les images actives aux rangées proches de l’écran. Il réessaie certaines tailles et peut vérifier les métadonnées de la page ou de la fiche. Si aucune affiche n’est accessible, le titre reste lisible sur une vignette colorée.

## Vérification pour les développeurs

Avec Node.js et Playwright installés, exécuter `npx playwright install chromium` puis `node tests/tv.cjs`. La variable facultative `CHROMIUM` indique le chemin d'un navigateur déjà installé. Le test utilise 221 entrées fictives et un lecteur simulé, sans accès au site. Il couvre la pagination, les erreurs, les touches, les épisodes, le démarrage avant réception de la durée, la reprise après démarrage et le retour. Le comportement sur le matériel Samsung reste à confirmer.
