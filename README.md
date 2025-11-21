# 🏁 Jeu de Course de Voiture

Un jeu de course de voiture en ligne droite développé en HTML5, CSS3 et JavaScript vanilla. Affrontez 7 adversaires sur une piste rectiligne, complétez 3 tours et utilisez votre boost stratégiquement pour remporter la victoire !

## 🎮 Fonctionnalités

### Course
- **8 voitures** en compétition (vous + 7 adversaires)
- **3 tours** à compléter pour terminer la course
- **Système de positions** en temps réel
- **Mini-carte** pour suivre la progression de toutes les voitures
- **Effets visuels** : particules, flammes de boost, animations fluides

### Système de Boost
- **Barre de boost** rechargeable
- **Multiplicateur de vitesse** pendant le boost actif
- **Super boost** à haute vitesse (accélération x3)
- **Gestion stratégique** de l'énergie de boost

### Système de Médailles
- **Médailles d'or, d'argent et de bronze** selon votre position finale
- **1ère place** : Or + Argent + Bronze
- **2ème place** : Argent + Bronze
- **3ème place** : Bronze
- **Collection persistante** sauvegardée dans le navigateur

### Boutique
- **Skins de voiture** : 5 couleurs différentes à débloquer
- **Améliorations** :
  - Vitesse maximale (+1, +2, +3)
  - Accélération (+1, +2, +3)
  - Capacité de boost (+20%, +40%, +60%)
- **Achat avec médailles** gagnées en course

### Interface
- **Design moderne** avec effets de lueur et animations
- **Affichage en temps réel** : position, tours, vitesse
- **Écran de podium** animé à la fin de la course
- **Responsive** et optimisé pour mobile

## 🎯 Contrôles

| Touche | Action |
|--------|--------|
| **ESPACE** | Accélérer |
| **← →** | Changer de voie |
| **SHIFT** | Activer le boost |
| **Échap** | Fermer la boutique |

## 🌐 Jouer en Ligne

Le jeu est disponible en ligne via GitHub Pages :

**🎮 [Jouer maintenant](https://lucjoon.github.io/course/)**

## 🚀 Installation Locale

Si vous préférez jouer localement :

1. Clonez le dépôt :
```bash
git clone https://github.com/lucjoon/course.git
cd course
```

2. Ouvrez `index.html` dans votre navigateur web

C'est tout ! Aucune installation ou dépendance requise.

## 📦 Déploiement sur GitHub Pages

Pour déployer ce projet sur GitHub Pages :

1. Allez dans les **Settings** de votre dépôt GitHub
2. Cliquez sur **Pages** dans le menu de gauche
3. Sous **Source**, sélectionnez la branche **main**
4. Cliquez sur **Save**
5. Votre site sera disponible à l'adresse : `https://lucjoon.github.io/course/`

## 📁 Structure du Projet

```
course/
├── index.html      # Page principale du jeu
├── game.js         # Logique du jeu et moteur de rendu
└── README.md       # Ce fichier
```

## 🎨 Technologies Utilisées

- **HTML5** : Structure de la page
- **CSS3** : Styles et animations
- **JavaScript (Vanilla)** : Logique du jeu, rendu Canvas
- **Canvas API** : Rendu graphique 2D
- **LocalStorage** : Sauvegarde des médailles et items achetés
- **Google Fonts (Orbitron)** : Police de caractères futuriste

## 🎮 Comment Jouer

1. **Démarrez** : Appuyez sur ESPACE pour accélérer
2. **Changez de voie** : Utilisez les flèches gauche/droite pour dépasser vos adversaires
3. **Utilisez le boost** : Maintenez SHIFT pour activer le boost et augmenter votre vitesse
4. **Complétez 3 tours** : La course se termine après 3 tours complets
5. **Gagnez des médailles** : Finissez dans le top 3 pour gagner des médailles
6. **Achetez des améliorations** : Utilisez vos médailles dans la boutique pour améliorer votre voiture

## 🏆 Objectifs

- Terminer la course en **1ère position** pour gagner le maximum de médailles
- Collectionner toutes les **skins de voiture**
- Débloquer toutes les **améliorations**
- Améliorer votre temps de course

## 🔧 Personnalisation

Le jeu utilise le **localStorage** du navigateur pour sauvegarder :
- Vos médailles collectées
- Les items achetés dans la boutique
- Votre skin de voiture sélectionné

Ces données persistent entre les sessions de jeu.

## 📝 Notes

- Le jeu est optimisé pour les navigateurs modernes
- Compatible avec les appareils mobiles (contrôles tactiles possibles)
- Les performances peuvent varier selon la puissance de votre appareil

## 📄 Licence

Ce projet est libre d'utilisation pour des fins éducatives et personnelles.

## 👤 Auteur

Développé par [lucjoon](https://github.com/lucjoon)

---

**Amusez-vous bien et bonne course ! 🏁**

