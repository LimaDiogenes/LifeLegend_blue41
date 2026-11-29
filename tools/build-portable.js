'use strict';
// Dossier portable de LifeLegend pour Windows : Electron (déjà installé dans node_modules) + l'app dans resources\app,
// sans installation ni téléchargement. LifeLegend.exe se lance depuis n'importe quel dossier.
//   npm run dist             -> dist\LifeLegend-<version>-win-x64\
//   npm run dist -- --zip    -> et dist\LifeLegend-<version>-win-x64.zip (Compress-Archive de Windows)

const fs = require('fs');
const path = require('path');
const { execFileSync, execSync } = require('child_process');
const { setExeIcon } = require('./exe-icon');
const { readIco } = require('./make-icons');

const ROOT = path.join(__dirname, '..');
// LL_DIST_FROM : prendre l'app (code, notices, version) dans un autre dossier, l'export public par exemple ; Electron
// et les dépendances viennent toujours d'ici.
const SRC = process.env.LL_DIST_FROM ? path.resolve(process.env.LL_DIST_FROM) : ROOT;
const pkg = require(path.join(SRC, 'package.json'));
// LL_DIST_NAME : un autre nom de dossier (essai dans le Bac à sable…), pour ne pas écraser la version des testeurs.
const NAME = process.env.LL_DIST_NAME || `LifeLegend-${pkg.version}-win-x64`;
if (!/^[A-Za-z0-9._-]+$/.test(NAME)) throw new Error(`nom de dossier inattendu : ${NAME}`);
const DIST = path.join(ROOT, 'dist');
const OUT = path.join(DIST, NAME);
const APP = path.join(OUT, 'resources', 'app');
const ELECTRON = path.join(ROOT, 'node_modules', 'electron', 'dist');

if (!fs.existsSync(path.join(ELECTRON, 'electron.exe'))) throw new Error('Electron absent de node_modules : lance d’abord « npm install ».');

// Repart d'un dossier vide (le dossier de sortie est toujours sous dist\, jamais ailleurs).
if (!OUT.startsWith(DIST + path.sep)) throw new Error(`dossier de sortie inattendu : ${OUT}`);
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

// 1. Electron, renommé : LifeLegend.exe ; sa licence et celles de Chromium restent à côté.
fs.cpSync(ELECTRON, OUT, { recursive: true });
fs.renameSync(path.join(OUT, 'electron.exe'), path.join(OUT, 'LifeLegend.exe'));
fs.renameSync(path.join(OUT, 'LICENSE'), path.join(OUT, 'LICENSE.electron.txt'));
fs.rmSync(path.join(OUT, 'resources', 'default_app.asar'), { force: true });
// Icône de LifeLegend dans le .exe (assets/icon.ico, voir tools/make-icons.js) : images remplacées sur place.
const exeIcons = readIco(path.join(ROOT, 'assets', 'icon.ico')).filter((i) => [16, 32, 48, 256].includes(i.size));
setExeIcon(path.join(OUT, 'LifeLegend.exe'), exeIcons);

// 2. L'app : seulement ce qui sert à l'exécution (pas les tests ni les outils).
// Les logos des sponsors n'y sont pas : ils forment un pack à part, téléchargé depuis les Réglages (2.0, voir l'étape 6).
const SPONSORS = path.join(SRC, 'lifelegend', 'media', 'sponsors');
for (const item of ['main.js', 'preload.js', 'lifelegend', 'src', 'assets', 'LICENSE', 'THIRD-PARTY-NOTICES.txt']) {
  fs.cpSync(path.join(SRC, item), path.join(APP, item), { recursive: true, filter: (from) => from !== SPONSORS && !from.startsWith(SPONSORS + path.sep) });
}
const runtimePkg = { name: pkg.name, productName: pkg.productName, version: pkg.version, description: pkg.description, main: pkg.main, license: pkg.license, dependencies: pkg.dependencies };
fs.writeFileSync(path.join(APP, 'package.json'), `${JSON.stringify(runtimePkg, null, 2)}\n`);

// 3. Dépendances de production (sans Electron), avec leurs fichiers de licence : la liste vient de npm, hors ligne.
const listing = execSync('npm ls --omit=dev --all --parseable', { cwd: ROOT, encoding: 'utf8' });
const modules = listing.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && path.resolve(l) !== path.resolve(ROOT));
for (const dir of modules) {
  const rel = path.relative(ROOT, dir);
  if (!rel.startsWith('node_modules')) continue;
  fs.cpSync(dir, path.join(APP, rel), { recursive: true });
}

// 4. Notices à la racine du dossier portable.
for (const [from, to] of [['docs/LISEZMOI.txt', 'LISEZMOI.txt'], ['docs/README.txt', 'README.txt'], ...(pkg.version.includes('-') ? [['docs/BETA.txt', 'BETA.txt']] : []), ['LICENSE', 'LICENSE.txt'], ['THIRD-PARTY-NOTICES.txt', 'THIRD-PARTY-NOTICES.txt'], ['CHANGELOG.md', 'CHANGELOG.md']]) {
  fs.copyFileSync(path.join(SRC, from), path.join(OUT, to));
}

// 4b. Vie privée (propriétaire 2026-11-29 : « at all costs ») : rien de personnel dans le dossier publié. Le build
// s'arrête sur un nom de fichier de sauvegarde, un .env / .key, le nom d'utilisateur Windows ou le chemin du profil dans
// un fichier texte, ou un mot de la liste privée (un par ligne, mot entier ; hors dépôt) : BLUE41_PRIVATE_WORDS (donné
// par le build du studio), sinon %LOCALAPPDATA%\blue41\private-words.txt.
privacyCheck(OUT);
function privacyCheck(root) {
  const os = require('os');
  const words = [];
  const user = os.userInfo().username;
  if (user && user.length >= 3) words.push(user);
  const listFile = [process.env.BLUE41_PRIVATE_WORDS, process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'blue41', 'private-words.txt')].find((f) => f && fs.existsSync(f));
  if (listFile) {
    for (const line of fs.readFileSync(listFile, 'utf8').split(/\r?\n/)) if (line.trim().length >= 3 && !line.trim().startsWith('#')) words.push(line.trim());
  }
  // a word counts unless a lowercase letter touches it: « NameFC », « #NameCity », « name_10 » are found; the public
  // GitHub handle « LimaDiogenes » (lowercase « a » before) and longer words (« schrauberlandeplatz ») are not
  const lowerAt = (t, i) => i >= 0 && i < t.length && /\p{Ll}/u.test(t[i]);
  const findWord = (text) => {
    const low = text.toLowerCase();
    for (const w of words) {
      const lw = w.toLowerCase();
      for (let at = low.indexOf(lw); at >= 0; at = low.indexOf(lw, at + 1))
        if (!lowerAt(text, at - 1) && !lowerAt(text, at + lw.length)) return w === user ? 'nom d’utilisateur Windows' : `mot n° ${words.indexOf(w) + (words[0] === user ? 0 : 1)} de la liste`;   // jamais le mot lui-même
    }
    return null;
  };
  const home = os.homedir().toLowerCase();
  const binary = /\.(exe|dll|pak|bin|dat|node|png|jpe?g|gif|webp|ico|mp4|webm|mp3|ogg|wav|ttf|otf|woff2?|zip|gz|asar)$/i;
  const saveName = /^(BL|ML|EDIT|SYSTEM|GRAPHICS)\d{6,}$|\.(env|key|pem)$|^\.env/i;
  const problems = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, e.name);
      if (e.isDirectory()) { walk(full); continue; }
      const rel = path.relative(root, full);
      if (saveName.test(e.name)) { problems.push(`${rel}: save / secret file name`); continue; }
      if (binary.test(e.name) || fs.statSync(full).size > 20 * 1048576) continue;
      const text = fs.readFileSync(full, 'utf8');
      const lower = text.toLowerCase();
      if (lower.includes(home) || lower.includes(home.replace(/\\/g, '/')) || lower.includes(home.replace(/\\/g, '\\\\'))) problems.push(`${rel}: user profile path`);
      const found = findWord(text);
      if (found) problems.push(`${rel}: ${found}`);
    }
  };
  walk(root);
  if (problems.length) {
    fs.rmSync(root, { recursive: true, force: true });
    throw new Error(`Données personnelles dans le build (dossier supprimé) :\n  ${problems.slice(0, 40).join('\n  ')}`);
  }
  console.log(`vie privée : ${words.length} mot(s) cherchés, rien trouvé`);
}

const size = (d) => fs.readdirSync(d, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? size(path.join(d, e.name)) : fs.statSync(path.join(d, e.name)).size), 0);
console.log(`${OUT}\n${modules.length} modules de production, ${(size(OUT) / 1048576).toFixed(0)} Mo`);

// 5. Archive .zip, si demandée.
if (process.argv.includes('--zip')) {
  const zip = path.join(DIST, `${NAME}.zip`);
  fs.rmSync(zip, { force: true });
  execFileSync('powershell.exe', ['-NoProfile', '-Command', `Compress-Archive -Path '${OUT}' -DestinationPath '${zip}' -CompressionLevel Optimal`], { stdio: 'inherit' });
  console.log(`${zip} (${(fs.statSync(zip).size / 1048576).toFixed(0)} Mo)`);
}

// Le pack des logos des sponsors se fait à part : npm run logos (tools/build-logos.js).
