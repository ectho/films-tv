# Films TV T4 · 2.0.3

Module TizenBrew en français pour les télécommandes Samsung, destiné aux TV Tizen 4 de 2018. Il adapte le catalogue et le lecteur déjà présents sur le site.

## Installer et mettre à jour

1. Sur la TV Tizen 4, ouvre **TizenBrew → Gestionnaire de modules → Ajouter un paquet GitHub**.
2. Saisis `ectho/films-tv@tizen4` puis valide. Tu peux conserver la vignette précédente.
3. Choisis **Films TV T4**. Le repère **T4 · 2.0.3** s’affiche en haut à droite du catalogue. Si la vignette manque, quitte complètement TizenBrew et rouvre-le.

Cette adresse suit la branche `tizen4`. Une nouvelle publication sur cette branche devient disponible lorsque le service TizenBrew recharge le module après actualisation du cache de distribution. Cela peut prendre plusieurs heures. Si la version affichée est ancienne, redémarre complètement la TV. Il est inutile de ressaisir le nom du paquet.

La branche `salon` et la version fixe `ectho/films-tv@a32ad95` restent indépendantes. Pour revenir à la version 2.0.1, ouvre sa vignette. T4 peut lire les positions de lecture déjà présentes sur cette TV et enregistre ses propres positions séparément.

## Démarrage

TizenBrew sert un petit écran de démarrage sur la TV. Celui-ci attend que le module soit prêt avant d’ouvrir le catalogue. Si le premier chargement du module échoue, l’écran tente une seule relance automatique puis propose **OK · Réessayer**. Les pages qui chargent leurs titres tardivement sont surveillées pendant une durée limitée. Si le site nécessite une intervention, la page d’origine reste accessible.

## Parcourir le catalogue

- À l’accueil, utilise **gauche et droite** pour parcourir une rangée et **haut et bas** pour en changer. Depuis la première rangée, **haut** ouvre la barre de navigation.
- Choisis **À l’affiche** pour parcourir les films par rangées de six. Les pages suivantes se chargent pendant la descente. En cas de coupure, sélectionne **Réessayer**.
- Dans **Genres**, choisis une des douze catégories réparties sur trois rangées avec les flèches et valide avec **OK**. **Retour** ramène au choix du genre.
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

La lecture occupe toute la surface disponible en conservant les proportions de la vidéo. Si le lecteur demande une action pour démarrer, appuie sur **OK**.

Si la roue tourne encore après 8 secondes, attends « Chargement en attente » puis appuie **une fois sur OK**. Laisse ensuite une vingtaine de secondes au lecteur. Si la lecture ne démarre toujours pas, Films TV peut rouvrir le lecteur intégré une seule fois, à la même place dans l’application. **Retour** reste disponible pendant le chargement.

En cas d’échec, note le message et le numéro éventuel. Une flèche **haut** ou **bas** réaffiche le diagnostic pendant le blocage. Le module affiche les codes numériques signalés par le lecteur ou le navigateur. Un blocage sans code ne suffit pas à identifier la cause.

## Reprise et affiches

La position est mémorisée à partir de 5 secondes, environ toutes les 5 secondes et lors d'une pause ou d'un retour. Choisis **Reprendre** ou **Du début**. Chaque épisode a sa propre position. Les titres terminés disparaissent de la rangée de reprise.

Les 60 dernières positions sont stockées dans le navigateur de la TV, sur le domaine du site. Les autres personnes qui utilisent ce profil peuvent les voir. Effacer les données du site supprime les positions. La reprise dépend du stockage local, de la durée fournie par le lecteur et de sa capacité à se déplacer dans la vidéo.

Le module limite les images actives aux rangées proches de l’écran. Il réessaie certaines tailles et peut vérifier les métadonnées de la page ou de la fiche. Si aucune affiche n’est accessible, le titre reste lisible sur une vignette colorée.

## Vérification pour les développeurs

Avec Node.js et Playwright récents, exécuter `npx playwright install chromium` puis les trois commandes suivantes. La variable facultative `CHROMIUM` indique le chemin d’un navigateur déjà installé.

- `node tests/tizen4.cjs` vérifie le premier démarrage, les arrivées tardives, la récupération après une panne, les dimensions en 720p et 1080p, les 12 filtres et le changement de page au milieu d’une rangée.
- `node tests/tv.cjs` parcourt 221 titres fictifs et contrôle les affiches, la recherche, les épisodes, le démarrage du lecteur, la pause, la reprise et la séparation des positions de lecture.
- `node tests/lecture.cjs` simule un lecteur bloqué, une reprise après réouverture, une panne persistante et l’annulation de la relance par pause ou retour.

Ces tests utilisent Chromium et des données locales. La validation finale se fait sur la TV.
