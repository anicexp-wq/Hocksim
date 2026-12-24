# Hockey Manager Junior — PWA

## Mettre en ligne sur GitHub Pages
1. Crée un dépôt (ex. `hockey-junior`) et dépose **tout le contenu** de ce dossier à la racine :
   `index.html`, `manifest.webmanifest`, `sw.js` et les 5 images `.png` (tous les fichiers au même niveau, sans sous-dossier).
2. Settings → Pages → Source : branche `main`, dossier `/ (root)`.
3. L'appli sera disponible à `https://<ton-compte>.github.io/hockey-junior/`.

## Installer sur le smartphone
- **Android (Chrome)** : ouvre l'adresse, puis bouton « Installer l'appli » en haut, ou menu ⋮ → « Installer l'application ».
- **iPhone (Safari)** : bouton Partager → « Sur l'écran d'accueil ».

Une fois ouverte une première fois, l'appli fonctionne hors ligne.

## Mettre à jour
Le jeu est construit à partir des sources du dossier `src/` (voir plus bas) : `node build.mjs` régénère `index.html`
et met à jour la version du cache dans `sw.js`. La nouvelle version s'affiche à la réouverture suivante de l'appli.

## Organisation du code
| Dossier / fichier | Rôle |
|---|---|
| `src/index.template.html` | page HTML (structure, emplacements du style et du code) |
| `src/css/styles.css` | tout le style |
| `src/js/NN-nom.js` | le code, découpé en modules thématiques, **assemblés dans l'ordre des numéros** (moteur de match, mode pilote, manette, 3D, caméra, règles…) |
| `src/js/54-creatures-moteur.js`, `55-creatures-ecran.js`, `56-creatures-3d.js`, `57-creatures-figurines.js`, `58-creatures-arenes.js`, `59-creatures-equipe.js`, `60-creatures-effets.js`, `61-creatures-objets.js`, `64-creatures-a-deux.js` | Crosses & Créatures : règles sans affichage (simulables), puis écran, Aventure, ligue et défis, puis animation 3D, sculpture des personnages, décors, équipe permanente (expérience, évolutions) , effets de bagarre et de pouvoirs, objets et panoplies à gagner. `node tests/creatures.mjs` vérifie les défis et l’équilibre des peuples |
| équipe « Test » | 4e partie, à côté de U12, U10 et U8. Toujours lire et écrire par `LS` (fichier 00), jamais `localStorage` : c’est lui qui empêche l’équipe Test d’écrire chez les enfants. |
| `src/js/54b-creatures-peuples.js`, `57b-creatures-peuples-3d.js` | Créatures : les 30 nouveaux peuples (tableau `CCNEW` : caractère, pouvoir, panoplie amie, prénoms) et leurs personnages sculptés. Le peuple secret, les Extraterrestres, garde la clé `tau` dans les sauvegardes. |
| `src/js/65-creatures-panoplies.js`, `66-creatures-ligue.js` | Créatures : les 60 objets communs, épiques et légendaires sculptés en 3D (définis dans `CCSET`, fichier 54, champ `ra` = rareté) ; la ligue à 4 divisions de 10 clubs (`CCCL` = les 39 clubs) et la Coupe. |
| `src/js/54c-creatures-tactique.js` | Créatures : écarts entre les postes (`CCBN`), marquage, interceptions, une-deux, tactiques (`CCTAC`), souffle, missions (`CCOB`), ordres de l'ordinateur. |
| `src/js/69b-creatures-tactique-ecran.js` | Créatures : boutons, dessins et messages de la tactique. |
| `src/js/69-creatures-ecole.js` | Créatures : l'École, 14 leçons jouables (`CCEC`), main qui montre où toucher, dés préparés (`G.fk`). |
| `src/js/68-creatures-cases.js` | Créatures : cases spéciales. Leçon à la première rencontre (`CCLES`), conseil du moment (`ccCase`) et marques sur le terrain. |
| `src/js/67-creatures-fatigue.js` | Créatures : énergie, bobos, page « Qui joue ? », rotation par le coach, changements à la mi-temps (match rapide, ligue, Coupe, Aventure). |
| `src/js/62-duel-moteur.js`, `63-duel-ecran.js` | Match à 2 en direct : moteur (physique de la balle, tirs, tacles, corners, bonus) et écran (deux commandes, côte à côte ou face à face). Test : `node tests/duel.mjs`. |
| `src/vendor/three.min.js` | moteur 3D (three.js r160), chargé seulement quand la vue 3D réelle est utilisée |
| `src/pwa/` | morceaux propres à l'appli installée (manifeste, bouton Installer, hors ligne) |
| `build.mjs` | assemble tout : `index.html` (appli) et `dist/hockey-manager.html` (version un seul fichier) |
| `tests/smoke.mjs` | tests automatiques : match en direct, caméra (balle visible, pas de tremblements), réglages, corner court, simulation |

Commandes : `npm install` une fois, puis `npm test` (construit et teste). Les tests tournent aussi automatiquement sur GitHub à chaque envoi (onglet **Actions**).
`index.html` à la racine est le fichier publié par GitHub Pages : ne le modifie pas à la main, modifie `src/` puis lance `node build.mjs`.

## Sauvegarde
La partie est enregistrée sur l'appareil (dans le navigateur de l'appli).
Désinstaller l'appli ou effacer les données du navigateur efface la progression.

## Vérifier que l'appli est installable
Ouvre ces deux adresses dans le navigateur : elles doivent s'afficher (pas d'erreur 404).
- `https://<ton-compte>.github.io/<dépôt>/manifest.webmanifest`
- `https://<ton-compte>.github.io/<dépôt>/icon-512.png`
