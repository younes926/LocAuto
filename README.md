# LocAuto

Maquette front-end responsive pour un service envisagé de mise en relation autour de la location de voitures entre particuliers à Paris et en Île-de-France. Cette maquette **n'est pas une plateforme juridiquement validée** et ne doit pas être présentée comme une garantie de location ou d'assurance.

## Site et déploiement

Le site est statique et sans dépendances de build. Ouvrir `index.html` localement ou importer le dépôt dans Vercel en tant que projet **Other**, avec le répertoire racine. Vercel déploie les fichiers à la racine.

## Authentification et annonces réelles — configuration nécessaire

L'interface permet de choisir un compte « particulier » ou « propriétaire » et comprend connexion, inscription, confirmation e-mail et récupération de mot de passe. **Aucun compte ne peut être créé tant que Supabase n'est pas configuré** : le prototype n'enregistre pas les mots de passe dans le navigateur.

1. Crée un projet Supabase et active la confirmation d'adresse e-mail dans les réglages Auth.
2. Dans SQL Editor, examine puis exécute `supabase-schema.sql`. Vérifie les politiques RLS avant d'ouvrir l'inscription publique. Les nouvelles annonces sont `pending_review`, invisibles au public, jusqu'à une approbation manuelle par une personne autorisée.
3. Dans `supabase-config.js`, renseigne le Project URL et la clé `anon`/publishable publique. **Ne place jamais de clé `service_role` dans les fichiers du site.** Cette configuration publique est normale uniquement avec RLS activée et testée.
4. Redéploie sur Vercel. Teste inscription, confirmation e-mail, connexion, récupération et isolation des données avec deux comptes distincts.

Les avis, tarifs et images de démonstration sont fictifs. Les annonces réelles ne deviennent visibles qu'après une approbation via une procédure opérateur authentifiée et contrôlée. Le prototype n'a ni réservation, ni paiement, ni vérification d'identité/permis/véhicule, ni assurance intégrée, ni système de signalement complet.

## Documents juridiques

`mentions-legales.html`, `confidentialite.html`, `conditions.html` et `cookies.html` sont des **brouillons de préparation**, contenant des champs entre crochets à compléter. Ils ne certifient pas la conformité au droit français/UE. Avant lancement, complète identité/statut/adresse de l'éditeur, contact, informations d'hébergement, finalités et bases légales, durées, droits, transferts, médiation/réclamations si applicables, règles de plateforme, modération et obligations fiscales. Fais relire les documents et le parcours par un juriste connaissant les plateformes et la location de véhicules entre particuliers.

Vérifie particulièrement l'assurance couvrant explicitement la location, les responsabilités et sinistres, le contrat entre les parties, l'information précontractuelle, les obligations de plateforme, les règles de consommation, la sécurité, le traitement des données et la fiscalité. Le site ne garantit aucun revenu ni aucune couverture d'assurance. Ne collecte pas de pièces d'identité, permis, coordonnées bancaires ou données sensibles dans cette maquette.

Les liens Google Fonts et images Unsplash chargés dans le navigateur peuvent transmettre des données techniques à ces fournisseurs ; la politique de confidentialité et l'inventaire des traceurs doivent refléter les services réellement actifs. La région Supabase et les paramètres de transfert des données doivent également être vérifiés.
