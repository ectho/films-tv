# Films TV

Module TizenBrew adapté à la Samsung Q60R (Tizen 5). Il ouvre la rubrique **À l’affiche** d’IVdid en grandes vignettes, utilise la recherche du site et ouvre la fiche choisie avec la télécommande. Le catalogue est chargé au fur et à mesure avec **Afficher plus**.

## Installation dans TizenBrew

1. Décompresse l’archive sur le PC.
2. Crée un dépôt **public** nommé `films-tv` sur [GitHub](https://github.com/new). Ajoute `package.json` et `tv.js` à la **racine** du dépôt, sur la branche `main`. Tu peux aussi ajouter ce guide. Un dépôt sans fichier peut utiliser le lien **uploading an existing file** pour son premier envoi.
3. Sur la télé, ouvre **TizenBrew**, à l’écran où tu vois la vignette **TizenTube**.
4. Ouvre **Module Manager → Add GitHub Module**. Saisis `TON-PSEUDO/films-tv@main` en mettant ton vrai pseudo GitHub, puis valide.
5. Ferme et rouvre TizenBrew. Ouvre la vignette **Films TV**.

## Utilisation

- Les flèches déplacent la sélection. **OK** ouvre la fiche du film.
- Dans **Titre du film**, saisis ta recherche avec le clavier de la télé, puis valide **Rechercher**.
- Sur la fiche, choisis **Lecture en plein écran**. Cette commande ouvre le lecteur déjà présent sur la fiche. Si la télé propose son propre bouton de lecture dans le lecteur, valide-le à la télécommande.
- **Retour au catalogue** reprend la liste et les derniers résultats affichés. La touche rouge revient aussi au catalogue. Sur une fiche, la touche verte ouvre le lecteur en plein écran.
- **Ouvrir le site** redonne accès à la page d’origine. La touche rouge rouvre la grille.

Le module utilise l’adresse IVdid du `package.json` et le catalogue affiché par le site. Si l’adresse d’IVdid change, il faudra adapter l’adresse de départ et, si nécessaire, les sélecteurs du catalogue. La lecture dépend du lecteur de la fiche et de sa compatibilité avec la télé.
