# LocAuto

Maquette front-end responsive pour un service de mise en relation autour de la location de voitures entre particuliers à Paris et en Île-de-France.

## Lancer le site

Aucune installation ni dépendance n'est nécessaire : ouvrez `index.html` dans un navigateur. Pour le publier, importez le dépôt dans Vercel en tant que projet statique ; les fichiers sont à la racine et aucun build command n'est requis.

## Fonctionnalités de démonstration

- Recherche simple par ville et filtres par catégorie.
- Tri par prix, favoris temporaires pendant la session et fiches d'annonces de démonstration.
- Formulaire de proposition qui enregistre une annonce dans le `localStorage` de l'appareil courant uniquement.
- Aucune API, aucun compte, aucune réservation, aucun paiement et aucune transmission de données.

Les annonces, avis, tarifs et images sont des exemples. Le formulaire ne publie pas une vraie annonce en ligne et le bouton d'annonce ne contacte personne. Avant une exploitation réelle, il faudra construire un backend sécurisé, cadrer les modalités d'assurance et de responsabilité, rédiger les documents nécessaires et vérifier la réglementation applicable en France. Le site ne garantit aucun revenu.

## Déploiement Vercel

Dans Vercel, choisissez **Add New → Project**, importez `younes926/LocAuto`, puis déployez avec la configuration statique par défaut. Si Vercel demande un framework, sélectionnez **Other** ; laissez la commande de build vide et utilisez le répertoire racine comme répertoire de sortie.
