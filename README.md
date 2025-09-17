> **Test technique** — Front-end Vue.js pour visualiser et surveiller les paramètres vitaux des patients en temps réel.

---

## 🔎 Présentation

L'application propose un tableau de bord clair et réactif permettant aux équipes soignantes de :

- Visualiser la liste des patients et un aperçu de leurs signes vitaux en temps réel.
- Consulter les détails d'un patient avec des graphiques interactifs sur les 24 dernières heures (fréquence cardiaque, température, tension artérielle).
- Rechercher et éditer les informations patient (prénom, nom, âge, MRN).
- Recevoir des alertes visuelles lorsque des paramètres dépassent des seuils prédéfinis.

L'implémentation utilise des données simulées (mock) pour reproduire un flux de mesures et met en place une boucle d'actualisation périodique (toutes les 60s) pour simuler le temps réel.

---

## ✅ Fonctionnalités clés

- **Liste patients** : aperçu (HR, température, PA) avec statut coloré (STABLE / WATCH / CRITICAL).
- **Détail patient** : graphiques 24h pour HR, température et PA (systolique/diastolique) via Chart.js.
- **Recherche** : filtrage par nom ou numéro de dossier médical (MRN).
- **Édition** : modification des informations patient (persistées en mémoire dans le store).
- **Mécanique d'alerte** : évaluation automatique du statut via `src/utils/thresholds.js`.
- **Mock API & simulation** : `src/services/mockApi.js` génère des séries 24h et simule des mises à jour progressives.
- **Tests unitaires** : exemples de tests pour la logique d'évaluation (`vitest`).

---

## 🧩 Stack technique

- **Framework** : Vue 3 (Composition API)
- **State** : Pinia
- **Routing** : vue-router
- **Graphiques** : Chart.js
- **Bundler / Dev server** : Vite
- **Tests** : Vitest
- **Conteneurisation** : Docker + `docker-compose`

---

## 📁 Structure du projet (extrait)

