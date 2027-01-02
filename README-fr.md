# dsh-score

**Transformez n'importe quel dépôt GitHub ou paquet npm en une fiche qualité à cinq dimensions avec liens de preuve : installation, maintenance, documentation, sécurité et conformité, chaque point traçable.**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Avis de consolidation : cette capacité est intégrée dans la CLI unifiée `dsh-dev` (privilégiez `npx dsh-dev score` pour les nouveaux flux) ; ce dépôt reste maintenu pour la rétrocompatibilité.

![Carte réelle de résultat d'outil dsh-score dans DeepSeek Harness Web UI](docs/assets/dsh-score-tool-card-2026-12-13.png)

*Capture réelle (2026-12-13, DSH `dsh-v0.3.0-rc.1`) : carte `score` affichant une fiche à cinq dimensions (88/100, note B, verdict healthy, `install` enregistré en `no-evidence` hors pondération).*

## Présentation

`dsh-score` est un évaluateur qualité local en cinq dimensions pour les plugins DeepSeek Harness. À partir d'un dépôt GitHub ou d'un paquet npm, il collecte des preuves en lecture seule via `gh api`, `npm view` et les enregistrements optionnels du domaine `test_drive`, puis émet une fiche structurée (`schema: "dsh-score/v1"`) ou un classement JSON + Markdown. Toute dimension sans preuve reste honnêtement marquée `no-evidence` (0 point, exclue du dénominateur pondéré).

## Démarrage rapide

1. Installez `dsh-score` dans votre profil DeepSeek Harness :

```sh
dsh plugin --profile web add dsh-score
```

2. Rechargez le profil et vérifiez le montage :

```sh
# macOS / Linux
dsh --profile web --dump-config | grep -A2 'id: score'
# Windows PowerShell
dsh --profile web --dump-config | Select-String -Pattern 'id: score' -Context 0,2
```

3. Évaluez une cible ou un lot :

```text
/score owner/repo
```

## Capacités clés

- **Notation traçable sur cinq dimensions** : pondérations par défaut : installation `25`, maintenance `20`, documentation `20`, sécurité `20`, conformité `15` (total `100`, personnalisable).
- **Discipline de preuve stricte** : chaque dimension consigne `source`, `detail` expurgé et `observedAt` ; les dimensions sans preuve restent `no-evidence` avec renormalisation automatique.
- **Classements par lot** : `/score <targets...>` lance un job sériel `score-batch` sur `ctx.jobs` et enregistre un classement JSON + Markdown (`lb_...`).
- **Badges intégrables et JSON cinq dimensions** : `score_badge` produit des endpoints shields.io, des SVG autonomes, des extraits Markdown et le JSON `dsh-score/badge/v1`.

## Fonctionnement

![Diagramme de collecte de preuves et de notation cinq dimensions dsh-score](docs/assets/dsh-score-flow-v5-light.svg)

Selon le type de cible, `dsh-score` interroge en lecture seule `gh api`, `npm view --json` et le stockage `test_drive`, calcule le score pondéré et la note (`A`≥90, `B`≥75, `C`≥60, `D`≥40, sinon `F`, ou `N/A` sans preuve), puis persiste fiches (`sc_...`) et classements (`lb_...`) lorsque `storageDomain` est monté.

## Commandes, outils et interface

| Entrée | Type | Description |
| :--- | :--- | :--- |
| `score` | Outil modèle | Évalue un dépôt GitHub ou paquet npm (`refresh: true`, `background: true`) |
| `/score <targets...>` | Commande slash | Évalue un lot de cibles et renvoie un ID de classement (`lb_...`) |
| `score_report` | Outil modèle | Lit une fiche (`sc_...`), un classement (`lb_...`) ou le dernier classement |
| `score_badge` | Outil modèle | Génère les badges shields.io et le JSON cinq dimensions |
| `score-batch` | Tâche d'arrière-plan | Exécute l'évaluation par lot en série sur `ctx.jobs` |

## Configuration

La référence complète des 10 clés figure dans [docs/configuration.md](docs/configuration.md).

| Clé | Valeur par défaut | Description |
| :--- | :--- | :--- |
| `probeTimeoutMs` | `60000` | Délai d'expiration par sonde `gh` / `npm` (ms) |
| `outputTailBytes` | `8000` | Plafond de fin de sortie expurgée par sonde (octets) |
| `cacheMaxAgeMs` | `86400000` | Durée de cache des fiches en ms (`0` désactive le cache) |
| `staleCommitWarnDays` | `90` | Jours depuis le dernier commit/release avant avertissement maintenance |
| `staleCommitFailDays` | `365` | Jours depuis le dernier commit/release avant échec maintenance |
| `maxBatchTargets` | `20` | Nombre maximal de cibles par lot `/score` |
| `batchConcurrency` | `1` | Concurrence de lot (série par défaut pour éviter la limitation API) |
| `weights` | `{install:25, maintenance:20, documentation:20, security:20, compliance:15}` | Pondérations par dimension (`0`–`100` chacune) |

## Limites de sécurité, permissions et restrictions connues

- **Lecture seule uniquement** : exécute uniquement `gh api` et `npm view` en lecture seule ; n'installe, ne compile et n'exécute jamais le paquet cible.
- **Permissions déclarées** : `fs:read`, `subprocess:spawn`, `network:inherit`, `native-code:none`.
- **Persistance optionnelle** : sans `storageDomain`, l'évaluation fonctionne en mémoire avec désactivation explicite de la persistance.

## Compatibilité

| Surface | Plage prise en charge |
| :--- | :--- |
| DeepSeek Harness | `>=0.3.0-rc.4 <0.4.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |

## Extensions et usage avancé

- Associez `dsh-test-drive` dans le même profil pour alimenter automatiquement la dimension `install` avec des preuves réelles d'essai isolé.
- Compatible avec l'index public `PerryLink/dsh-attention-index`.

## FAQ

- **Échoue-t-il sans `storageDomain` ?** Non ; `score` renvoie les résultats normalement, seule la persistance historique est désactivée.
- **Estime-t-il un score sans preuve ?** Jamais ; les dimensions sans preuve restent `no-evidence` et sont exclues du dénominateur.
- **Comment contourner le cache 24 h ?** Passez `refresh: true` à `score` ou réglez `cacheMaxAgeMs: 0`.

## Écosystème et interopérabilité

`dsh-score` fait partie de la famille de plugins PerryLink DSH aux côtés de `dsh-test-drive` et `dsh-clinic`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run check
```

Licence : [Apache-2.0](LICENSE).
