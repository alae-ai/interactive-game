'use strict';

/* Tests automatisés du moteur — exécuter avec : node tests/run-tests.js */

const path = require('path');
const game = require(path.join(__dirname, '..', 'script.js'));

const {
  CONFIG, VARIANTS, ENDINGS, INDICATOR_KEYS,
  createInitialIndicators, applyDeltas, computeEndingId, validateGameData, GameEngine
} = game;

let assertions = 0;
let failures = 0;

function check(condition, message) {
  assertions += 1;
  if (!condition) {
    failures += 1;
    console.error('ECHEC :', message);
  }
}

function clamp(value) {
  return Math.min(100, Math.max(0, value));
}

/* 1. Validation statique des données */
const dataErrors = validateGameData();
check(dataErrors.length === 0, `Données invalides : ${dataErrors.join(' | ')}`);
check(Object.keys(VARIANTS).length === 25, '25 variantes attendues (1 + 8 × 3)');
check(CONFIG.totalSteps === 9, '9 étapes attendues');

const stages = {};
Object.values(VARIANTS).forEach((variant) => {
  stages[variant.stage] = (stages[variant.stage] || 0) + 1;
  check(variant.choices.length === 3, `${variant.id} doit avoir 3 choix`);
});
check(stages[1] === 1, "L'étape 1 doit avoir 1 variante");
for (let stage = 2; stage <= 9; stage += 1) {
  check(stages[stage] === 3, `L'étape ${stage} doit avoir 3 variantes`);
}

/* 2. Exploration exhaustive des 3^9 parcours */
const endingCounts = { collaborative: 0, tension: 0, fragile: 0, difficulty: 0 };
const endingExamples = {};
const choiceCount = {};

function simulate(path) {
  const engine = new GameEngine();
  engine.start();
  check(engine.currentVariant.stage === 1, 'La partie doit commencer à l’étape 1');

  let previousIndicators = { ...engine.indicators };
  check(JSON.stringify(previousIndicators) === JSON.stringify(CONFIG.initialState), 'Indicateurs initiaux incorrects');

  for (let step = 0; step < 9; step += 1) {
    const variant = engine.currentVariant;
    check(variant.stage === step + 1, `Étape attendue ${step + 1}, obtenue ${variant.stage}`);
    check(variant.choices.length === 3, 'Chaque étape doit proposer 3 choix');
    const chosenIndex = path[step];
    const choice = variant.choices[chosenIndex];
    check(Boolean(choice), 'Choix introuvable');
    check(engine.selectChoice(choice.id) === true, `Sélection refusée : ${choice.id}`);

    const result = engine.validate();
    check(Boolean(result), `Validation impossible : ${choice.id}`);
    check(engine.history.length === step + 1, 'Historique non cumulatif');
    choiceCount[choice.id] = (choiceCount[choice.id] || 0) + 1;

    INDICATOR_KEYS.forEach((key) => {
      const before = previousIndicators[key];
      const after = engine.indicators[key];
      const expected = clamp(before + choice.deltas[key]);
      check(after === expected, `Delta ${key} incorrect pour ${choice.id}`);
      check(after >= 0 && after <= 100, `Indicateur ${key} hors bornes pour ${choice.id}`);
      check(result.entry.deltas[key] === after - before, `Variation appliquée incohérente (${key}, ${choice.id})`);
      check(result.entry.before[key] === before, `Valeur avant incohérente (${key}, ${choice.id})`);
    });

    const outcome = engine.continue();
    check(Boolean(outcome), 'Continuation impossible');
    if (step < 8) {
      check(outcome.final === false, 'La partie ne doit pas finir avant l’étape 9');
      check(engine.currentVariant.stage === step + 2, 'La variante suivante doit être à l’étape suivante');
      check(engine.selectedChoiceId === null, 'La sélection doit être réinitialisée');
    } else {
      check(outcome.final === true, 'La partie doit se terminer après l’étape 9');
    }
    previousIndicators = { ...engine.indicators };
  }

  check(engine.history.length === 9, 'Exactement 9 décisions par partie');
  check(engine.finished === true, 'La partie doit être marquée terminée');
  const ending = computeEndingId(engine.indicators);
  check(Boolean(ENDINGS[ending]), `Fin inconnue : ${ending}`);
  endingCounts[ending] += 1;
  if (!endingExamples[ending]) {
    endingExamples[ending] = {
      path: path.join(''),
      indicators: { ...engine.indicators },
      dominant: engine.getEndingResult().dominantKey,
      firstChoice: engine.history[0].choiceId,
      lastChoice: engine.history[8].choiceId
    };
  }
  check(engine.history.every((entry, i) => entry.step === i + 1), 'Étapes de l’historique incohérentes');
  check(engine.getEffects() !== null, 'Effets du parcours manquants');
  return ending;
}

for (let code = 0; code < 3 ** 9; code += 1) {
  const path = [];
  let value = code;
  for (let i = 0; i < 9; i += 1) {
    path.push(value % 3);
    value = Math.floor(value / 3);
  }
  simulate(path);
}

console.log('\n--- Résultats des 19 683 parcours ---');
console.log('Fins atteintes :', endingCounts);
console.log('Exemples :', JSON.stringify(endingExamples, null, 2));

Object.keys(endingCounts).forEach((ending) => {
  check(endingCounts[ending] > 0, `La fin ${ending} doit être atteignable`);
});
check(Object.keys(choiceCount).length === 75, 'Les 75 choix doivent être atteignables');

/* 3. Parcours de référence */
const profiles = {
  'Collaboration (tous les B)': '111111111',
  'Autoritaire (tous les A)': '000000000',
  'Évitement (tous les C)': '222222222',
  'Mixte équilibré': '012012012'
};

Object.entries(profiles).forEach(([label, pathString]) => {
  const path = pathString.split('').map(Number);
  const engine = new GameEngine();
  engine.start();
  path.forEach((index) => {
    engine.selectChoice(engine.currentVariant.choices[index].id);
    engine.validate();
    engine.continue();
  });
  const ending = engine.getEndingResult();
  console.log(`\n${label} : ${ending.badge}`);
  console.log('  Indicateurs :', engine.indicators);
  console.log('  Style :', ending.dominantKey, '| Décisions :', engine.history.map((entry) => entry.letter).join(' '));
  console.log('  Meilleure :', engine.getEffects().best.short, '| Plus coûteuse :', engine.getEffects().worst.short);
});

/* Vérifications ciblées des seuils */
const endingTests = [
  [{ trust: 68, cohesion: 68, clarity: 62, progress: 62 }, 'collaborative'],
  [{ trust: 67, cohesion: 80, clarity: 80, progress: 80 }, 'tension'],
  [{ trust: 90, cohesion: 90, clarity: 90, progress: 50 }, 'fragile'],
  [{ trust: 30, cohesion: 50, clarity: 50, progress: 70 }, 'difficulty'],
  [{ trust: 60, cohesion: 60, clarity: 60, progress: 30 }, 'fragile'],
  [{ trust: 100, cohesion: 100, clarity: 100, progress: 61 }, 'fragile']
];
endingTests.forEach(([indicators, expected]) => {
  check(computeEndingId(indicators) === expected, `Seuil de fin incorrect pour ${JSON.stringify(indicators)}`);
});

/* Vérification des bornes basses */
check(applyDeltas({ trust: 5, cohesion: 5, clarity: 5, progress: 5 }, { trust: -20, cohesion: 20, clarity: 0, progress: -30 }).trust === 0, 'Borne basse 0 attendue');
check(applyDeltas({ trust: 95, cohesion: 95, clarity: 95, progress: 95 }, { trust: 20, cohesion: 20, clarity: 20, progress: 20 }).progress === 100, 'Borne haute 100 attendue');

console.log(`\n${assertions} vérifications effectuées, ${failures} échec(s).`);
if (failures > 0) process.exit(1);
console.log('Tous les tests sont passés.');
