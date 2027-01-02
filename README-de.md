# dsh-score

**Erstellt für jedes GitHub-Repository oder npm-Paket eine fünfdimensionale Qualitäts-Scorecard mit Nachweislinks – Installation, Wartung, Dokumentation, Sicherheit und Konformität, jeder Punkt nachvollziehbar.**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

> Hinweis zur Toolchain-Konsolidierung: Diese Funktion ist in die einheitliche Entwickler-CLI `dsh-dev` integriert (für neue Workflows `npx dsh-dev score` bevorzugen); dieses Repository bleibt aus Kompatibilitätsgründen erhalten.

![Echter dsh-score-Werkzeugkarten-Screenshot in der DeepSeek Harness Web UI](docs/assets/dsh-score-tool-card-2026-12-13.png)

*Echter Screenshot (2026-12-13, DSH `dsh-v0.3.0-rc.1`): `score`-Karte mit Fünf-Dimensionen-Scorecard (88/100, Note B, verdict healthy, `install` ehrlich als `no-evidence` ohne Gewichtung).*

## Überblick

`dsh-score` ist ein lokaler Fünf-Dimensionen-Qualitätsbewerter für DeepSeek-Harness-Plugins. Für jedes GitHub-Repository oder npm-Paket sammelt es schreibgeschützte Nachweise über `gh api`, `npm view` und optionale `test_drive`-Speicherdaten und gibt strukturierte Scorecards (`schema: "dsh-score/v1"`) oder JSON- + Markdown-Ranglisten aus. Dimensionen ohne Nachweis bleiben ehrlich `no-evidence` (0 Punkte, aus dem gewichteten Nenner ausgeschlossen).

## Schnellstart

1. Installieren Sie `dsh-score` in Ihrem DeepSeek-Harness-Profil:

```sh
dsh plugin --profile web add dsh-score
```

2. Laden Sie das Profil neu und prüfen Sie die Einbindung:

```sh
# macOS / Linux
dsh --profile web --dump-config | grep -A2 'id: score'
# Windows PowerShell
dsh --profile web --dump-config | Select-String -Pattern 'id: score' -Context 0,2
```

3. Bewerten Sie ein Ziel oder eine Zielgruppe:

```text
/score owner/repo
```

## Kernfunktionen

- **Nachvollziehbare Fünf-Dimensionen-Bewertung**: Standardgewichte für Installation `25`, Wartung `20`, Dokumentation `20`, Sicherheit `20`, Konformität `15` (Summe `100`, anpassbar).
- **Strikte Nachweisdisziplin**: Jede Dimension protokolliert `source`, bereinigtes `detail` und `observedAt`; fehlende Nachweise bleiben `no-evidence` bei automatischer Neunormierung.
- **Batch-Ranglisten-Jobs**: `/score <targets...>` startet einen seriellen `score-batch`-Job auf `ctx.jobs` und erzeugt JSON- + Markdown-Ranglisten (`lb_...`).
- **Einbettbare Badges & Fünf-Dimensionen-JSON**: `score_badge` liefert shields.io-Endpunkte, Offline-SVGs, Markdown-Snippets und `dsh-score/badge/v1`-JSON.

## Funktionsweise

![dsh-score Nachweiserfassung und fünfdimensionale gewichtete Bewertung](docs/assets/dsh-score-flow-v5-light.svg)

Je nach Zieltyp fragt `dsh-score` schreibgeschützt `gh api`, `npm view --json` und optional `test_drive`-Speicher ab, berechnet Gesamtpunktzahl und Note (`A`≥90, `B`≥75, `C`≥60, `D`≥40, sonst `F`, ohne Nachweis `N/A`) und speichert Scorecards (`sc_...`) sowie Ranglisten (`lb_...`), sofern `storageDomain` verfügbar ist.

## Befehle, Werkzeuge & Oberfläche

| Eintrag | Typ | Beschreibung |
| :--- | :--- | :--- |
| `score` | Modell-Tool | Bewertet ein GitHub-Repo oder npm-Paket (`refresh: true`, `background: true`) |
| `/score <targets...>` | Slash-Befehl | Bewertet mehrere Ziele im Batch und gibt eine Ranglisten-ID (`lb_...`) zurück |
| `score_report` | Modell-Tool | Liest gespeicherte Scorecard (`sc_...`), Rangliste (`lb_...`) oder neueste Rangliste |
| `score_badge` | Modell-Tool | Erzeugt shields.io-Badges und Fünf-Dimensionen-JSON |
| `score-batch` | Hintergrund-Job | Führt Batch-Bewertungen seriell auf `ctx.jobs` aus |

## Konfiguration

Alle 10 Konfigurationsschlüssel sind in [docs/configuration.md](docs/configuration.md) dokumentiert.

| Schlüssel | Standard | Beschreibung |
| :--- | :--- | :--- |
| `probeTimeoutMs` | `60000` | Zeitlimit pro `gh`-/`npm`-Abfrage (ms) |
| `outputTailBytes` | `8000` | Maximale Länge der bereinigten Ausgabekürzung pro Abfrage (Bytes) |
| `cacheMaxAgeMs` | `86400000` | Scorecard-Cache-TTL in ms (`0` deaktiviert Cache) |
| `staleCommitWarnDays` | `90` | Tage seit letztem Commit/Release bis Wartungswarnung (`warn`) |
| `staleCommitFailDays` | `365` | Tage seit letztem Commit/Release bis Wartungsfehler (`fail`) |
| `maxBatchTargets` | `20` | Maximale Zielanzahl pro `/score`-Batch |
| `batchConcurrency` | `1` | Batch-Parallelität (standardmäßig seriell gegen API-Limits) |
| `weights` | `{install:25, maintenance:20, documentation:20, security:20, compliance:15}` | Gewichtung je Dimension (`0`–`100`) |

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Reiner Lesezugriff, keine Ausführung von Zielcode**: Führt nur lesende `gh api`- und `npm view`-Aufrufe aus; installiert, baut oder startet Zielpakete niemals.
- **Deklarierte Berechtigungen**: `fs:read`, `subprocess:spawn`, `network:inherit`, `native-code:none`.
- **Optionale Persistenz**: Ohne `storageDomain` arbeitet `score` im Arbeitsspeicher weiter und deaktiviert Persistenz mit klarer Begründung.

## Kompatibilität

| Laufzeit | Unterstützter Bereich |
| :--- | :--- |
| DeepSeek Harness | `>=0.3.0-rc.4 <0.4.0-0 \|\| >=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |

## Erweiterungen & Fortgeschrittene Nutzung

- Gemeinsam mit `dsh-test-drive` im selben Profil übernimmt die `install`-Dimension automatisch echte isolierte Testlauf-Nachweise.
- Lässt sich mit dem öffentlichen Index `PerryLink/dsh-attention-index` kombinieren.

## FAQ

- **Schlägt es ohne `storageDomain` fehl?** Nein; `score` liefert normal Ergebnisse, nur Verlaufsspeicherung und `score_report` sind deaktiviert.
- **Werden fehlende Nachweise geschätzt?** Niemals; fehlende Dimensionen bleiben `no-evidence` und werden aus dem Nenner ausgeschlossen.
- **Wie umgehe ich den 24-Stunden-Cache?** `score({ target, refresh: true })` übergeben oder `cacheMaxAgeMs: 0` setzen.

## Ökosystem & Interoperabilität

`dsh-score` gehört zur PerryLink-DSH-Plugin-Familie und arbeitet mit `dsh-test-drive` und `dsh-clinic` zusammen. Gesamtkatalog siehe [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install
pnpm run check
```

Lizenz: [Apache-2.0](LICENSE).
