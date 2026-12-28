# tack — Spec Coverage Status

Tracking status of the requirements declared in [`SPEC.md`](SPEC.md).
Updated after each `/sextant:spec-status` or `/sextant:spec-sync` run.

**Last audit:** 2026-12-28
**Spec version:** v2
**Coverage:** 210 / 231 Covered (91%) — 18 Partial, 0 Missing, 3 Contradicts. AGENT-08 and CLI-44 are retired and excluded from the count

## Status by category

| Prefix | Count | Status | Notes |
|--------|------:|--------|-------|
| ROUTE-01..14 (routes; no ROUTE-10/11 — session records moved to SESS) | 12 | 10 Covered, 1 Partial, 1 Contradicts | **ROUTE-05 Contradicts:** `rename` in `src/route.ts` checks only the `created_at` year's directory for `<new-slug>`, not `routeExists`, so a rename can create a duplicate slug in another year. **ROUTE-14 Partial:** `writeRoute` skips `floorCreatedAt`, so `import --merge` (`applyImport` in `src/backup.ts`) can leave `created_at` above an appended tack's `done_at`. `src/types.ts`, `schema/route.schema.json`, `src/route.ts`; ROUTE-04 optional fields now include `title`/`description` (`Route` in `src/types.ts`, rendered by `formatRoute` in `src/display.ts`); ROUTE-09 is the rule that a route carries no session record and that binding one writes no route file (`recordSession` in `src/route.ts`, tests in `src/route.test.ts`); ROUTE-12 states the slug pattern enforced by `schema/route.schema.json` and `assertValidSlug` (`src/route.ts`); ROUTE-13 derived route state (`routeState` in `src/route.ts`, surfaced by `formatRoute`/`formatList` in `src/display.ts` and the `--json` paths in `src/cli.ts`, never written to the file); ROUTE-14 `created_at` floor (`floorCreatedAt`, applied in `save`); STORE-01b's year rule reaches `rename`, which places the new file by `created_at` and writes it before removing the old one (`rename` in `src/route.ts`, 2 tests in `src/route.test.ts`) |
| SESS-01..09 (session document; +SESS-01a) | 10 | 8 Covered, 1 Partial, 1 Contradicts | **SESS-03 Contradicts (spec text):** `started_at` is stamped by `record` when the file is first written, at the first tack binding per SESS-01a, not at the first touch. **SESS-08 Partial:** only `tack sessions` reports a skipped file; `onRoute` (`tack status`) and `remapRefs` (rename/move/merge) skip it silently. `schema/session.schema.json` and `src/sessions.ts` (`sessionPath` files by start year per SESS-01, `assertValidId` the filename-safe id of SESS-03, `record` the touch-order refs and the ended_at reset of SESS-04/SESS-05, `remapRefs` the SESS-06 upkeep called from `rename`/`moveTack`/`mergeTacks`/`mergeRoutes` in `src/route.ts`); SESS-07's dangling ref resolves to nothing in `tacksOn` and in `formatRoute`'s session block (`src/display.ts`); SESS-08's filename↔`id` check in `load`, with `all` naming the file and continuing; SESS-09's scan is `onRoute`, reached from `tack status` alone via `renderRoute`'s `withSessions` in `src/cli.ts`; SESS-01a's earn-a-file rule is the early return in `record`; SESS-08's skipped file is recorded (`invalidSessions` in `src/sessions.ts`) and named with a non-zero exit by `reportInvalidSessions` in `src/cli.ts`, per [STORE-09]; 29 tests in `src/sessions.test.ts`, plus the `recordSession` / `endSession` blocks in `src/route.test.ts` and the exit-code case in `src/cli.test.ts` |
| TACK-01..08 (tacks; no TACK-04) | 7 | All Covered | `src/route.ts`; TACK-08 bare-id resolution (`normalizeTackId`), reached by `moveTack` and by the `tack tree` path lookups in `src/display.ts` (`treeData`, `formatTree`) |
| DELIVER-01..02 (deliverables) | 2 | All Covered | `src/types.ts`, `src/route.ts` |
| DEPENDS-02..07 (dependencies) | 6 | All Covered | `src/route.ts`; DEPENDS-02's store-it-bare rule holds on both writers — `addTack` maps `--depends-on` through `parseDepRef`/`formatDepRef` as `addDependency` does, tests in `src/route.test.ts` |
| LINKS-01 (links) | 1 | Covered | `src/types.ts` |
| STORE-01..12 (storage; no STORE-06 — the pins file went with the pin commands; +STORE-01a..b) | 13 | 12 Covered, 1 Partial | **STORE-09 Partial:** `inboundRefs`/`danglingRefs` in `src/route.ts` use the strict `loadAll`, so `remove`, `rm`, `rename`, `move` and `merge-routes` fail on any unreadable file, beyond the `export` exemption the spec names. STORE-11's call sites are now `addTack`, `editTack`, `setTitle`, `setDescription`, `setDeliverable`, `addLink` (`addBefore`/`addAfter` retired). `src/route.ts`; STORE-01 also carries the no-state-in-the-project-tree rule; STORE-07 filename↔`slug` agreement enforced in `readRoute`; STORE-08 boundary slug checks (`assertValidSlug`, called from `init`, `rename`, `setGroup`, `mergeRoutes`), tests in `src/route.test.ts`; STORE-09 read-everything commands continue past an unreadable file, name it on stderr, and exit non-zero (`scanAll`/`invalidRoutes` in `src/route.ts`, `reportInvalidRoutes` in `src/cli.ts`), with `export` (`src/backup.ts`) and the `rename`/`mergeRoutes` referer sweeps still on the strict `loadAll`; STORE-10 the length limits, held in `schema/route.schema.json` and read back by `maxLengths` in `src/schema.ts`, with the spec table guarded against drift by `src/schema.test.ts`; STORE-12 the write-before-remove order a relocation holds, so a failed rename leaves a readable route (`rename` in `src/route.ts`, tests in `src/route.test.ts`); STORE-11 boundary length checks (`assertLength`/`assertLineLength`/`assertBlockLength` in `src/route.ts`, called from `addTack`, `editTack`, `addBefore`, `addAfter`, `setTitle`, `setDescription`, `addLink`, `setDeliverable`), tests in `src/route.test.ts`/`src/cli.test.ts` |
| CLI-01..61 (commands; no CLI-30/31/39/40 — `pin`/`unpin`/`pins` removed; no CLI-44 — `repo alias` retired; +CLI-08a, CLI-19a, CLI-21a..d, CLI-23a..b, CLI-36a..d, CLI-37a..b, CLI-52a..d, CLI-54a, CLI-56a..b, CLI-61a) | 75 | 67 Covered, 7 Partial, 1 Contradicts | **CLI-35 Contradicts:** same `rename` defect as ROUTE-05. **Partial:** CLI-56b (`changeRequest` in `src/reconcile.ts` filters through `isPrOrMrUrl`, which knows only `github.com` and `gitlab.*` hosts, so a change request on any other forge is passed over rather than failing the command naming the URL; the missing-CLI and failed-read messages in `failure` in `src/forge.ts` have no test); CLI-28 (`mergeTacks` leaves in-route and cross-route edges to the source dangling, drops its `depends_on`, and appends links without dedupe); CLI-36a (spec's preserved-field list still names retired `before`/`after`); CLI-36b (`moveTack` doesn't rewrite edges in the destination route); CLI-49 (`buildArchive` in `src/backup.ts` exports routes and repos, not session documents); CLI-54a (`describe <slug> ""` shows instead of refusing; newline stripping only on `--file`); CLI-57a (`doctor` names only missing/stale wrappers, never one aimed at a working copy, and `--json` carries no entry-point state). CLI-47 now probes `~/src` (`rebuildRepos` in `src/route.ts`, `rebuildFrom`/`probeLocals` in `src/repos.ts`, `TACK_SRC_ROOT`). The ID range is CLI-52a..c. CLI-53/CLI-54/CLI-54a (`tack title` and `tack describe` show/set/clear, plus `describe`'s `--file <path>` / `--file -` body input, trailing-newline stripping, and the empty-body refusal — `title`/`describe` dispatch and `readDescriptionBody` in `src/cli.ts`, `setTitle`/`clearTitle`/`setDescription`/`clearDescription` in `src/route.ts`, tests in `src/cli.test.ts`/`src/route.test.ts`); CLI-14 carries the route `title` in the text listing (`list` in `src/route.ts`, `formatList` in `src/display.ts`), while the `--json` form serializes the full route (`loadAll` in `src/route.ts`); CLI-52c title/description carry-over on merge (`mergeRoutes` in `src/route.ts`); CLI-23a/CLI-23b (`tack find --path` path lookup and the exactly-one `--url`/`--path` selector guard — `repoKeyForCwd` in `src/repos.ts`, `findByRepoKey` in `src/route.ts`, `find` dispatch in `src/cli.ts`, tests in `src/route.test.ts`/`src/cli.test.ts`); CLI-52 (`tack merge-routes`, whole-route consolidation with chronological destination IDs, metadata/`depends_on`/session preservation, `created_at`/group defaults, external route-dep guard — `mergeRoutes` in `src/route.ts`, `merge-routes` dispatch in `src/cli.ts`, tests in `src/route.test.ts`); CLI-51 (`tack group` show/set/clear, `src/cli.ts` group case + `setGroup`/`clearGroup` in `src/route.ts`); also includes CLI-02/CLI-04 (`init`/`add` record the current session route-level via `recordSessionIfPresent`, `src/cli.ts`; CLI-04 also takes repeatable `--link "label,url"`, deduped in `addTack`), CLI-08a (`deliverable rm` clears or `--to-link`-demotes the deliverable, `src/route.ts` `removeDeliverable` + `src/cli.ts` dispatch, tests in `src/route.test.ts`/`src/cli.test.ts`), CLI-17/CLI-18 (session + `--tack` binding / `--json`), CLI-19 (`completions zsh` installs, `--print` writes the script to stdout and installs nothing, test in `src/completions.test.ts`), CLI-19a (`install-cli`), CLI-32..36 (depends add/rm, status set, rename, move), CLI-37 (forge note) + CLI-37a (commit-URL label derivation), CLI-38 (`--help`/`-h`/`help` + usage exit semantics, incl. subcommand-level `--help`/`-h`, `src/cli.ts`), CLI-41 (group-scoped subcommand errors on stderr, `src/cli.ts` `groupError`, `src/cli.test.ts`), CLI-42..47 (`tack repo` lookup/list/prune/rebuild/rm, `src/repos.ts` + `src/cli.ts`), CLI-48 (duplicate-URL warning on attach, `src/route.ts` `findCollisions`, `src/cli.ts` `warnUrlCollision`, `src/cli.test.ts`), CLI-49/CLI-50 (`export` to stdout by default with `--out-file`/`--compress`, `import` detecting gzip-vs-plain by content, schema versioning + identity-dedup merge, `src/backup.ts` + `src/cli.ts`, `src/cli.test.ts`); CLI-04 `--link` splits at the first comma whose suffix parses as a URL (commas allowed in label and URL), CLI-15 `rm` refusal on stderr with a non-zero exit, CLI-51 group checked at the boundary per STORE-08 — all three reworded, no new IDs; CLI-37b GitLab `work_items`/epics/milestones recognition (`parseChangeRefUrl` in `src/route.ts`, `scripts/lib-url.sh`); CLI-55 top-level error handler (`fail` in `src/cli.ts`, `TACK_DEBUG` restores the stack, tests in `src/cli.test.ts`); CLI-56/CLI-56a `tack reconcile` — candidate selection (the deliverable, or a lone PR/MR link, via `changeRequest`), each close reported as it is written (`onClose`), and forge merge-timestamp `done_at`, reaching the forge through `gh`/`glab` (`reconcile`/`mergeState` in `src/reconcile.ts`, `run` in `src/forge.ts`, `reconcile` dispatch in `src/cli.ts`, 11 tests in `src/reconcile.test.ts` driving an injected probe); CLI-60 `tack repo label` prints the shortest label unique among known repos, from a path's `origin` or a recorded key (`uniqueLabels`/`labelFor` in `src/repos.ts`, the `label` branch of the `repo` dispatch in `src/cli.ts`, the completion entry in `src/completions.ts`, tests in `src/repos.test.ts`/`src/cli.test.ts`); CLI-61/CLI-61a the zsh prompt integration `tack prompt zsh` prints and `install-cli --prompt` installs (`ZSH_PROMPT` in `src/prompt.ts`, `installZshPrompt` and the `prompt` dispatch in `src/cli.ts`, tests in `src/prompt.test.ts` driving zsh with `-f`); CLI-57 `tack doctor [--json]` reports every route file that will not load and exits non-zero when any does (`doctor` in `src/route.ts`, the `doctor` dispatch in `src/cli.ts`, the completion entry in `src/completions.ts`, tests in `src/cli.test.ts`/`src/route.test.ts`); CLI-58 `tack session end` stamps the session's `ended_at` and announces its work closing out, writing nothing for a session the store never saw (the `session end` branch in `src/cli.ts`, `endSession`/`sessionWork` in `src/route.ts`, `end` in `src/sessions.ts`, the completion entry in `src/completions.ts`, tests in `src/cli.test.ts`); CLI-59 `tack sessions [--json]` lists the store newest first (the `sessions` dispatch in `src/cli.ts`, `all` in `src/sessions.ts`, `formatSessions` in `src/display.ts`, tests in `src/cli.test.ts`); CLI-36 now moves the tack a bare `<N>` names (`moveTack` reads the canonical id from `findTack`, test in `src/route.test.ts`); CLI-20/CLI-21d completion helpers read the year-partitioned store (`_tack_route_file` in `src/completions.ts`, 5 tests in `src/completions.test.ts` driving zsh with `-f`); CLI-21a/CLI-24/CLI-28/CLI-41 reworded off the retired todo surface, and CLI-49 states the `schemaVersion` `archiveVersion` actually stamps |
| AGENT-01..11 (agent; AGENT-08 retired) | 10 | 9 Covered, 1 Partial | **AGENT-01 Partial:** `guides/routes.md` "Recording a URL" says to verify with `tack tree` "(or read the YAML)", against the CLI-only rule; the guide also still carries retired `after`-todo text. `guides/routes.md` carries the reasoning (AGENT-03 resolution procedure, AGENT-04..08 recording and completion, AGENT-09/AGENT-11 session→tack binding and the existing-vs-emerging derivation, AGENT-10 the branch-named-for-the-slug rule); the reminder text that invokes it is `url_nudges` in `scripts/lib-url.sh` and the resolved-route line in `hooks/session-nudge.sh`. AGENT-05 names the three-positional `tack deliverable` grammar [CLI-08] requires, and AGENT-08 is struck in place — the post-work todo surface it described is gone. AGENT-01 and AGENT-02 reworded with the removal of the `tack` skill — the CLI stays the only write path, and the agent reads the named route on demand instead of loading every active route at session start |
| SESSION-01..10, SESSION-13 (open and close; no SESSION-11/12, retired with the worktree reap) | 11 | 10 Covered, 1 Partial | **SESSION-08 Partial (spec text):** the notes block ([NOTE-05]) is Covered, but step 5 of `skills/end/SKILL.md` also allows one sentence above the table and caveat lines below it, which "entire user-facing output" does not. `skills/start/SKILL.md` (SESSION-01..05: the gate, slug derivation via `skills/start/scripts/parse-start-args.py`, fresh-base branch cut, and the no-`tack session` rule) and `skills/end/SKILL.md` (SESSION-06..09: the non-sequencing boundary, the step-5 output table, the dead-end bookkeeping); SESSION-10 stated in both — neither skill writes an external session label; SESSION-13 in `skills/end/SKILL.md` step 1 (`tack reconcile {slug}` before the state reads, and the stop on a failed reconcile) and step 5 (a reconciled tack's `merged` row, the State/Next row naming `tack reconcile`) |
| NOTE-01..05 (session notes) | 5 | All Covered | NOTE-01 `skills/note/SKILL.md` frontmatter (`disable-model-invocation: true`); NOTE-02/NOTE-04 its "With text" / "Without text" sections; NOTE-03 the jq filter in `scripts/notes.sh` (user prompts only, dropping `isMeta`/`isCompactSummary`/`isSidechain` and tool results), path or `--session`; NOTE-05 `skills/end/SKILL.md` steps 1 and 5; 11 tests in the "session notes" block of `src/hooks.test.ts`, covering both the path and `--session` modes |
| BRIEF-01..04 (linked artifact) | 4 | All Covered | `skills/start/SKILL.md` ("Read the linked artifact in full"): whole-thread fetch, the fragment-anchors-a-position rule, and stating back what the thread settled |
| DURABILITY-01..04 (the floor) | 4 | All Covered | `skills/end/SKILL.md` step 2: the three levels, the ask-never-block rule, the draft-flag stall, and the dead-end exemption |
| FALLBACK-01..05 (absent companions) | 5 | All Covered | FALLBACK-01/02 in `skills/end/SKILL.md` preamble (read the skill listing; name raw `gh`/`glab`/`git` when no forge skill resolves), FALLBACK-03 in its step 4 + footer rule, FALLBACK-04 in `skills/start/SKILL.md`'s handoff rule (incl. the `tack.handoff` override); FALLBACK-05 both skills state which step was dropped rather than skipping silently |
| HOOK-01..12 (hooks; +HOOK-01a..c, HOOK-04a..d, HOOK-07a..b) | 21 | All Covered | HOOK-12 the suite's subscriber contract: every announcement hook hands its reaction over as `additionalContext` and ends it with the switch that turns it off (`emit_context`, `switch_hint` in `scripts/lib-subscribe.sh`), drops announcements switched off in the tool call's repository (`heard`), and `landing-nudge.sh` matches in jq over the whole output so an object body is required and a large stdout can't lose the match; decoded values are stripped of control characters, and a URI carrying one is dropped (`JQ_DEFS` in `scripts/lib-url.sh`); tests in the capture-urls, landing-nudge and record-landed blocks of `src/hooks.test.ts`; HOOK-01c leaves a cache target alone when the loaded root is inline (`loadedInline` and the `shadowed` state in `classify`, `src/freshness.ts`; 2 tests in the "freshness" block of `src/hooks.test.ts`); HOOK-11 restores notes after compaction (`hooks/notes-after-compact.sh`, the SessionStart `matcher: compact` entry in `hooks/hooks.yml`, `scripts/notes.sh`, tests in `src/hooks.test.ts`); HOOK-02/HOOK-03 gate the URL reminder on `tack find` (already-tracked URLs stay silent; untracked ones nudge to create the mapping), shared in `scripts/lib-url.sh`; HOOK-02 also takes announced URIs from the same output (`announced_trackable_urls` in `scripts/lib-url.sh`, deduped and capped with the scrape in `hooks/capture-urls.sh`); HOOK-04 resolves the route by branch slug then project name and records the session route-level (`hooks/session-nudge.sh`, tests in `src/hooks.test.ts`), HOOK-04c reads route filenames directly and matches the checkout root's basename so a subdirectory resolves the same route, HOOK-04a retries every prompt until bound (`.bound` marker in `hooks/session-nudge.sh`) so a route created mid-turn by `start` is still attributed, HOOK-04b debounces only the nudge text (`.nudged` marker) and suppresses it on a prompt that already opens a session or outside a git repo, HOOK-04d names the resolved route in context once per session alongside the replay and bind commands (`hooks/session-nudge.sh`); HOOK-05 permits the hook's deterministic reads (`tack find`), the route-level session write, and the determined merge close, while keeping URL→tack mapping with the agent; HOOK-06 the handoff prompt, now keyed on the announced change-request pair rather than the forge command's shape (`hooks/landing-nudge.sh`); HOOK-07/HOOK-07a/HOOK-07b the merge close, its report-instead-of-write cases (no match, several matches, no CLI, already closed), and the merge-time validation (`hooks/record-landed.sh`, `announced_merges`/`announced_date_ok` in `scripts/lib-url.sh`, 15 tests in `src/hooks.test.ts` driving a `tack` stub); HOOK-08 the release report (`announced_releases`, same hook); HOOK-09/HOOK-10 the announcement line shape and the untrusted-value rule (`announced_urls`/`announced_pairs`/`ANNOUNCED_URL_SHAPE` in `scripts/lib-url.sh`); HOOK-01 sends a stale wrapper to `/tack:install-tack` (`commands/install-tack.md`, `hooks/cli-freshness.sh`); HOOK-04b suppresses the nudge for `/tack:start` as well as `/start` and marks the debounce only when the nudge is emitted, so a suppressed prompt no longer silences the session (3 tests in `src/hooks.test.ts`) |
| EVENTS-01..06 (what tack announces) | 6 | All Covered | `src/announce.ts` (`announce` builds the one-line key+JSON form of EVENTS-01, `shouldAnnounce` the EVENTS-04 opt-out, `announceOnce` the EVENTS-03 once-per-session gate on a debounce marker beside the hooks' own); EVENTS-02 fires from `bindSession` in `src/cli.ts`, reached by `init`, `add`, `start` and `session`; EVENTS-05 from the `session end` branch there, reading `sessionWork` in `src/route.ts`; EVENTS-06 is the no-throw discipline in `announce.ts` (a bad key, an unencodable body, and an unwritable marker each return rather than raise). 20 tests in `src/announce.test.ts` and `src/cli.test.ts`, plus a live check of the hook-binds-then-agent-binds sequence |
| REPO-01..07 (repo db) | 7 | All Covered | `~/.tack/repos.yaml` repo database (`src/repos.ts`): REPO-02 remote normalization, REPO-06 capture from deliverable/link URLs, REPO-07 capture from `init` cwd origin; tests in `src/repos.test.ts`, `src/cli.test.ts` |
| SERVE-01..23 (document server; +SERVE-02a) | 24 | 19 Covered, 5 Partial | **SERVE-04 Partial (security-relevant):** a malformed percent-escape (`/route/%`) makes `decodeURIComponent` throw out of `handle` in `src/serve.ts`, and a 1.6-layout store makes `scanAll` throw, either one killing the server; any web page can send the first. The stats branch of `handle` answers 404 rather than 500 for a route file that will not load. **SERVE-08 Partial:** `install` in `src/service.ts` checks the wrapper before the supervisor, and `wrapperPath` is fixed to `~/.local/bin/tack`. **SERVE-14 Partial:** `markdown` uses markdown-it's default link check, so `mailto:`, `ftp://`, relative and `data:image` links render live. **SERVE-19 Partial:** where no session of a tack has a transcript, `renderRouteStats` gives its effort cells the `na` mark that also means no session drove it, with only the tooltip saying unreadable; one malformed transcript line throws out of `records` in `sessionUsage` (`src/usage.ts`), failing the whole stats document instead of marking that session. **SERVE-20 Partial:** a change request on a forge `hasStats` does not recognize is shown as not a change request or commit rather than with an error, and the GitLab commit path reads any 404, including a deleted or inaccessible project, as rewritten or never pushed; `src/forge.ts` has no tests. SERVE-02 defers a tack's own document to SERVE-17 rather than forbidding it; SERVE-04's 500 is scoped to the requested route's own document and reaches a tack path inside it (`handle`'s tackMatch branch, test in `src/serve.test.ts`); the index and group pages render what they could read and name the rest (`scanAll` + the `renderIndex` banner in `src/serve.ts`). `src/serve.ts` (`serve`, `handle`, `renderIndex`/`renderRoute`/`renderGroup`, `prefersJson`, `loopbackHost`, `sameOrigin`, `markdown`, `hyperlinkBase`) and `src/service.ts` (`install`/`uninstall`/`status`, `renderPlist`/`renderUnit`); SERVE-02a group documents list route cards with their in-flight tacks and cross-route edges, linking out rather than anchoring in place (`renderGroup`/`routeCard`); SERVE-09 OSC 8 links rendered by `formatRoute`/`formatTack` in `src/display.ts` from the base `src/cli.ts` resolves; SERVE-12/SERVE-13 the edit form and its `Origin` check; SERVE-15 carries `TACK_HOME` into the unit (`serviceHome` + `renderPlist`/`renderUnit` in `src/service.ts`) and SERVE-16 names the store it read on the toolbar home link and the empty index (`storeRoot` in `src/route.ts`, `page`/`renderIndex` in `src/serve.ts`) and SERVE-17 serves a tack on its own with its deliverable set apart from its links (`renderTack`/`landed`/`refs` and the `/route/<slug>/<tack-id>` branch in `src/serve.ts`); SERVE-18 stats documents gathered per request and filled into an empty slot (the stats branch of `handle`, `sendStats`, `statsSlot`, `routeStats` in `src/stats.ts`); SERVE-19 transcript usage (`sessionUsage` in `src/usage.ts`, `renderRouteStats`/`heatCell`/`totalsLine` in `src/serve.ts`, "from X of Y sessions" totals); SERVE-20 deliverable stats through `gh`/`glab`, renamed GitLab projects followed, and the in-memory cache lifetimes (`deliverableStats` in `src/forge.ts`, `cachedProbe` in `src/stats.ts`, tests in `src/stats.test.ts`); SERVE-21 pins in browser storage, `group:<name>` keys, and the `/pins` tiles (`groupPin`, `pinButton`, `renderPinTiles`, `tile` and the pins script in `src/serve.ts`), whose browser-side behavior no test runs; SERVE-22 repo labels at render time (`shownLabel`/`changeLink`/`ranIn` in `src/serve.ts`, `changeRefLabel` in `src/route.ts`, `labelFor`/`labelDir` in `src/repos.ts`, 3 tests in `src/serve-labels.test.ts`); SERVE-23 the `allowed_origins` list (`allowedOrigins`/`configPath` in `src/config.ts`, the CORS headers and the `OPTIONS` branch of `handle` and `originMayWrite` in `src/serve.ts`, `serviceConfigHome` in `src/service.ts`, 7 tests in `src/serve-cors.test.ts` and one in `src/service.test.ts`), with SERVE-13 reworded to admit a listed origin; 69 tests in `src/serve.test.ts`, 12 in `src/service.test.ts`. SERVE-08's launchd/systemd load-unload round trip is exercised by hand, not by the suite |
| COMPAT-01..07 (compatibility; +COMPAT-06a) | 8 | 7 Covered, 1 Partial | **COMPAT-06a Partial:** `assertNoFlatLayout` (tests in `src/route.test.ts`) guards the route store only; on a 1.6-layout store `tack sessions` and `tack repo` exit 0. The contract itself is prose in `SPEC.md`, summarized in `README.md`; the parts with a gate: COMPAT-02's closed schema (`additionalProperties: false` throughout `schema/route.schema.json` and `schema/session.schema.json`), COMPAT-05's grammar snapshot (`spec/cli-usage.txt` vs `tack --help`, asserted in `src/cli.test.ts`), COMPAT-06's archive version guard (`SCHEMA_VERSION` in `src/backup.ts`, refusal tested in `src/cli.test.ts`), COMPAT-06a's conversion rule, whose gate is the refusal a predating file gets (`validate` in `src/schema.ts`, tested in `src/schema.test.ts`). COMPAT-01/03/04 are declarations a reviewer applies, with no code path to point at |

## Open / Needs Decision

| ID | Spec says | Code does | Pending |
|---|---|---|---|
| ROUTE-05 / CLI-35 | slugs are unique across the store; `rename` fails if `<new-slug>` exists | `rename` checks one year's directory, so a duplicate slug in another year is allowed | fix the code (`routeExists`) or reword |
| SESS-03 | `started_at` is when the session first touched tack | stamped when the file is first written, at the first tack binding (SESS-01a) | reword the spec and schema description, or change the code |
| STORE-09 | only `export` fails outright on an unreadable file | `remove`, `rm`, `rename`, `move`, `merge-routes` also fail | widen the spec's exemption, or scan leniently |
| COMPAT-06a | every command that reads the store refuses the 1.6 layout | only route reads refuse it | narrow the spec, or guard the session store too |

## Audit history

### 2026-12-28 — Coverage refresh (spec-status)

STATUS.md updated: −1 ID (CLI-29a, removed with the trial recipes); 211 / 232 → 210 / 231 Covered, 18 Partial, 3 Contradicts. A scoped pass over the IDs this change touched (CLI-19, CLI-29b, HOOK-01a), not a full re-audit.

### 2026-11-15 — Coverage refresh (spec-status)

STATUS.md updated: +1 ID (HOOK-12, Covered); 210 / 231 → 211 / 232 Covered, 18 Partial, 3 Contradicts. A scoped pass over the IDs this change touched (HOOK-02, HOOK-06..10, HOOK-12), not a full re-audit. HOOK-06 had been Covered on a test suite that never fed it a large output or an unparseable body, and the hook failed both.

### 2026-10-30 — Coverage refresh (spec-status)

STATUS.md updated: +1 ID (SESSION-13, Covered); 209 / 230 → 210 / 231 Covered, 18 Partial, 3 Contradicts. A scoped pass over the IDs this change touched (SESSION-06, SESSION-08, SESSION-13), not a full re-audit.

### 2026-10-27 — Coverage refresh (spec-status)

STATUS.md updated: +1 ID (HOOK-01c, Covered); 208 / 229 → 209 / 230 Covered, 18 Partial, 3 Contradicts. A scoped pass over the IDs this change touched (HOOK-01, HOOK-01a, HOOK-01c), not a full re-audit.

### 2026-10-20 — Coverage refresh (spec-status)

STATUS.md updated: +2 IDs (SERVE-22, SERVE-23, both Covered), −1 (CLI-44, retired); 207 / 228 → 208 / 229 Covered, 18 Partial, 3 Contradicts. A scoped pass over the IDs this change touched (CLI-44, CLI-47, REPO-03, SERVE-13, SERVE-22, SERVE-23), not a full re-audit.

### 2026-10-19 — Coverage refresh (spec-status)

STATUS.md updated: +7 IDs (CLI-60, CLI-61, CLI-61a, SERVE-18..21); 203 Covered → 207 Covered, 15 → 18 Partial, 3 Contradicts. CLI-56b moved Covered → Partial after its rewording; SERVE-19 and SERVE-20 enter as Partial.

### 2026-09-29 — Coverage refresh (spec-status)

STATUS.md updated: +6 IDs (NOTE-01..05, HOOK-11); 215 Covered → 203 Covered, 15 Partial, 3 Contradicts, from a full spec-sync pass; 4 needs-decision flagged.

### 2026-09-21 — Divergences found and resolved (spec-sync)

Coverage 215/215 → 215/215: +1 ID (STORE-12), AGENT-08 retired, and the `tack context`
requirements carved out to issue #81 rather than left in the spec as a standing gap. The prior
100% did not hold — a full spec ⇄ code pass found 8 Contradicts and 7 Partial. Seven were
code defects, now fixed with tests: `rename` corrupting a route filed under an earlier year
(STORE-01b), `tack move` no-op'ing on a bare id (TACK-08, CLI-36), `--depends-on` storing a
self-qualified edge (DEPENDS-02), completion helpers reading a pre-year-partition store
(CLI-20, CLI-21d), the start nudge never suppressing on `/tack:start` (HOOK-04b),
`tack sessions` exiting zero over a file it skipped (SESS-08), and a tack path answering 404
where its route answers 500 (SERVE-04). Six were stale spec text, now true: SERVE-02,
CLI-49, CLI-21a, CLI-24, CLI-28, CLI-41. AGENT-05's example, five stale cross-references,
and the EVENTS row missing from the category table were corrected with them.

### 2026-09-21 — Coverage refresh (spec-status)

+15 IDs (SESS-01..09 with SESS-01a, CLI-59, COMPAT-06a, SERVE-15/16/17), −2 (ROUTE-10 and ROUTE-11, which
described the session records a route no longer holds; ROUTE-09 now states their
absence), coverage 203 → 215, all Covered, no needs-decision rows. SESS is a new
category: a session has no direct relationship with a route, so the copy a route
used to hold was one per route its tacks reached, free to disagree with the
others. COMPAT-06a states the conversion rule this change ships under: the
store is rewritten in place, and a file predating the rewrite is refused with a
message saying what changed.

Four rows' counts were recomputed against the spec in the same pass and had
drifted from earlier changes rather than from this one — TODO-01..05 retired
with `before`/`after` in 1.7 and its row is gone, DEPENDS is 02..07, STORE
gained 01a..b, HOOK gained 01a..b. Their statuses are as the 2026-09-02 audit
left them; only the counts were re-derived.

### 2026-09-02 — Coverage refresh (spec-status)

+7 IDs (EVENTS-01..06, CLI-58), coverage 196 → 203, all Covered, no
needs-decision rows. EVENTS is a new category: it covers tack as a publisher,
where HOOK-09/HOOK-10 cover the reader side of the same contract. EVENTS-03 and
EVENTS-04 record why the once-per-session gate sits on the announcement rather
than on the binding — HOOK-04's bind reaches no subscriber, so gating on the
first binding would publish into silence.

### 2026-09-02 — Coverage refresh (spec-status)

+6 IDs (HOOK-07, HOOK-07a, HOOK-07b, HOOK-08, HOOK-09, HOOK-10), coverage 190 →
196, all Covered, no needs-decision rows. The new IDs state the merge close
`hooks/record-landed.sh` performs and the announcement contract the hooks read;
HOOK-02, HOOK-05, HOOK-06 and the category preamble were reworded to match —
HOOK-06 had specified the `gh`/`glab` command shape that announcement matching
replaced, and HOOK-05 now enumerates the merge close alongside the writes it
already permitted. SESSION-08 reworded with the retirement of logbook: the
`end` skill's footer is `route` / `retro`, the deferred-note count having had no
supplier once that plugin went.

### 2026-08-28 — Coverage refresh (spec-status)

+1 ID, coverage 189 → 190, all Covered, no needs-decision rows. HOOK-04d states
the resolved-route line the prompt hook now emits. AGENT-01 and AGENT-02 were
reworded in place with the removal of the `tack` skill: the agent's reasoning
moved to `guides/routes.md`, which the hook reminders name by path, and the
install door moved to `/tack:install-tack` (HOOK-01).

### 2026-08-25 — Coverage refresh (spec-status)

−2 IDs, coverage 191 → 189, all Covered, no needs-decision rows. SESSION-11 and
SESSION-12 retired with the worktree reap; 1.4.0 added them, taking coverage
189 → 191 in a release with no ledger pass of its own. SESSION-01..10 re-verified
against `skills/start/SKILL.md` and `skills/end/SKILL.md`.

### 2026-08-19 — Coverage refresh (spec-status)

−5 IDs, +1, coverage 193 → 189, all Covered, no needs-decision rows. Removed
CLI-30/CLI-31/CLI-39/CLI-40 and STORE-06 with the pin feature; AGENT-03's
resolution procedure and HOOK-04 now run branch slug → project name, and
HOOK-04c states the checkout-root basename rule.

### 2026-08-18 — Coverage refresh (spec-status)

+3 IDs, coverage 190 → 193, all Covered, no needs-decision rows.
STORE-10 (the free-text length limits) and STORE-11 (checking them at the command
boundary) state constraints the schema had always enforced without the spec saying
so; CLI-57 adds `tack doctor`. STORE-09 was rewritten in place — read-everything
commands now continue past an unreadable file rather than failing on it — and
SERVE-04 and ROUTE-04 were reworded to match, no ID changes.

### 2026-08-14 — Coverage refresh (spec-status)

+26 IDs, coverage 164 → 190, all Covered, no needs-decision rows.
Four new categories for the promoted start/end skills — SESSION-01..10, BRIEF-01..04,
DURABILITY-01..04, FALLBACK-01..05 — plus HOOK-04a/04b (resolution retries until bound;
only the nudge text debounces) and HOOK-06 (the change-request-description
handoff prompt). FALLBACK-05 landed in the same pass — both skills now name the step
they dropped when an optional companion is absent.

### 2026-08-05 — Coverage refresh (spec-status)

+30 IDs, coverage 134 → 164, all Covered, no needs-decision rows. Two new
categories: SERVE-01..14 (+SERVE-02a) for the loopback document server, and
COMPAT-01..06 for the 1.0 contract. Also ROUTE-12/13/14 (slug pattern, derived
route state, `created_at` floor), STORE-09 (read-everything commands fail on the
first unreadable file), CLI-37b (GitLab `work_items`/epics/milestones), CLI-55
(top-level error handler), and CLI-56/56a/56b (`tack reconcile`).

Two notes on evidence. COMPAT-01/03/04 are declarations with no code path to
point at — reviewers apply them; COMPAT-02/05/06 do have gates and are pointed
at those. SERVE-08's launchd/systemd load-unload round trip is verified by hand
rather than by the suite, since exercising it loads a real user agent.

### 2026-08-04 — Category rename + FUT dropped

+0 IDs, no behavior change. `RTE` → `ROUTE` and `STG` → `STORE` across the spec,
this file, `CHANGELOG.md`, and code comments/tests — numeric parts unchanged, so
`RTE-11` is now `ROUTE-11`. The 2026-07-08 entry below keeps its original
prefixes: it records that rename as an event.

`FUT-01..05` (continuous git replication of `~/.tack/`) removed from the spec as
out of scope for 1.0 rather than carried as deferred; git history holds it if it
returns. The count is unaffected — FUT was never in the normative total — but the
spec no longer declares a deferred set, and the "no server, sync, or cloud"
anti-requirement drops its pointer to `FUT-01`, now stating the invariant it was
really making: core operations never require network access.

### 2026-08-04 — Coverage refresh (spec-status)

+2 IDs (STORE-07, STORE-08), coverage 132 → 134, both Covered. STORE-08 was Partial
mid-pass — `mergeRoutes` accepted a destination slug and `--group` without the
boundary check — and is Covered as of the same changeset. CLI-04, CLI-15, and
CLI-51 reworded without new IDs.

### 2026-08-01 — Coverage refresh (spec-status)

+3 IDs (CLI-53, CLI-54, CLI-54a — `tack title` / `tack describe`, issue #31), all
Covered; ROUTE-04 gained the `title`/`description` fields, CLI-14 the title in the
`tack list` text output, and CLI-52c the merge carry-over, none of which add an
ID. The pass also found CLI-14's added rationale crediting the wrong code path
for the title reaching `tack list --json` — reworded in the spec rather than
recorded as a needs-decision row, since the mismatch was in prose this changeset
introduced. The header count absorbs CLI-23a/CLI-23b, which a prior pass added to
the CLI row without updating it: 127 → 132, and the header now agrees with the
sum of the per-category counts.

### 2026-07-15 — merge-routes drift → spec (issue #8)

+5 IDs (CLI-52, CLI-52a..d). A `/sextant:spec-sync` pass found one drift item:
`tack merge-routes <new-slug> <src-slug>...` shipped without a requirement.
Captured to spec (source → spec) as **CLI-52** — create the umbrella, move every
tack from every source, delete the emptied sources — with four decompositions:
**CLI-52a** chronological destination IDs (by `done_at`, source `created_at`
fallback) with all tack metadata and route-local `depends_on` preserved
(remapped); **CLI-52b** session carry-over with tack refs remapped and
cross-source sessions unified, dropping refs orphaned by `tack remove`;
**CLI-52c** `created_at` (earliest source, or `--created-at`) and group
(`--group`, or first source) defaults; **CLI-52d** the external route-level
`depends_on` guard with the `--break-deps` repoint. All Covered by `mergeRoutes`
(`src/route.ts`), the `merge-routes` dispatch (`src/cli.ts`), and 14 tests in
`src/route.test.ts`. No contradictions or other drift. Count moves 122 → 127.

### 2026-07-11 — spec-sync reconciliation (conflicts → code)

+1 ID (CLI-51). A `/sextant:spec-sync` pass found the spec 117/121 against a
literal reading; all four gaps are now closed by aligning the **spec** to the
shipping code (the user's "source wins" call) plus one skill completion:

- **Tack-ID reuse — CLI-25/CLI-28/CLI-36a ⇄ TACK-05.** The three commands
  promised a removed/merged/moved tack's id "shall not be reused," but
  `nextTackNumber` (`src/route.ts`) is `max(existing)+1` per TACK-05, so
  removing the highest-numbered tack frees its id for the next `tack add`. The
  non-reuse language was struck from all three; they now state the id is
  reusable when it was the highest-numbered. No code change.
- **ROUTE-06 ⇄ CLI-50.** ROUTE-06's "always bump `updated_at` on write" contradicted
  `import --replace`'s verbatim restore (`writeRoute`, `src/route.ts`). ROUTE-06
  gained a verbatim-restore exception.
- **CLI-51 (`tack group`) drift → spec.** The shipping `tack group <slug>
  [<group>] [--clear]` show/set/clear-group command had no requirement; added as
  CLI-51 (`src/cli.ts` group case, `setGroup`/`clearGroup` in `src/route.ts`).
- **AGENT-04 skill gap.** `skills/tack/SKILL.md` resolution step 5 pinned a
  not-yet-created slug on the "start a new route" pick; it now runs `tack init`
  + first `tack add` before pinning, per AGENT-04.

Two doc corrections outside the count: the public root `SPEC.md` category table
carried the pre-2026-07-08 prefixes (`RT`/`TK`/…) and omitted REPO — refreshed
to `RTE`/`TACK`/…/`REPO`; and SKILL.md's `tack rename` line dropped its
inaccurate "+ pins" claim (`rename()` does not touch `~/.tack/pins.yaml`).

### 2026-07-09 — deliverable rm + add --link (0.27.0)

+1 ID (CLI-08a). **CLI-08a** adds `tack deliverable rm <slug> <tack-id>
[--to-link]`, the inverse of CLI-08: it clears the deliverable by default, or
relocates it into `links` (preserving label + URL) with `--to-link`. The
clear-then-relocate is one operation on the tack, so the URL is never
momentarily absent — sidestepping `addLink`'s dedupe no-op — and the relocation
is skipped when the URL is already a link; removing from a tack with no
deliverable fails with a clear message. **CLI-04** gained a repeatable `--link
"label,url"` flag (split on the first comma, comma-less rejected) that attaches
links on creation, deduped against the deliverable and one another in
`addTack` — an extension of an existing ID. Covered by `src/route.ts`
(`removeDeliverable`, `addTack` links), `src/cli.ts`, and new tests in
`src/route.test.ts` and `src/cli.test.ts` (13 added). Also swept the grammar
through `--help`, zsh completions, `docs/cli.md`, and `skills/tack/SKILL.md`.

### 2026-07-08 — Category prefix rename + session/URL capture (0.25.0, 0.26.0)

+0 IDs. **Rename:** category prefixes expanded to natural mnemonic codes
(RT→RTE, TK→TACK, DV→DEL, TD→TODO, DP→DEP, LK→LINK, ST→STG, CL→CLI, AG→AGT,
HK→HOOK, RP→REPO; FUT unchanged) across `spec/v1/SPEC.md`, this file,
`CHANGELOG.md`, and code comments/tests — numeric parts unchanged, no behavior
touched. **Behaviors** (all extend existing IDs): `tack init`/`add` now record
the current Claude session on the route route-level when `CLAUDE_CODE_SESSION_ID`
is set (CLI-02/CLI-04), so session capture no longer depends on `tack start` or
the agent. `tack export` writes uncompressed JSON to stdout by default, with
`--out-file` redirecting to a file and `--compress` gzipping (CLI-49); `import`
detects gzip vs. plain JSON by content (CLI-50). The URL hooks now check
`tack find` before nudging — an already-tracked URL stays silent, an untracked
one nudges to create the mapping (HOOK-02/HOOK-03, shared `scripts/lib-url.sh`) —
and the `UserPromptSubmit` hook records the session on a resolved route
(HOOK-04). HOOK-05 reworded to permit the hook's deterministic reads/route-level
write. `src/cli.ts`, `hooks/*.sh`, `src/cli.test.ts`.

### 2026-07-07 — Export / import backup (CLI-49, CLI-50)

+2 IDs. `tack export` bundles all routes, the repo database, and pins into a
single gzip-compressed JSON document with a top-level `schemaVersion` (1).
`tack import` reads it back, refusing a newer schema version. `--replace`
restores wholesale; `--merge` (default) creates absent routes and appends only
tacks whose identity (deliverable URL, else summary + `done_at`) isn't already
present, assigning fresh ids, remapping `depends_on`, and reporting every
reassignment; it unions repo names but ignores machine-specific `locals` and
pins. `--dry-run` previews without writing. `src/backup.ts` (`buildArchive`,
`parseArchive`, `applyImport`), `src/cli.ts`, tests in `src/cli.test.ts`.

### 2026-06-27 — Duplicate-URL warning (CLI-48)

+1 ID (CLI-48, issue #10). Attaching a URL as a deliverable or link now scans
the other tacks for the same exact URL — reusing `find()`'s match rule
([CLI-23]) via `findCollisions` — and warns to stderr when it already lives
elsewhere, naming each route/tack. The mutated tack is excluded so an
idempotent re-attach stays quiet; the attach still completes and exits zero.
`src/route.ts` `findCollisions`, `src/cli.ts` `warnUrlCollision`, tests in
`src/cli.test.ts`.

### 2026-06-24 — Repo database (REPO category)

+13 IDs (REPO-01..07, CLI-42..47). A standalone index at `~/.tack/repos.yaml` maps
the names a repo is known by to its remote, keyed by the remote normalized to
scheme-less `host/path` form (REPO-02) so the HTTPS and SSH forms of one remote
collapse to a single entry. Captured best-effort as tack observes work:
recording a deliverable/link URL that parses as a forge change reference upserts
the repo (REPO-06), and `tack init` reads the cwd's `origin` remote to
record a local checkout (REPO-07). `tack repo <partial>` (CLI-42) matches a partial
against every repo's `names` and returns the HTTPS remote; `tack repo` lists
(CLI-43); `alias` adds a custom name (CLI-44); `prune` drops stale locals while
retaining URL-only entries (CLI-45); `rebuild` backfills the database from every
forge URL across routes plus the checkouts it finds under `~/src` (CLI-47); `rm`
removes an entry (CLI-46). The database
is internal derived state like pins — no published JSON Schema (REPO-05). Covered
by `src/repos.ts`, `src/cli.ts`, `src/display.ts`, `src/completions.ts`; tested
in `src/repos.test.ts` and `src/cli.test.ts`.

### 2026-06-23 — Coverage refresh (spec-status)

**CLI-38** extended to cover subcommand-level `--help` / `-h` (`tack session
--help`, `tack pins --help`, …): the flag now prints usage and exits zero
after any subcommand rather than throwing on strictly-parsed subcommands or
being silently ignored by manually-parsed ones. No new ID; count holds at 104.

### 2026-06-15 — 0.18.0 (session→tack link)

+2 IDs (ROUTE-11, AGENT-11). **ROUTE-11** adds the optional `tacks` array to each session
entry — the bare route-scoped tack IDs a session is driving, in touch order
(last = current focus). This narrows the existing session→route record (ROUTE-09)
to the specific tack(s) a session works, so a fleet view keyed on the Claude
session id can resolve which tack a live session is on. **CLI-17** gains
`--tack <tack-id>`, which appends the tack to the session entry (move-to-end on
re-bind, validated against the route). **AGENT-11** has the skill establish the
link as early as possible: a work-tracker URL in scope at session start is run
through `tack find`; a match binds the session to the existing tack, no match
means emerging work (create + bind). Existing-vs-emerging is derived from the
bound tack's own state, not stored. Covered by new tests in `src/route.test.ts`
(`recordSession` binding cases) and `src/cli.test.ts` (`tack session --tack`).

### 2026-06-15 — 0.17.0 (issue #11)

+2 IDs (TACK-08, CLI-37a). **TACK-08** documents that every tack-id argument accepts
both the bare `<N>` and prefixed `t<N>` form, normalized at the lookup boundary
(`normalizeTackId` in `src/route.ts`, applied in `findTack` and the
`depends_on` / `depends add` / `depends rm` paths). **CLI-08** gains the url-only
shorthand (`tack deliverable <slug> <tack-id> <url>`), auto-deriving the label;
**CLI-04**/**CLI-08** now reference the recognition rules in CLI-37. **CLI-37a**
adds commit-URL recognition for label derivation (`<repo>@<sha7>`), scoped out
of done-promotion and the hook scanners. All covered by new tests in
`src/route.test.ts` and `src/cli.test.ts`.

### 2026-06-05 — 0.16.1 patch (issues #12, #17)

+1 ID (CLI-41, group-scoped subcommand errors). CLI-28 (`tack merge`) reworded:
the source tack is now **removed**, not soft-dropped to status `dropped` —
fixing the duplicate-deliverable shadow (issue #12). CLI-41 documents the
group-scoped stderr errors for malformed `status set` / `todo` / `link` /
`depends` invocations (issue #17); both covered by new tests in
`src/route.test.ts` and `src/cli.test.ts`.

### 2026-06-02 — Coverage refresh (spec-status)

+3 IDs (CLI-38 help/usage semantics, CLI-39/CLI-40 pins list + prune), all
Covered; STORE-06 storage relocated to `~/.tack/pins.yaml`; inventory recounted
to 99 normative by including the lettered decompositions (CLI-19a, CLI-21a..d,
CLI-36a..d) as individual requirements — prior audits held the headline at 87
by counting decompositions as part of their parent.

### 2026-05-31 — Coverage refresh + spec alignment

Reconciled STATUS.md against the current spec inventory (87 normative + 5
deferred). Rebuilt the category table to include requirements added since the
prior audit: the HOOK category (HOOK-01..05), CLI-30..36, CLI-17/CLI-18, CLI-19a,
AGENT-10, STORE-06, and ROUTE-09/ROUTE-10.

Took the spec-alignment direction on the two gaps and brought both to
**Covered** without touching code:

- **[AGENT-02]** Reworded to drop the unenforceable "without blocking the user
  prompt" clause; it now states the skill loads all active routes when a
  session begins. (A `SessionStart`-hook prefetch remains deferred feature
  work, not a spec guarantee.)
- **[HOOK-04]** Reworded to match `hooks/session-nudge.sh`: the hook checks
  AGENT-03 step 1 (pin at cwd) and step 3 (branch-slug route), existence-only,
  without verifying open-tack state. Dropped the "steps 1–4" claim.

Also resolved the standing forge-support backlog item and applied EARS polish:

- Added **[CLI-37]** documenting GitHub and GitLab as the supported forges for
  PR/MR/issue URL detection (verified against `src/route.ts:453-462`,
  `hooks/capture-urls.sh:18`, `hooks/session-nudge.sh:22`). Cross-referenced
  from CLI-13, HOOK-02, and HOOK-03.
- Reworded **[TODO-01]** from descriptive to shall form.
- Decomposed **[CLI-21]** (tree) into CLI-21a..d (path grammar, glob semantics,
  depth defaults, tab completion) and **[CLI-36]** (move) into CLI-36a..d (ID
  assignment/metadata, cross-boundary refusal, `--include-dependents` closure,
  precondition failures).

The source-verified normative count stays at 87 — the new sub-IDs are additive
decompositions of existing requirements, not new behaviors.

### 2026-05-18 — CL escape-hatch / dependency commands

Added CLI-32..35 and tightened CLI-07 error guidance (issue #1) to point users at
`tack depends rm` (CLI-33) and `tack status set` (CLI-34) when a dependency guard
fires.

### 2026-05-08 — First audit

Coverage was 62/70 (89%) before this session's edits. All 8 partial items
were spec/wording issues. Two were also user-facing breakages (the skill
referenced `--tangent`, an unimplemented flag; `tack recent --since` silently
swallowed bad input).

- **Spec edits applied (`spec/v1/SPEC.md`)**
  - Added `[CLI-27]` `tack edit` (was shipping undocumented).
  - Added `[CLI-28]` `tack merge` (was shipping undocumented; semantics
    verified against `mergeTacks` in `src/route.ts:330` — when both tacks
    have a deliverable, the source's is dropped).
  - Added `[CLI-29]` `tack --version` / `-v`.
  - Tightened `[TACK-04]` to acknowledge that the CLI persists status before
    surfacing pending after-items; gating is the caller's responsibility.
  - Tightened `[AGENT-02]` ("background" → "without blocking the user prompt").
  - Tightened `[AGENT-03]` to reflect the actual implementation
    (`UserPromptSubmit` hook + branch-slug heuristic), not the
    URL-inference language that never shipped.

- **Doc edits (`docs/spec.md`)**
  - Updated headline count (70 → 73) and CL row (`CLI-01..16` →
    `CLI-01..29 (plus CLI-19a)`).

- **Skill edits (`skills/tack/SKILL.md`)**
  - Replaced `tack init <slug> --tangent` with `tack init <slug> --group
    tangent` (two occurrences). Agents following the skill no longer hit
    "Unknown option: --tangent" at runtime.

- **Code edits (`src/route.ts`)**
  - `recent()` now throws on invalid `--since` input rather than silently
    filtering everything out.

- **Backlog (advisory; not addressed this pass)**
  - Forge support: PR/MR detection regex (`route.ts:453-462`,
    `hooks/*.sh`) is GitHub + GitLab only. Self-hosted Bitbucket / Azure
    DevOps / Gitea are silently treated as "not a PR/MR." (Resolved
    2026-05-31 by documenting the supported forges in CLI-37 rather than
    generalizing the pattern.)
  - Slug pattern enforcement: today validation happens at YAML schema
    write/load, not at the CLI entry. A user passing `tack init MyRoute`
    fails at save() rather than at the `init` command boundary.
  - `tack rm` (no `--force`) exits with code 1, which can break CI scripts
    that expect 0 for "no-op confirm." Spec passes literally; behavior is
    user-hostile.
  - Filename-vs-slug consistency: `route.ts:39-54` doesn't verify that the
    file's internal `slug` matches its filename. A hand-edited mismatch
    will load successfully and later save to the filename, silently
    renaming.
  - EARS conformance polish for the "list of fields" requirements (ROUTE-03,
    ROUTE-04, ROUTE-09, ROUTE-10, TACK-01, TACK-02, TODO-02, DELIVER-02, LINKS-01). These remain
    acceptable Ubiquitous form. (TODO-01 reworded to shall form and CLI-21
    decomposed into sub-requirements on 2026-05-31.)

## How to use this file

When you implement a new requirement, change the row's status and add an
evidence pointer. When an audit reveals drift, update the row to **Partial**
or **Contradicts** with a one-line note.
