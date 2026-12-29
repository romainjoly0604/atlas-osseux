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

## Modèle anatomique 3D détaillé

Le visualiseur charge le modèle Écorché, qui fournit des maillages anatomiques nommés et séparés. Cette version affiche les éléments du groupe squelette : os, cartilages et dents. La source annonce 198 maillages osseux, 42 cartilages et 28 dents ; ce n'est donc pas encore une représentation vérifiée des 206 os individuels du décompte anatomique classique.

Le modèle est chargé depuis le dépôt [Charleeh/ecorche](https://github.com/Charleeh/ecorche). Il est dérivé de BodyParts3D et de Z-Anatomy. Les fichiers du modèle sont sous licence **CC BY-SA 4.0**. Voir [les crédits et attributions](https://github.com/Charleeh/ecorche/blob/main/ATTRIBUTION.md) et [la licence](https://creativecommons.org/licenses/by-sa/4.0/). Le code de ce visualiseur est distinct du modèle 3D.

Ce projet est un support éducatif et ne remplace pas un atlas médical de référence.
