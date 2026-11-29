# LifeLegend

**The internet of your Become a Legend career** — SP Football Life 2026 / 2027 and eFootball PES 2021.
*Português (BR) · Español · Français below.*

LifeLegend reads your Become a Legend save and builds a world that reacts to every match. Facts come from the save, the
writing comes from the AI, with your own key. In six languages: English, Português, Español, Français, Italiano,
Deutsch (Settings › Appearance).

| Site | What it is |
|---|---|
| **The football daily** | its name follows your language (The Touchline in English): your match and career, the big leagues and European cups, the player of the month and of the year, and in every edition an editorial on one league |
| **Fan blog** | your club's blog and its supporters' wall (its name changes with the club) |
| **Kop** | the social network: fans, rivals, journalists, official club and competition accounts, real players; post, reply and quote |
| **Mails** | your inbox (agent, coach, press, family, brands), your career file (contract, transfers, objectives, relationship with the club) and Influence (convince your coach or your club) |
| **Vestiaire** | your club's private group chat, and your national team's |
| **Scoreline** | scores, tables and stats for the whole game world; your page, your rival of the season and a comparison with any player |
| **Panthéon** | the encyclopedia page of your career, written chapter by chapter |

Light or dark theme on every site, your own colours. Crests, competition logos and player faces are read from your game
files at each sync: LifeLegend ships none of them. Something wrong? Settings › About › "Prepare the report" (a file to
read first, with no key or personal data; nothing is sent on its own).

> **Version 2.0.** LifeLegend is fiction: real players, coaches and clubs come from your game, but everything they say
> here is written by AI and is not their words; never attribute it to them outside LifeLegend. Unofficial fan mod, not
> affiliated with Konami, the makers of Football Life, any club or player.

## Install (players)

LifeLegend 2.0 comes with **blue41 PES2021 Mod Studio**: download the studio's zip
([website](https://limadiogenes.github.io/blue41_PES2021_MOD_STUDIO/)), unzip it and you get two folders side by side,
the studio and `LifeLegend`. Start `LifeLegend.exe`, the **LifeLegend** shortcut next to the studio's exe, or the studio's
Become a Legend › LifeLegend page. The **Launch FL27** button at the top starts your game. Full guide:
[docs/README.txt](docs/README.txt); what changed: [CHANGELOG.md](CHANGELOG.md).

You need: Windows 10 or 11 (64-bit), Football Life 2026 / 2027 or PES 2021 with a Become a Legend career, and an AI key
(free at Google AI Studio or Groq). No save key to download: the Football Life 2027 key is built in, published by
SmokePatch for editing tools ([PES Smoke Patch](https://www.pessmokepatch.com/p/customizations-and-mods.html)); thanks to them.

By default LifeLegend only **reads** your save. Two options (Settings › Save) let it write, with the game closed and a
backup each time: Influence effects (a formation agreed with your coach, verified in Football Life 2027; a transfer,
still experimental) and redirecting an offer to another club (experimental). Saves enlarged by game mods (GigaPack…)
are read normally, but LifeLegend never writes to them.

## Develop

You need [Node.js](https://nodejs.org) 22 or newer. In this folder:

```
npm install
npm start          # runs LifeLegend
npm test           # tests (see tests/README.md)
npm run dist       # portable folder in dist\ (add "-- --zip" for the archive)
```

| Folder | Contents |
|---|---|
| `main.js`, `preload.js` | Electron main process: window, settings, sync, file access |
| `lifelegend/` | the interface (HTML, CSS, plain JS), its fonts and its `i18n/` dictionaries |
| `src/save/` | reading the save and the game files (crests, logos, faces); experimental writes (offer redirects, Influence) |
| `src/world/` | the engine: snapshots, editions, world football, Kop, agent, Influence, promises, seasons, texts without AI |
| `src/ai/` | AI providers, prompts, fact checking |
| `src/data/` | fixed data: official club and competition accounts |
| `tests/` | tests (`node --test`) |
| `tools/` | save checker, portable build (it stops if it finds personal data) |
| `docs/` | user guides of the portable folder, design charter |

Player data (settings, careers) lives in `%APPDATA%\LiveTweet\data` (historic name, kept so existing careers aren't
lost) and is never part of this repo or of a build. Test saves stay in `tests/fixtures/`, which is never published.

Check a save without AI:

```
npm run check-save -- "C:\Users\<you>\Documents\SPGAME\Football Life\2027\save\BL00000000"
```

### Launching from blue41 PES2021 Mod Studio (arguments)

```
LifeLegend.exe --save="<BL0000000x file or save folder>" --game="<game folder>" --lang=<en|fr|pt|es|it|de> --theme=<dark|light>
```

- `--save`: a `BL0000000x` file, or a `save` folder (LifeLegend takes the most recent BL save); `--game`: the game's
  install folder. Both are checked like in Settings, then stored.
- `--lang` and `--theme`: this session only (saved Settings don't change).
- All optional; a refused value is ignored (and noted in `activity.log`).
- If LifeLegend is already open, a second launch passes its arguments to the open window and brings it to the front.
- While writing a save, both apps share a lock: [docs/save-lock.md](docs/save-lock.md).

## Licence and credits

MIT licence ([LICENSE](LICENSE)). Fonts, icons, reused layouts and dependencies have their own licences:
[THIRD-PARTY-NOTICES.txt](THIRD-PARTY-NOTICES.txt).

Originally created by **@Saamz09**; this edition by **blue41 studio**. Save decryption after
[pesXdecrypter](https://github.com/the4chancup/pesXdecrypter) (public domain). Player record places in the save found by
studying, without running it, AlexDelPiero23's "PES21 BAL Ultimate Editor". Original idea: TyNet (College Football 27),
rewritten from scratch for football.

---

## Português (BR)

O LifeLegend lê o save do seu Rumo ao Estrelato e cria um mundo que reage a cada partida: um jornal de futebol
(o nome muda com o idioma), o blog da torcida do seu clube, uma rede social (Kop), sua caixa de e-mails com agente, técnico e
imprensa, o grupo do vestiário, estatísticas de todo o jogo (Scoreline) e a enciclopédia da sua carreira (Panthéon). Os
fatos vêm do save; o texto vem da IA, com a sua própria chave.

**Instalar:** o LifeLegend 2.0 vem junto com o **blue41 PES2021 Mod Studio** (baixe o zip no
[site](https://limadiogenes.github.io/blue41_PES2021_MOD_STUDIO/pt/)). Descompacte e abra `LifeLegend.exe`, o atalho
**LifeLegend** ao lado do exe do estúdio, ou a página Rumo ao Estrelato › LifeLegend do estúdio. O botão **Iniciar FL27**
no topo abre o jogo. Precisa de Windows 10 ou 11 (64 bits), Football Life 2026 / 2027 ou PES 2021 com uma carreira no
Rumo ao Estrelato, e uma chave de IA (grátis no Google AI Studio ou no Groq); a chave de save do FL27 já vem embutida. Por padrão o
LifeLegend só **lê** o save.

> O LifeLegend é ficção: jogadores, técnicos e clubes reais vêm do seu jogo, mas tudo o que eles dizem aqui é escrito
> pela IA. Mod de fã não oficial, sem ligação com a Konami, os autores do Football Life, clubes ou jogadores.

## Español

LifeLegend lee la partida de tu Ser una Leyenda y crea un mundo que reacciona a cada partido: un diario de fútbol
(su nombre cambia con el idioma), el blog de la afición de tu club, una red social (Kop), tu correo con agente, entrenador y prensa, el
grupo del vestuario, estadísticas de todo el juego (Scoreline) y la enciclopedia de tu carrera (Panthéon). Los hechos
salen de la partida; el texto lo escribe la IA, con tu propia clave.

**Instalar:** LifeLegend 2.0 viene con **blue41 PES2021 Mod Studio** (descarga el zip en la
[web](https://limadiogenes.github.io/blue41_PES2021_MOD_STUDIO/es/)). Descomprime y abre `LifeLegend.exe`, el acceso
directo **LifeLegend** junto al exe del estudio, o la página Ser una Leyenda › LifeLegend del estudio. El botón
**Iniciar FL27** de arriba abre el juego. Necesitas Windows 10 u 11 (64 bits), Football Life 2026 / 2027 o PES 2021 con
una carrera en Ser una Leyenda, y una clave de IA (gratis en Google AI Studio o Groq); la clave de partida de FL27 ya viene incluida. Por
defecto LifeLegend solo **lee** la partida.

> LifeLegend es ficción: los jugadores, entrenadores y clubes reales vienen de tu juego, pero todo lo que dicen aquí lo
> escribe la IA. Mod de fan no oficial, sin relación con Konami, los autores de Football Life, clubes ni jugadores.

## Français

LifeLegend lit ta sauvegarde Become a Legend et en tire un monde qui réagit à chaque match. Les faits viennent de la
sauvegarde, le style vient de l'IA, avec ta propre clé. En six langues : français, English, español, italiano,
português, Deutsch.

| Site | Ce que c'est |
|---|---|
| **La Transversale** | le quotidien du football : ton match et ta carrière, les grands championnats et les coupes d'Europe, le joueur du mois et le footballeur de l'année, et à chaque édition un édito sur la vie d'un championnat |
| **Le blog des supporters** | le blog de ton club (son nom change avec le club : L'Écho des Chardons à Nancy…) et le mur des supporters |
| **Kop** | le réseau social : supporters, rivaux, journalistes, comptes officiels des clubs et des compétitions, de vrais joueurs ; tu peux poster, répondre et citer |
| **Mails** | ta boîte mail (ton agent, ton entraîneur, la presse, tes proches, les marques), ton dossier de carrière (contrat, transferts, objectifs fixés par ton entraîneur, relation avec le club) et Influence (convaincre ton entraîneur ou ton club) |
| **Vestiaire** | le groupe privé de ton club, et celui de ta sélection : chacun y écrit à sa façon |
| **Scoreline** | les scores, classements et statistiques de tout le monde du jeu, ta page avec ton rival de la saison et un comparateur avec n'importe quel joueur |
| **Panthéon** | l'encyclopédie : ta page, qui s'écrit chapitre après chapitre |

Thème clair ou sombre sur tous les sites, couleurs au choix (cinq palettes ou ton nuancier). Les écussons, logos de
compétitions et visages des joueurs sont lus dans les fichiers de ton jeu à chaque synchro : LifeLegend n'en contient
aucun. Un souci ? Réglages › À propos › « Préparer le rapport » (un fichier à relire, sans clé ni données
personnelles ; rien ne part tout seul).

> **Version 2.0.** LifeLegend est une fiction : les vrais joueurs, entraîneurs et clubs viennent de ton jeu,
> mais tout ce qu'on leur fait dire est écrit par l'IA. Ce ne sont pas leurs propos ; ne les leur attribue pas hors de
> LifeLegend. Mod de fan non officiel, sans lien avec Konami, les auteurs de Football Life, les clubs ni les joueurs.

**Installer :** LifeLegend 2.0 est livré avec **blue41 PES2021 Mod Studio** (zip sur le [site](https://limadiogenes.github.io/blue41_PES2021_MOD_STUDIO/)). Décompresse-le et lance `LifeLegend.exe`, le raccourci **LifeLegend** à côté de l’exe du studio, ou la page Become a Legend › LifeLegend du studio. Le bouton **Lancer FL27** en haut démarre le jeu. Mode d’emploi : [docs/LISEZMOI.txt](docs/LISEZMOI.txt).
