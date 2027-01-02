# Changelog

## [0.2.45] - 2027-01-02

- Docs: standardize the 11-language READMEs, market docs, and documentation gate.
- Release: patch version bump.

## [0.2.44] - 2026-12-27

- Compatibility: support DeepSeek Harness `0.4.0-rc.1` and Node `>=24.9.0 <25 || >=26.13.1`.

## [0.2.32] - 2026-12-09

### Fixed

- **Published peer ranges now accept the current host.** `@deepseek-ai/cordis` is `^4.0.5-alpha.1 || ~4.2.0-alpha.3` and `@deepseek-ai/schemastery` is `^3.18.5-alpha.1 || ~3.20.0-alpha.3`; 0.2.31 shipped the old single-arm ranges, which reject cordis `4.2.0-alpha.3`.
- **Compatibility stamps** now name `0.2.3-alpha.4` (the actual devDependency line) in all five READMEs.
- **Workshop metadata:** `dshVersions` lists `0.2.3-alpha.4` instead of 0.1.x–0.2.1, and the unused `session:append` permission is gone.

## [0.2.28] - 2026-11-05

### Changed

- **Align the dev/test line with the harness `0.2.2-rc.1` release.** Every `@deepseek-ai/dsh-*` devDependency moves from `0.2.1-rc.2` to `0.2.2-rc.1`; the vendor family follows the host's pins (`@deepseek-ai/cordis` `^4.1.0`, `cordis-plugin-include` / `cordis-plugin-loader` `^1.1.0`, `@deepseek-ai/schemastery` `~3.19.0`), and the peer `engines.dsh` timeline gains `>=0.2.2-0 <0.3.0`. `engines.node` becomes `^22.19.0 || >=24.9.0`.
- **Add two devDependencies the `0.2.2` runtime contracts now require:** `@deepseek-ai/dsh-session-projection` (the `AgentRegistry` statically injects `sessionProjections` and awaits its `register()`) and `@deepseek-ai/dsh-tool-executor-native` (`tools.execute` delegates to an injected executor).

### Fixed

- **Mount the projection registry and the native tool executor in the test harness.** `SessionProjectionRegistry` now comes before `AgentRegistry`, and `NativeToolExecutor` after `ToolRuntime`, matching the host's own composition order.
- **Drive tools through the `0.2.2` batch contract.** Test call sites now call `ctx.tools.execute({ calls: [{ type: 'tool-call', id, name, arguments }], signal, agent })` and read `batch.results[0]?.result`, replacing the removed single-call `{ callId, name, arguments }` shape.
- **Implement `KvUnit.deleteRecords(table, keys)` in the memory test backend.** `0.2.2` widened `KvUnit` with the batched delete; the double had only `deleteRecord`.
- **Keep the five READMEs on the new `engines.dsh` range** so `check:readmes` stays green.

## [0.2.26] - 2026-10-24

### Fixed

- **Pin `zod` to 4.4.3 and ignore its dependabot bumps until the host packages align.** The npm-minor-patch group pulled `zod@4.6.7` alongside the host's `4.4.3`; the duplicated `ZodType` identity breaks `tsc`.

## [0.2.25] - 2026-10-18

### Changed

- Move `tsdown`/`typescript` (and `@types/react` where present) from runtime dependencies to devDependencies. Git installs still build: pnpm installs devDependencies for a git dependency and runs `prepare`; npm tarballs ship the built `lib/`. The runtime tree no longer carries the build chain.

## [0.2.24] - 2026-10-18

### Changed

- Add a 1280×720 hero and a 960×540, 4-second terminal GIF rendered from the test run; `screenshots.json` is an object array and `capture.json` records the command.

## [0.2.23] - 2026-10-18

### Fixed

- **A `no-evidence` dimension now explains the probe failure.** `gh api` / `npm view` evidence rows carry `exit N`, `timeout`, the redacted stderr tail, or `invalid JSON` instead of only the command line, so a grey dimension answers "why". Sanitization still runs through `redactSecrets` + `tailText`.

## [0.2.22] - 2026-10-17

### Fixed

- **A batch no longer promises a fetchable leaderboard id when persistence is off.** `runBatch` now returns `persisted`; when the storage domain is absent or the write fails, the final job line says `persistence disabled — leaderboard not stored` instead of `fetch with score_report("<id>")`. The score cards remain complete.
- **README compatibility rows are true to the manifest again.** All five now name `dsh-v0.2.1-rc.2`, `engines.dsh >=0.2.1-0 <0.3.0`, and the `0.2.1-rc.2` ruler; the stale `0.1.7-rc.2` claim, the foreign audit-gate paragraph and the dangling weight caption are gone. `check-readme-sync.mjs` now fails when a Harness row does not contain `engines.dsh` verbatim.
- Compatibility: `engines.dsh` -> `>=0.2.1-0 <0.3.0`; devDependencies to `0.2.1-rc.2`; add `@deepseek-ai/dsh-working-directory`.

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.21] - 2026-10-10

### Fixed

- Publish with `npm publish` instead of `pnpm publish`.

  pnpm's publish omits the README and a gitHead from the packument, so the registry
  stored an empty readme and the package page showed no documentation at all.
  Both symptoms are known upstream: pnpm#12966 and pnpm#3373.


## [0.2.20] - 2026-10-10

### Changed

- The README now carries the terminal demo and an animated version of it: the same
  real run, shown assembling line by line. The static image stays as the primary
  one, because a crawler or an assistant can read a PNG and cannot read a GIF.

  Both frames are that plugin's own output — the card is generated by running its
  code over its own fixture, not drawn by hand.


## [0.2.19] - 2026-10-05

### Changed

- Correct the release date in the previous section, which was stamped with the literal string `undefined` by the release stamper. No content or behaviour change; the version is bumped only because npm will not republish an existing version.


## [Unreleased]

## [0.2.43] - 2026-12-24

- Compatibility: align with DeepSeek Harness 0.4.0-alpha.1 (`dsh-v0.4.0-alpha.1`); refresh devDependencies/toolchain pins, append-only peer/engines clauses, and the five-language README verification stamps.

## [0.2.42] - 2026-12-23

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.41] - 2026-12-21

- Maintenance release: sync the latest repository state, metadata and documentation.

## [0.2.40] - 2026-12-20

- Add v2 modules, tests and main-entry wiring.

## [0.2.39] - 2026-12-18

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.4 and refresh the README verification stamps; devDependencies/toolchain pins are aligned to 0.3.0-rc.4 (engines.dsh/peers only append >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.38] - 2026-12-15

### Fixed

- Security, correctness, documentation, and DSH 0.3.x compatibility fixes from the 2026-12-14 audit; peer dependencies aligned to the 0.3 line.
- Docs: the Spanish, Portuguese and Hindi READMEs now carry the "current version" line (`0.2.37`), matching the Chinese and English editions and `package.json`. No code/API change.

## [0.2.37] - 2026-12-13

### Changed

- Docs: the five-language README hero is now a **real tool-result-card screenshot** instead of an illustrative banner — `docs/assets/dsh-score-tool-card-2026-12-13.png`, captured with Playwright from the live DeepSeek Harness `dsh-v0.3.0-rc.1` Web UI rendering a fixture session whose tool result is this plugin's genuine `score` output on the repo's scripted subprocess fixture `GOOD_REPO_SCRIPTS` (offline `gh api` / `npm view` answers): total 88/100, grade B, verdict healthy; install is honestly no-evidence and excluded from the weighting, while maintenance/documentation/security/compliance each carry an evidence source and observation time. `capture.json` and `screenshots.json` now record the capture as `real: true` together with the session fixture, generation command, selectors, assertions and sha256, plus how the input was constructed (scripted offline subprocess fixture; no network). README version lines synced to 0.2.37; `src/version.ts` bumped with `package.json`. Generated banner/flow/demo images stay in docs/assets as illustrative mockups. No code/API change.

## [0.2.36] - 2026-12-13

### Changed

- Image assets are now labelled as **Illustrative mockup** (frames rendered from real command output, not screenshots): README captions/alt text were corrected, and `capture.json`/`screenshots.json` record the illustrative flag. No code/API change.

## [0.2.35] - 2026-12-13

### Changed

- README language filenames switched from `README.<lang>.md` to `README-<lang>.md` so the npm package page selects `README.md` (npm takes the alphabetically last `README*` file). Five-language switch links, `package.json#files`, and packaging checks were updated accordingly. No code/API change.

## [0.2.34] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-rc.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-rc.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

## [0.2.33] - 2026-12-12

- Compatibility: verify against DeepSeek Harness 0.3.0-alpha.1 and refresh the five-language README verification stamps; declared ranges are aligned to 0.3.0-alpha.1 (engines.dsh/peers only gain >=0.3.0-0 <0.4.0-0 where the previous range did not already admit it).

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.4 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.31] - 2026-11-22

### Changed

- Marketplace display metadata: icon, localized title/description, author.

## [0.2.30] - 2026-11-22

- Compatibility: declare DeepSeek Harness 0.2.3-alpha.1 support (>=0.2.3-0 <0.3.0-0 in engines.dsh and every @deepseek-ai/dsh-* peer range) and refresh README verification stamps.

## [0.2.29] - 2026-11-18

## [0.2.18] - 2026-10-04

undefined

## [0.2.17] - 2026-10-04


### Changed

- Host pins move to `0.2.1-alpha.1`; re-verified against that host line. Every `@deepseek-ai/dsh-*` dev/test dependency now pins `0.2.1-alpha.1`, the `dshWorkshop.compatibility.dshVersions` timeline appends `0.2.1-alpha.1`, and the compatibility baseline in every README records the `dsh-v0.2.1-alpha.1` host. The declared host ranges (`engines.dsh` and the `peerDependencies` union) gain the `|| >=0.2.0-0 <0.3.0 || >=0.2.1-0 <0.3.0` clauses: the previous upper bound was `<0.2.0`, which under semver rejects every 0.2.x host, so the probe host itself was not installable. Nothing was narrowed — the `0.1.x` clauses are unchanged, in place and in order.

## [0.2.16] - 2026-09-25

### Changed

- Host pins move to `0.1.7-rc.2`; re-verified against that host line. Every `@deepseek-ai/dsh-*` dev/test dependency now pins `0.1.7-rc.2`, the `dshWorkshop.compatibility.dshVersions` timeline appends `0.1.7-rc.2`, and the compatibility baseline in every README records the `dsh-v0.1.7-rc.2` host. The declared host ranges (`engines.dsh` and the `peerDependencies` union) are deliberately **unchanged** — they already admit `0.1.7-rc.2`, and a range is what the manifest accepts, not what has been tested.

## [0.2.15] - 2026-09-24
### Changed

- The host pins move to `0.1.7-rc.1`: every `@deepseek-ai/dsh-*` dev/test pin moves from `0.1.7-alpha.2`, and `dshWorkshop.compatibility.dshVersions` records `0.1.7-rc.1` (appended — the timeline stays append-only). Re-verified against that host line. The declared peer ranges and `engines.dsh` are deliberately **unchanged**: `0.1.7-rc.1` already satisfies their `>=0.1.7-0 <0.2.0` clause, and the family keeps peer ranges wider than the verified line rather than narrowing them to it.

## [0.2.14] - 2026-09-23

### Fixed

- Migrate the `score-batch` job producer to the `0.1.7` `ctx.jobs` contract. The line rewrote the service face with no compatibility union: every caller/owner argument is a `SessionId` instead of an `Agent`, `JobHooks.readOutput()` is gone, and a `JobRead` carries ring `chunks` instead of a `text` field. `jobs.start({ owner })` therefore now receives the owning session id, `owner.id` (the host's `Agent` carries exactly its `SessionId` as `id`, and the registry resolves the live `Agent` back from that id), and per-target progress lines are appended with `job.append(line + "\n")` in place of the removed `readOutput` splice-drain hook. Each line is still delivered once, in order, with its trailing newline — the model's consuming cursor provides the once-only delivery the drain used to. The returned `JobHooks` is cancel + done only. No assertion was weakened, deleted or reordered; only the caller argument changed in the two specs that drive it.

### Changed

- Move the `@deepseek-ai/dsh-*` dev/test pins to `0.1.7-alpha.2` and re-verify both rulers against that line: `typecheck` resolves the local harness checkout through tsconfig `paths`, `typecheck:ci` the published `0.1.7-alpha.2` faces.
- Every declared host range — `engines.dsh` and the six `peerDependencies` bands — gains the `|| >=0.1.7-0 <0.2.0` arm, so the bands now admit the `0.1.7` prerelease line. Under semver's prerelease rule a range whose only prerelease comparators sit on earlier version tuples cannot admit a later alpha, so the previous three-clause form excluded the very host this release targets. No existing arm was removed or narrowed.
- `dshWorkshop.compatibility.dshVersions` gains `0.1.7-alpha.2`, and all five READMEs name the verified line.
- The compat workflow now installs the `0.1.7-alpha.2` host instead of `0.1.6-alpha.2`, so the scheduled end-to-end run exercises the line this package declares.

## [0.2.13] - 2026-09-19

### Added

- `pnpm run check:lockfile` (`scripts/check-lockfile-drift.mjs`) fails fast when `package.json` and `pnpm-lock.yaml` disagree; the probe is read-only and the documented checks chain runs it alongside the other gates.

### Changed

- The release workflow now publishes through **npm trusted publishing** (OIDC) instead of the long-lived `NPM_TOKEN` secret: `setup-node` no longer sets `registry-url` (its empty `_authToken` line made the registry answer 404 on PUT), npm is upgraded to >= 11.5.1 before publishing, and the "NPM_TOKEN is not set -> skip" guard is gone so a missing publisher cannot turn a release into a silent no-op.
## [0.2.12] - 2026-09-18

### Added

- Declare `dsh.manifestVersion: 1` and `engines.dsh` (`>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0 || >=0.1.6-0 <0.2.0`) so the manifest itself states the host lines this plugin is built for. Both fields are declarative - no published reader consumes them yet - and no supported line is dropped: the range only adds the `0.1.6-*` tuple to the two lines already admitted.
- Run `assert:ruler-fresh` inside the CI gate ahead of the two type rulers. It makes the `typecheck` ruler's checkout face loud when the checkout's `lib/types` is older than its `src`, or missing (tsc then falls back to the published types and reports a false green). On a runner with no harness clone it reports the face as not verifiable and exits 0, so the step stays honest instead of being red by construction.

### Changed

- Add the `|| >=0.1.6-0 <0.2.0` clause to the 6 `@deepseek-ai/dsh-*` peer ranges. The two earlier clauses are preserved verbatim, so `0.1.2-rc.1` and `0.1.5-rc.2` keep satisfying every range; only the `0.1.6-*` tuple becomes newly admitted.
- Re-anchor the Compat workflow to the `0.1.6-alpha.2` host line (CLI install, `dsh-base` + `dsh-headless` profile install) and keep `minimumReleaseAge: 0` in the scratch profile, so the real install / row-mount / keyless-load smoke runs against the line the peer range now admits.
- Implement the new `SubprocessRuntime.terminalEnvironment` member and `SubprocessHandle.control` field in the scripted test provider (0.1.6-alpha.1 extended the subprocess seam).
- Record the falsified "660 s vs 840 s budget mismatch" as a comment on `scoreDeadlineMs` (`src/tools.ts`) and on the per-command deadline in `src/probe.ts run()`. One foreground score runs at most 8 sequential CLI probes (7 in `probeRepo`, 1 in `probeNpm`), so the worst case is 480 s against the 660 s deadline. Comment only; no behavior change.

### Docs

- Refresh the five-language README compatibility baseline to `dsh-v0.1.6-alpha.2` and the three-clause peer range, and state that the dev/test pins and the `typecheck:ci` ruler still measure the published `0.1.5-rc.2` line.
- `dshWorkshop.capability.invocation` now lists the real `score_badge` tool. The stale `score_batch` entry (the background job kind, not a tool) is kept for one release cycle so consumers reading the old string keep working.

## [0.2.11] - 2026-09-12

### Fixed

- The documentation dimension counted the four translations through lowercase dotted literals (`readme.zh.md`, …) compared against the lowercased file list. The family-wide rename to `README-<lang>.md` is case-sensitive text substitution, so it rewrote the test fixture and the docs while leaving this line alone: every migrated repository silently lost the 40 language points and fell from `pass` to `warn`. The dimension now checks `readme-<lang>.md`, which is what `tests/dimensions.spec.ts` asserts.

### Changed

- Rename the four translated READMEs to `README-<lang>.md`. npm selects the package-page readme as the first markdown file matching its `{README,README.*}` glob (`@npmcli/package-json`, publish path), and that glob order puts `README.<lang>.md` ahead of `README.md` — so npm was serving the Simplified-Chinese file for this package too (measured on 15/15 sampled packages of the family). The new names sit outside the glob, so the English source is served again. No content changed apart from the language-switcher link each translation holds to its siblings, and the repo readme gate still passes. Takes effect with the next release; an already-published version cannot gain a corrected readme retroactively.
- Pin the `@deepseek-ai/dsh-*` dev/test dependencies to the published `0.1.5-rc.2` line and record `0.1.5-rc.2` in `dshWorkshop.compatibility.dshVersions`; the monthly Compat workflow now runs against `0.1.5-rc.2`. The peer range `>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0` is unchanged, so no supported host line is dropped.

## [0.2.10] - 2026-09-10

### Changed

- Pin the `@deepseek-ai/dsh-*` dev/test dependencies to the published `0.1.5-rc.1` line and record `0.1.5-rc.1` in `dshWorkshop.compatibility.dshVersions`; the monthly Compat workflow now runs against `0.1.5-rc.1`. The peer range `>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0` is unchanged, so no supported host line is dropped.

### Docs

- Refresh the five-language README compatibility baseline to `dsh-v0.1.5-rc.1` (verified 2026-09-10).

## [0.2.9] - 2026-09-09

### Changed

- Adapt to the dsh `0.1.5-alpha.1` seam: `Inbox` is now a type-only export (the concrete class moved loop-internal) and `SubprocessHandle` no longer carries `pid`; the test harness uses a structural `unsupportedInbox()`-shaped stand-in and drops the removed `pid` field. No behavior change; `src/` needed no edits.
- Refresh the compatibility baseline to `dsh-v0.1.5-alpha.1` across the five-language READMEs, `AGENTS.md`, and the compat workflow: published npm line `0.1.5-alpha.1` (npm `latest` is still `0.1.2-rc.1`), composite peer range `>=0.1.2-rc.1 <0.2.0 || >=0.1.5-alpha.1 <0.2.0`, and `typecheck:ci` now checks the published `0.1.5-alpha.1` types. The `storageDomain` wording is corrected: the published `dsh-base` bundle mounts storage-domain from `0.1.2-rc.1` on, so the optional read is defensive rather than load-bearing.

## [0.2.8] - 2026-09-08

### Docs

- Repair GBK mojibake in the package.json description: the em dash was corrupted to the U+9225 U+003F marker pair; the description is restored to the clean pre-corruption text; no behavior change.

## [0.2.7] - 2026-09-07

### Docs

- Fix the DSH plugin badge URL: shields.io rejects the four-segment static badge form with "404 badge not found"; the label now uses the documented double-dash form (`dsh--plugin`), rendering identically; no behavior change.

## [0.2.6] - 2026-09-07

### Fixed

- Align the `@deepseek-ai/dsh-*` peer ranges to `>=0.1.2-rc.1 <0.2.0`: the older `>=0.1.0-rc.8 <0.2.0` band resolved to only the `0.1.0-rc.8` prerelease under registry-driven resolution and broke fresh tarball installs; no behavior change.

### Docs

- Refresh the five-language README support-version wording: the verified GitHub tag `dsh-v0.1.3-alpha.1` now leads the compatibility claim, while npm `0.1.2-rc.1` stays the published dependency-pin line (peers `>=0.1.2-rc.1 <0.2.0`); no behavior change.


## [0.2.5] - 2026-09-04

### Changed

- Align the devDependency pins to the published dsh `0.1.2-rc.1` line (12 `@deepseek-ai/dsh-*` packages), the `dshWorkshop` compatibility list, and the compat workflow's CLI/base/headless installs; the five-language READMEs record the rc.1 facts. No behavior change (the seam re-check on the 0.1.3-alpha.1 checkout found no consumer-facing break; the `test_drive` domain contract stays as-is for the dsh-test-drive dependency).

## [0.2.4] - 2026-09-02

### Docs

- Sync the five-language READMEs to the 0.1.2-alpha.5 facts; no behavior change.

## [0.2.3] - 2026-09-02

### Changed

- Align the devDependency pins to the published dsh 0.1.2-alpha.5 line and re-verify the adaptation claims; no behavior change.

## [0.2.2] - 2026-09-01

### Changed

- Align the devDependency pins to the published dsh `0.1.2-alpha.3` line (12 `@deepseek-ai/dsh-*` packages), align `cordis`/`schemastery` to `^4.0.2`/`^3.18.2`, and raise the compat probe pins and `dshWorkshop.compatibility.dshVersions` to `0.1.2-alpha.3`. No behavior change; the five-language READMEs record the alpha.3 fact.

## [0.2.1] - 2026-08-30

### Changed

- Compatibility wording: note that host `0.1.2-alpha.1` mounts `storage-domain` in the shipped `dsh-base` bundle (since `3a4232a8fa`), while the published `0.1.1-rc.2` line does not; `storageDomain` stays deliberately optional so the plugin boots on either line (docs/comments only, no behavior change).

### Fixed

- Test harness: derive synthetic tool-call ids from `tools.execute`'s input type instead of importing `CallId` (renamed to `ToolCallId` on host HEAD), keeping `typecheck` (checkout) and `typecheck:ci` (published `0.1.1-rc.2`) both green.

## [0.2.0] - 2026-08-26

### Added

- `score_badge` tool: an embeddable README badge (self-contained shields.io flat-style SVG, paste-ready endpoint URL, and Markdown embed snippet) plus a compact five-dimension JSON envelope (`schema: "dsh-score/badge/v1"`) for one scored target, from either a fresh `target` score or a stored score card `id` with an optional `refresh` cache bypass. A `no-evidence` dimension keeps its honest status and score 0 — the badge and JSON never fabricate a number.

## [0.1.3] - 2026-08-23

## [0.1.2] - 2026-08-22

### Changed

- Upgrade all `@deepseek-ai/dsh-*` peers to the DSH `0.1.1-rc.2` release: devDependencies pin `0.1.1-rc.2` exactly (including `dsh-attachment`), the `dshWorkshop.compatibility.dshVersions` marker and the README compatibility tables follow, and the compat workflow installs `@deepseek-ai/dsh@0.1.1-rc.2` with `dsh-base`/`dsh-headless` at `0.1.1-rc.2`. Peer dependencies stay `>=0.1.0-rc.8 <0.2.0` because the plugin uses no rc2-only API.
- `typecheck`/`typecheck:ci` and the test harness now validate against the published `0.1.1-rc.2` types.

## [0.1.1] - 2026-08-21

### Changed

- Upgrade all `@deepseek-ai/dsh-*` peers to the DSH `0.1.0-rc.8` release: peerDependencies now declare `>=0.1.0-rc.8 <0.2.0`, devDependencies pin `0.1.0-rc.8` exactly, and the `dshWorkshop.compatibility.dshVersions` marker and README compatibility tables follow.
- `typecheck`/`typecheck:ci` and the test harness now validate against the published `0.1.0-rc.8` types.

## [0.1.0] - 2026-08-17

### Added

- `score` tool: multi-dimensional quality scoring of one repo or npm package from real `gh`/`npm` CLI evidence (install success, maintenance, documentation, security, protocol compliance), with a risk card, weighted total, letter grade, and per-dimension audit links.
- `/score` slash command: batch scoring over `ctx.jobs` producing a leaderboard snapshot (JSON + Markdown).
- `score_report` tool: fetch score cards (`sc_...`), leaderboards (`lb_...`), or the latest leaderboard.
- Structured result contract `dsh-score/v1` stored in the `score` storage domain, with a deterministic score cache keyed by target.
- Reserved dsh-test-drive consumer: the install dimension reads the already-open `test_drive` domain (best-effort; `no-evidence` when absent — no hard dependency).
- Evidence discipline: every conclusion carries a source, sanitized detail, and audit timestamp; dimensions without evidence report `no-evidence` and are excluded from the weighted total.
- Pure sanitizers and detectors for token literals, URL credentials, bearer headers, secret-leak patterns, and malicious install scripts.
- Five-language README, cordis.patch.yml with per-key comments, CI/compat/release workflows, issue forms, pull request template, and the full gate chain.
