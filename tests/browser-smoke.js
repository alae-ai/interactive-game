'use strict';

/*
 * Test de fumée navigateur (Chromium headless via CDP).
 * Prérequis :
 *   1. python3 -m http.server 4173 --bind 127.0.0.1
 *   2. chromium --headless=new --no-sandbox --remote-debugging-port=9222 about:blank
 *   3. node tests/browser-smoke.js
 */

const fs = require('fs');
const path = require('path');

const APP_URL = process.env.APP_URL || 'http://127.0.0.1:4173/index.html';
const CDP_URL = process.env.CDP_URL || 'http://127.0.0.1:9222';
const SHOTS_DIR = process.env.SHOTS_DIR || '/tmp/opencode/shots';

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  fs.mkdirSync(SHOTS_DIR, { recursive: true });
  const targetResponse = await fetch(`${CDP_URL}/json/new?${encodeURIComponent(APP_URL)}`, { method: 'PUT' });
  const target = await targetResponse.json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });

  let nextId = 0;
  const pending = new Map();
  const pageErrors = [];
  const consoleErrors = [];

  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(message.error.message));
      else resolve(message.result);
      return;
    }
    if (message.method === 'Runtime.exceptionThrown') {
      pageErrors.push(message.params.exceptionDetails.text + ' ' + (message.params.exceptionDetails.exception?.description || ''));
    }
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      consoleErrors.push(message.params.args.map((arg) => arg.value ?? arg.description).join(' '));
    }
  });

  function send(method, params = {}) {
    const id = ++nextId;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async function evaluate(expression) {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) {
      throw new Error('Erreur JS : ' + (result.exceptionDetails.exception?.description || result.exceptionDetails.text));
    }
    return result.result.value;
  }

  async function waitFor(expression, label, timeout = 8000) {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      try {
        if (await evaluate(expression)) return;
      } catch (error) {
        // La navigation peut momentanément invalider le contexte.
      }
      await delay(60);
    }
    throw new Error(`Timeout en attendant : ${label} (${expression})`);
  }

  let checks = 0;
  function check(condition, label) {
    checks += 1;
    if (!condition) throw new Error('ECHEC : ' + label);
    console.log('  ok —', label);
  }

  async function screenshot(name, fullPage = false) {
    const params = { format: 'png' };
    if (fullPage) {
      const metrics = await send('Page.getLayoutMetrics');
      const size = metrics.cssContentSize;
      params.clip = { x: 0, y: 0, width: size.width, height: size.height, scale: 1 };
      params.captureBeyondViewport = true;
    }
    const result = await send('Page.captureScreenshot', params);
    fs.writeFileSync(path.join(SHOTS_DIR, name), Buffer.from(result.data, 'base64'));
  }

  async function click(selector) {
    const ok = await evaluate(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return false; el.click(); return true; })()`);
    if (!ok) throw new Error(`Élément introuvable pour le clic : ${selector}`);
  }

  async function playChoice(index) {
    await waitFor(`!document.getElementById('screen-game').hidden && document.querySelectorAll('#choices .choice').length === 3`, 'écran de jeu');
    const letter = await evaluate(`(() => { const buttons = document.querySelectorAll('#choices .choice'); buttons[${index}].click(); return buttons[${index}].querySelector('.choice-letter').textContent; })()`);
    await waitFor(`document.getElementById('validate-btn').disabled === false`, 'bouton de validation actif');
    await click('#validate-btn');
    await waitFor(`!document.getElementById('screen-consequence').hidden`, 'écran de conséquence');
    await waitFor(`document.getElementById('continue-btn').disabled === false`, 'bouton continuer actif');
    return letter;
  }

  async function continueAfterConsequence() {
    await click('#continue-btn');
    await waitFor(`!document.getElementById('screen-game').hidden || !document.getElementById('screen-final').hidden`, 'étape suivante ou écran final');
  }

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: APP_URL });
  await waitFor(`document.readyState === 'complete' && !document.getElementById('screen-home').hidden`, 'accueil chargé');
  await delay(500);

  console.log('\n[1] Accueil');
  check(await evaluate(`document.querySelectorAll('#team-grid .team-card').length === 5`), '5 personnages affichés');
  check(await evaluate(`document.querySelectorAll('#home-indicators .home-indicator').length === 4`), '4 indicateurs présentés');
  check(await evaluate(`document.querySelectorAll('#step-track .step-seg').length === 9`), '9 segments de progression');
  check(await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1`), 'aucun débordement horizontal (1440 px)');
  check(await evaluate(`document.getElementById('home-btn').hidden && document.getElementById('reset-btn').hidden`), 'actions de partie masquées sur l’accueil');
  await screenshot('01-home.png');
  console.log('  captures : 01-home.png');

  console.log('\n[2] Partie complète « collaboration » (9 × B)');
  await click('#start-btn');
  await waitFor(`!document.getElementById('screen-game').hidden`, 'écran de jeu');
  check(await evaluate(`document.querySelectorAll('#dashboard .indicator').length === 4`), '4 indicateurs dans le tableau de bord');
  check(await evaluate(`document.querySelectorAll('#choices .choice').length === 3`), '3 choix affichés');
  check(await evaluate(`document.getElementById('validate-btn').disabled === true`), 'validation désactivée avant sélection');
  check(await evaluate(`getComputedStyle(document.querySelector('.dashboard-shell')).position === 'sticky'`), 'tableau de bord collant');
  check(await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1`), 'aucun débordement horizontal en jeu');
  await delay(850);
  await screenshot('02-game-step1.png');
  console.log('  captures : 02-game-step1.png');

  const letters = [];
  for (let step = 1; step <= 9; step += 1) {
    if (step === 1) {
      const ok = await evaluate(`(() => { const b = document.querySelectorAll('#choices .choice')[1]; b.click(); return b.classList.contains('selected') && b.getAttribute('aria-checked') === 'true'; })()`);
      check(ok, 'sélection visuelle et ARIA du choix');
      await screenshot('03-game-selected.png');
    } else {
      await waitFor(`!document.getElementById('screen-game').hidden && document.querySelectorAll('#choices .choice').length === 3`, `étape ${step}`);
    }
    const letter = await playChoice(1);
    letters.push(letter);
    if (step === 1) {
      check(await evaluate(`document.querySelectorAll('#consequence-deltas .delta-row').length === 4`), '4 variations affichées dans la conséquence');
      check(await evaluate(`document.getElementById('consequence-decision').textContent.length > 10`), 'décision affichée dans la conséquence');
      check(await evaluate(`document.getElementById('consequence-transition').textContent.length > 10`), 'transition narrative affichée');
      const values = await evaluate(`Array.from(document.querySelectorAll('#dashboard-consequence .indicator')).map(card => ({ key: card.dataset.key, value: card.querySelector('[data-value]').dataset.valueRaw, delta: card.querySelector('[data-delta]').textContent }))`);
      check(values.find((v) => v.key === 'trust').value === '70' && values.find((v) => v.key === 'trust').delta === '+10', 'Confiance 60 → 70 (+10) après le choix B');
      check(values.find((v) => v.key === 'progress').value === '25' && values.find((v) => v.key === 'progress').delta === '−5', 'Avancement 30 → 25 (−5) après le choix B');
      await delay(950);
      await screenshot('04-consequence.png');
      console.log('  captures : 03-game-selected.png, 04-consequence.png');
    }
    await continueAfterConsequence();
  }
  check(letters.join('') === 'BBBBBBBBB', '9 décisions de type B enregistrées');
  await waitFor(`!document.getElementById('screen-final').hidden`, 'écran final');
  await delay(1100);
  check(await evaluate(`document.getElementById('final-title').textContent.includes('collaborative')`), 'fin collaborative obtenue avec 9 × B');
  check(await evaluate(`document.querySelectorAll('#final-wrap .recap-item').length === 9`), 'récapitulatif de 9 décisions');
  check(await evaluate(`document.querySelectorAll('#final-wrap .lesson-card').length === 3`), '3 enseignements affichés');
  check(await evaluate(`document.querySelectorAll('#final-wrap .final-indicator').length === 4`), '4 indicateurs finaux');
  check(await evaluate(`document.getElementById('step-count').textContent === 'Terminé'`), 'progression marquée terminée');
  check(await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1`), 'aucun débordement horizontal sur le bilan');
  const finalValues = await evaluate(`Array.from(document.querySelectorAll('#final-wrap .final-indicator')).map(card => ({ key: card.dataset.key, text: card.querySelector('[data-final-value]').textContent }))`);
  check(finalValues.find((v) => v.key === 'progress').text === '65', 'avancement final 65 % pour le parcours 9 × B');
  await screenshot('05-final-collaborative.png');
  await screenshot('06-final-collaborative-full.png', true);
  console.log('  captures : 05-final-collaborative.png, 06-final-collaborative-full.png');

  console.log('\n[3] Rejouer + partie « autoritaire » (9 × A)');
  await click('#replay-btn-bottom');
  await waitFor(`!document.getElementById('screen-game').hidden`, 'nouvelle partie');
  const resetValues = await evaluate(`Array.from(document.querySelectorAll('#dashboard .indicator')).map(card => card.querySelector('[data-value]').textContent).join(',')`);
  check(resetValues === '60,60,60,30', 'indicateurs réinitialisés après Rejouer');
  for (let step = 1; step <= 9; step += 1) {
    await playChoice(0);
    if (step === 9) {
      check(await evaluate(`document.querySelectorAll('#consequence-deltas .delta-row').length === 4`), 'conséquence finale affichée avant le bilan');
    }
    await continueAfterConsequence();
  }
  await waitFor(`!document.getElementById('screen-final').hidden`, 'écran final autoritaire');
  await delay(900);
  check(await evaluate(`document.getElementById('final-title').textContent.includes('difficulté')`), 'fin en difficulté obtenue avec 9 × A');
  await screenshot('07-final-difficulty.png');
  console.log('  captures : 07-final-difficulty.png');

  console.log('\n[4] Confirmations Accueil et Recommencer');
  await click('#replay-btn');
  await waitFor(`!document.getElementById('screen-game').hidden`, 'nouvelle partie après Rejouer');
  await playChoice(0);
  await click('#reset-btn');
  await waitFor(`!document.getElementById('modal-root').hidden`, 'modale de confirmation');
  check(await evaluate(`document.getElementById('modal-title').textContent.includes('Recommencer')`), 'confirmation de réinitialisation affichée');
  await screenshot('08-modal-reset.png');
  console.log('  captures : 08-modal-reset.png');
  await click('.modal-actions .btn-ghost');
  await waitFor(`document.getElementById('modal-root').hidden`, 'fermeture de la modale');
  check(await evaluate(`!document.getElementById('screen-consequence').hidden`), 'annuler conserve la partie en cours');
  await click('#home-btn');
  await waitFor(`!document.getElementById('modal-root').hidden`, 'confirmation de retour accueil');
  check(await evaluate(`document.getElementById('modal-title').textContent.includes('Quitter')`), 'confirmation avant de quitter la partie');
  await click('.modal-actions .btn-ghost');
  await waitFor(`document.getElementById('modal-root').hidden`, 'fermeture de la modale accueil');
  check(await evaluate(`!document.getElementById('screen-consequence').hidden`), 'continuer la partie reste sur la conséquence');
  await click('#reset-btn');
  await waitFor(`!document.getElementById('modal-root').hidden`, 'modale recommencer');
  await click('.modal-actions .btn-danger');
  await waitFor(`!document.getElementById('screen-game').hidden`, 'jeu réinitialisé');
  check(await evaluate(`document.querySelectorAll('#dashboard .indicator')[0].querySelector('[data-value]').textContent === '60'`), 'Confiance revenue à 60 après recommencer');
  check(await evaluate(`document.getElementById('step-count').textContent.trim() === '1 / 9'`), 'étape revenue à 1 / 9');

  console.log('\n[5] Affichage mobile (390 × 844)');
  await send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true });
  await click('#home-btn');
  await waitFor(`!document.getElementById('modal-root').hidden`, 'modale');
  await click('.modal-actions .btn-danger');
  await waitFor(`!document.getElementById('screen-home').hidden`, 'accueil mobile');
  await delay(300);
  check(await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1`), 'accueil sans débordement horizontal en 390 px');
  await screenshot('09-mobile-home.png');
  await click('#start-btn');
  await waitFor(`!document.getElementById('screen-game').hidden`, 'jeu mobile');
  await delay(300);
  check(await evaluate(`document.documentElement.scrollWidth <= window.innerWidth + 1`), 'jeu sans débordement horizontal en 390 px');
  check(await evaluate(`getComputedStyle(document.getElementById('dashboard')).gridTemplateColumns.split(' ').length === 2`), 'tableau de bord en 2 colonnes sur mobile');
  await delay(850);
  await screenshot('10-mobile-game.png');
  console.log('  captures : 09-mobile-home.png, 10-mobile-game.png');

  console.log('\n[6] Erreurs JavaScript');
  check(pageErrors.length === 0, `aucune exception JavaScript (${pageErrors.join(' | ')})`);
  check(consoleErrors.length === 0, `aucune erreur console (${consoleErrors.join(' | ')})`);

  console.log(`\n${checks} vérifications navigateur réussies.`);
  ws.close();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
