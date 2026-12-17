# VOUS ÊTES LE CHEF DE PROJET !

**9 décisions. Une équipe. Un projet à sauver.**

Simulation narrative interactive destinée à une présentation universitaire sur le thème :

> **La diversité des personnalités et le processus de communication**

Le public incarne le chef de projet d'une équipe de cinq profils fictifs qui doit livrer l'application **Nexus** en cinq jours. À chaque étape, le public vote à main levée entre trois réponses ; le présentateur sélectionne la majorité ; la conséquence s'affiche, les quatre indicateurs évoluent, et la situation suivante s'adapte aux décisions précédentes.

Application **100 % HTML5 / CSS3 / JavaScript vanilla**, sans framework, sans backend, sans compte, sans QR code et **sans connexion Internet**.

---

## 1. Lancer le jeu

### Méthode simple (recommandée en présentation)

Ouvrir directement **`index.html`** dans un navigateur récent (Chrome, Edge, Firefox, Chromium, Safari).

- Aucun serveur, aucune installation, aucune dépendance.
- Toutes les ressources (icônes SVG, fond, styles, script) sont locales.

### Méthode avec petit serveur local (optionnelle)

```bash
cd interactive-game
python3 -m http.server 4173
# puis ouvrir http://127.0.0.1:4173/index.html
```

Utile seulement pour tester sur un autre appareil du réseau local ou pour lancer les tests navigateur.

### En présentation

1. Ouvrir `index.html`, cliquer sur **Commencer le jeu**.
2. Le bouton **Plein écran** en haut à droite masque l'interface du navigateur.
3. Le bouton **Guide** affiche le déroulé animateur et les raccourcis.
4. Le tableau de bord des quatre indicateurs reste collé en haut de l'écran pendant toute la partie.

**Raccourcis clavier :**

| Touche | Action |
|---|---|
| `1` `2` `3` ou `A` `B` `C` | Sélectionner une réponse |
| `Entrée` | Valider la décision / Continuer vers la suite |
| `Échap` | Fermer une fenêtre (guide, confirmation) |

---

## 2. Ce que contient le jeu

- **9 étapes de décision**, toujours exactement 9 par partie.
- **25 variantes narratives** : 1 variante fixe à l'étape 1, puis 3 variantes possibles à chacune des étapes 2 à 9.
- **75 choix** (3 par variante), chacun avec son texte, sa conséquence immédiate, son impact d'équipe, ses 4 variations d'indicateurs et sa transition vers la variante suivante.
- **5 personnages fictifs** :
  - Youssef — l'analytique
  - Sara — la créative
  - Amine — le réservé
  - Lina — la sociable
  - Karim — l'orienté action
- **4 indicateurs dynamiques** : Confiance, Cohésion, Clarté, Avancement.
- **4 fins possibles**, calculées à partir de plusieurs indicateurs (pas seulement d'une moyenne).
- **Écran final** : titre et texte de la fin, indicateurs finaux animés, décision la plus bénéfique / la plus coûteuse (ou la plus modeste), évolution globale, récapitulatif des 9 décisions, 3 enseignements, bouton **Rejouer**.
- **Mode présentateur** : vote à main levée, aucune conséquence visible avant validation, navigation simple, confirmations avant de quitter ou de réinitialiser une partie en cours.

### Les quatre indicateurs

| Indicateur | Valeur initiale | Signification |
|---|---:|---|
| Confiance | 60 % | Sentiment de sécurité et de confiance entre les membres |
| Cohésion | 60 % | Capacité à collaborer malgré les différences |
| Clarté | 60 % | Qualité de la transmission et de la compréhension des informations |
| Avancement | 30 % | Capacité de l'équipe à progresser vers la livraison |

- Les valeurs sont **bornées entre 0 et 100 %**.
- Les mises à jour sont **cumulatives** : aucun indicateur n'est réinitialisé entre deux questions.
- Les variations affichées sont les variations **réellement appliquées** (après bornage), pour que `ancienne valeur + variation = nouvelle valeur` reste toujours vrai.
- Les chiffres sont des **valeurs pédagogiques fictives**, pas des mesures scientifiques.

### Les quatre fins et leurs règles

Les seuils sont centralisés dans `CONFIG.endings.thresholds` (début de `script.js`). L'ordre d'évaluation est le suivant :

1. **Le projet en difficulté** (`difficulty`) — si :
   - moyenne des 4 indicateurs < 50, **ou**
   - au moins 2 indicateurs < 45, **ou**
   - Confiance < 40, **ou**
   - Cohésion < 40.
2. **L'équipe collaborative** (`collaborative`) — si :
   - Confiance ≥ 68, Cohésion ≥ 68, Clarté ≥ 62, Avancement ≥ 62.
3. **L'équipe sous tension** (`tension`) — si l'Avancement ≥ 62 sans remplir les conditions de l'équipe collaborative : le projet est livré, mais la collaboration reste fragile.
4. **L'équipe préservée, le projet inachevé** (`fragile`) — si Confiance ≥ 52, Cohésion ≥ 52, Clarté ≥ 50 alors que l'Avancement est inférieur à 62 : le climat est resté sain, mais le délai n'a pas été tenu.
5. Sinon : retour à **Le projet en difficulté**.

La Confiance et la Cohésion sont donc évaluées indépendamment de l'Avancement.

### Embranchements : comment ça marche

Chaque choix porte un champ `next` qui désigne la variante de l'étape suivante. Exemple :

- Étape 1, choix A → `s2_impose` (l'organisation imposée crée un désaccord de priorités)
- Étape 1, choix B → `s2_ecoute` (les membres s'expriment, deux propositions émergent)
- Étape 1, choix C → `s2_blame` (Amine se retire)

Chaque variante de l'étape 2 possède elle-même 3 choix, qui pointent vers l'une des 3 variantes de l'étape 3, et ainsi de suite. Les chemins convergent et divergent : le public retrouve les mêmes grandes étapes, mais avec des situations, des tensions et des transitions différentes selon son historique.

Après la validation d'un choix, la situation suivante n'est pas encore affichée : l'écran de conséquence montre d'abord la décision, la conséquence immédiate, l'impact, les variations puis la transition. La situation suivante n'apparaît qu'après **Continuer**.

---

## 3. Structure du projet

```text
interactive-game/
├── index.html                  Structure et écrans (accueil, jeu, conséquence, fin)
├── style.css                   Design complet, animations, responsive
├── script.js                   Configuration + données + moteur + interface
├── README.md                   Ce fichier
├── prompt.txt                  Consigne de passation pour la suite du travail
├── assets/
│   ├── icons/
│   │   ├── trust.svg           Icône Confiance
│   │   ├── cohesion.svg        Icône Cohésion
│   │   ├── clarity.svg         Icône Clarté
│   │   ├── progress.svg        Icône Avancement
│   │   └── favicon.svg         Favicon
│   └── images/
│       └── ambient-grid.svg    Grille décorative du fond
└── tests/
    ├── run-tests.js            Tests automatisés du moteur (Node.js)
    └── browser-smoke.js        Test de fumée navigateur (Chromium + CDP)
```

### Organisation interne de `script.js`

Le fichier est divisé en sections commentées :

1. **CONFIG** : valeurs initiales, liste et couleurs des indicateurs, seuils des fins, nombre d'étapes.
2. **CHARACTERS** : les cinq personnages (nom, rôle, traits, besoin, citation, couleur, initiales).
3. **ENDINGS / APPROACH_LABELS / STYLE_TEXT** : textes des fins, enseignements, libellés de style de parcours.
4. **VARIANTS** : tout le contenu narratif — variantes, situations, questions, choix, conséquences, deltas, `next`.
5. **Logique pure** : `applyDeltas`, `computeEndingId`, `getClimate`, `getDominantApproach`, `getEffects`, `validateGameData`.
6. **GameEngine** : état de la partie, sélection, validation, passage à la suite, calcul de la fin.
7. **Interface** : rendu de l'accueil, du tableau de bord, du jeu, de la conséquence, de la fin, modales, clavier, plein écran.
8. **Boot** : initialisation au chargement du DOM.
9. **Export Node** : `module.exports` pour les tests, sans effet dans le navigateur.

---

## 4. Modifier le contenu

Tout se fait dans `script.js`, sans toucher au HTML ni au CSS pour un changement de contenu.

### Modifier les valeurs de départ ou les indicateurs

Dans `CONFIG.initialState` :

```js
initialState: { trust: 60, cohesion: 60, clarity: 60, progress: 30 },
```

Les libellés, descriptions, couleurs et icônes sont dans `CONFIG.indicators`. Les clés `trust`, `cohesion`, `clarity`, `progress` sont utilisées partout dans les deltas et les seuils : conservez-les si vous ne modifiez pas aussi les données.

### Modifier une question ou une conséquence

Cherchez l'identifiant de la variante dans `VARIANTS` (par exemple `s3_tension`) :

```js
s3_tension: {
  id: 's3_tension', stage: 3,
  scene: 'Lundi, 14 h — La salle de réunion',
  title: "Le choc des approches",
  arrival: "Texte de transition affiché à la fin de l'étape précédente.",
  characters: ['youssef', 'sara', 'karim'],
  situation: "Texte de la situation…",
  question: "Question posée au public ?",
  choices: [
    {
      id: 's3_tension_a', letter: 'A', approach: 'direct',
      label: "Texte affiché sur la carte de choix.",
      short: "Résumé court pour le récapitulatif final.",
      decision: "« Vous avez… » — ce que le public a choisi.",
      consequence: "Conséquence immédiate.",
      impact: "Impact sur l'équipe.",
      deltas: { trust: -5, cohesion: -5, clarity: 5, progress: 8 },
      next: 's4_amine_pressure'
    },
    // … B et C
  ]
}
```

Règles à respecter :

- exactement **3 choix** par variante, lettres `A`, `B`, `C` dans cet ordre ;
- `approach` vaut `direct`, `dialogue` ou `eviter` (sert au style de parcours affiché à la fin) ;
- les 4 clés de `deltas` doivent être des nombres ;
- `next` doit être l'`id` d'une variante de l'étape `stage + 1` ;
- à l'étape 9, `next` doit être `null` ;
- chaque variante doit rester atteignable depuis `s1_crisis` ;
- ne pas dupliquer un `id` de choix.

`validateGameData()` vérifie automatiquement ces règles au démarrage (erreurs dans la console) et dans les tests.

### Modifier les conséquences et les indicateurs

- Les variations se modifient dans `deltas` de chaque choix. Elles sont **cumulatives** et bornées à `[0, 100]` par `applyDeltas`.
- Les textes de conséquence sont `decision`, `consequence` et `impact`.
- La transition vient du champ `arrival` de la variante suivante. Pour l'étape 9, la transition est définie dans `GameEngine.validate()`.
- Pour équilibrer les choix : une décision autoritaire peut faire monter l'Avancement et la Clarté mais baisser la Confiance et la Cohésion ; une écoute active fait monter la Confiance et la Cohésion mais coûte de l'Avancement ; l'évitement dégrade généralement la Clarté. Évitez de rendre systématiquement le choix B supérieur.

### Ajouter une variante ou un embranchement

1. Dupliquez un bloc de variante existant et donnez-lui un `id` unique et un `stage` correct.
2. Faites pointer un ou plusieurs choix de l'étape précédente vers ce nouvel `id` via `next`.
3. Vérifiez que la nouvelle variante possède 3 choix pointant vers l'étape suivante (ou `null` à l'étape 9).
4. Lancez `node tests/run-tests.js` : la validation statique, l'atteignabilité et les 19 683 parcours seront vérifiés.

### Modifier les fins

- Les textes (badge, titre, accroche, narration, 3 enseignements) sont dans `ENDINGS`.
- Les seuils sont dans `CONFIG.endings.thresholds`.
- La logique d'ordre d'évaluation est dans `computeEndingId()` (section 5 de `script.js`). Si vous ajoutez une fin, ajoutez son texte dans `ENDINGS` et son identifiant dans `CONFIG.endings.order`.

### Modifier le design

Tout est dans `style.css`. Les variables principales sont en haut dans `:root` (`--bg`, `--primary`, `--violet`, `--green`, etc.). Les styles sont regroupés par écran : accueil, tableau de bord, jeu, conséquence, fin, modales, responsive, mouvements réduits.

---

## 5. Tests et vérifications

### Tests du moteur (Node.js)

```bash
node tests/run-tests.js
```

Ce script :

- valide toutes les données (structure, 3 choix par variante, `next`, atteignabilité, IDs uniques) ;
- explore **exhaustivement les 19 683 parcours possibles** (3⁹) ;
- vérifie pour chaque parcours : 9 décisions, bornes 0–100, cumul des deltas, variante suivante à la bonne étape, absence de blocage, fin connue ;
- vérifie que les 4 fins et les 75 choix sont atteignables ;
- teste des parcours de référence (tous B, tous A, tous C, mixte) et les seuils.

Résultat attendu : `4704287 vérifications effectuées, 0 échec(s).`

Répartition observée des fins sur les 19 683 parcours :

| Fin | Parcours |
|---|---:|
| Équipe collaborative | 2 558 |
| Équipe sous tension | 4 105 |
| Équipe préservée, projet inachevé | 6 781 |
| Projet en difficulté | 6 239 |

### Test de fumée navigateur (optionnel)

Nécessite Chromium et Node.js 22+ (pour `WebSocket` natif), ainsi qu'un serveur local :

```bash
# Terminal 1
python3 -m http.server 4173 --bind 127.0.0.1

# Terminal 2
chromium --headless=new --no-sandbox --remote-debugging-port=9222 about:blank

# Terminal 3
node tests/browser-smoke.js
```

Il vérifie l'accueil, une partie complète en 9 × B (fin collaborative), Rejouer, une partie 9 × A (fin en difficulté), les confirmations Accueil/Recommencer, l'affichage mobile 390 px et l'absence d'erreurs JavaScript. Les captures sont écrites dans `/tmp/opencode/shots` par défaut (variable `SHOTS_DIR` pour changer).

### Parcours manuels conseillés pour la présentation

| Objectif | Choix à faire | Fin attendue |
|---|---|---|
| Collaboration | B à chaque étape | Équipe collaborative (Confiance 100, Cohésion 100, Clarté 100, Avancement 65) |
| Autoritaire | A à chaque étape | Projet en difficulté (Confiance 12, Cohésion 28, Clarté 86, Avancement 87) |
| Évitement | C à chaque étape | Projet en difficulté (Confiance 5, Cohésion 16, Clarté 16, Avancement 34) |
| Mixte | A, B, C, A, B, C, A, B, C | Équipe sous tension (Confiance 52, Cohésion 59, Clarté 69, Avancement 69) |
| Projet inachevé | B partout sauf C à l'étape 8 | Équipe préservée, projet inachevé (Confiance 100, Cohésion 100, Clarté 100, Avancement 50) |

> Les parcours A/B/C déclenchent aussi des variantes différentes : par exemple A à l'étape 1 mène à `s2_impose`, B à `s2_ecoute`, C à `s2_blame`.

---

## 6. Accessibilité, projection et compatibilité

- Contraste élevé sur fond bleu nuit, textes clairs, accents lumineux modérés.
- Cibles de clic généreuses pour les cartes de choix ; boutons de validation et de continuation larges.
- Tableau de bord persistant : 4 colonnes sur ordinateur / vidéoprojecteur, 2 colonnes sur écran réduit.
- Animations désactivées automatiquement si `prefers-reduced-motion` est activé.
- Navigation clavier, attributs ARIA sur les choix et les modales, focus visible.
- Aucune ressource distante, aucune police externe, aucune requête réseau.
- `color-mix()` est utilisé pour quelques teintes : utiliser un navigateur récent (Chrome/Chromium/Edge/Firefox récents). En cas de doute pour la salle de présentation, tester sur le poste avant la séance.

---

## 7. Avertissement pédagogique

Les cinq personnages sont des **profils pédagogiques fictifs**. Ils ne constituent pas des catégories scientifiques officielles et ne résument pas une personne à un seul trait. Les valeurs des indicateurs et les variations sont des **chiffres pédagogiques fictifs**, destinés à rendre visibles des compromis de communication ; ce ne sont pas des mesures psychologiques ou scientifiques.

---

## 8. Passation

Le fichier **`prompt.txt`** contient une consigne prête à l'emploi pour un autre développeur ou une autre IA qui reprendrait le projet : état d'avancement, architecture, commandes de test et pistes d'amélioration restantes.
