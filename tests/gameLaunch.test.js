'use strict';
// Bouton « Lancer le jeu » (src/gameLaunch.js) : choix du dossier et du programme. Noms de fichiers inventés, rien n'est lancé.

const test = require('node:test');
const assert = require('node:assert');
const path = require('path');
const { findLauncher, pickGameDir } = require(path.join(__dirname, '..', 'src', 'gameLaunch.js'));

test('le lanceur du patch passe avant le jeu, jamais la désinstallation ni les réglages', () => {
  const dir = path.join('X:', 'Games', 'Patch 2031');
  assert.strictEqual(findLauncher(dir, ['unins000.exe', 'Settings.exe', 'FL_2031.exe', 'FL 2031 start.exe', 'FL31 Switcher.exe']), path.join(dir, 'FL 2031 start.exe'));
  assert.strictEqual(findLauncher(dir, ['Uninstall FL31.exe', 'FL_2031.exe', 'Settings.exe']), path.join(dir, 'FL_2031.exe'));
  assert.strictEqual(findLauncher(dir, ['PES2021.exe']), path.join(dir, 'PES2021.exe'));
  assert.strictEqual(findLauncher(dir, ['readme.txt']), null);
});

test('le dossier : celui des Réglages, sinon le seul trouvé, sinon l’année de la sauvegarde, sinon on demande', () => {
  const a = path.join('X:', 'Games', 'Patch 2030'), b = path.join('X:', 'Games', 'Patch 2031');
  assert.strictEqual(pickGameDir({ gameDir: 'Y:\\Mine' }, [a, b]), 'Y:\\Mine');
  assert.strictEqual(pickGameDir({}, [a]), a);
  assert.strictEqual(pickGameDir({ savePath: 'Z:\\Docs\\Game\\2031\\save\\BL00000001' }, [a, b]), b);
  assert.strictEqual(pickGameDir({ savePath: 'Z:\\Docs\\Game\\save\\BL00000001' }, [a, b]), null);
});

test('le nom du jeu sur le bouton vient de l’exe du dossier', () => {
  const { gameLabel } = require(path.join(__dirname, '..', 'src', 'gameLaunch.js'));
  assert.strictEqual(gameLabel('X:\G', ['FL 2031 start.exe', 'FL_2031.exe']), 'FL31');
  assert.strictEqual(gameLabel('X:\G', ['PES2021.exe', 'sider.exe']), 'PES 2021');
  assert.strictEqual(gameLabel('X:\G', ['other.exe']), null);
});
