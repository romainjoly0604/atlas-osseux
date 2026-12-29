# Atlas osseux — exploration 3D

Une première version d'un atlas anatomique interactif en français.

## Lancer le site

Le site utilise Three.js depuis un CDN. Une connexion Internet est donc nécessaire pour charger la bibliothèque 3D.

- Ouvrir `index.html` via un serveur local, ou publier le dépôt avec GitHub Pages.
- Dans GitHub : **Settings → Pages → Deploy from a branch → main → / (root) → Save**.

## Commandes

- Glisser avec la souris : tourner autour du squelette.
- Molette : zoomer.
- Cliquer sur un élément osseux : afficher sa fiche.
- Utiliser la recherche et les régions pour filtrer le modèle.

## À propos du modèle

Cette première version construit un modèle 3D pédagogique directement dans Three.js. Les formes sont stylisées et les informations anatomiques sont synthétiques. Les nombres affichés dans les régions correspondent au décompte anatomique classique du squelette adulte ; ils ne signifient pas que chaque os individuel est déjà modélisé séparément dans cette première version. Le modèle pourra être enrichi avec un maillage anatomique détaillé et la sélection individualisée des 206 os.

Ce projet est un support éducatif et ne remplace pas un atlas médical de référence.
