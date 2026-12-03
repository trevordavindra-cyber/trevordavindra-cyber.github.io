# ORRERY

A clock-driven AI command center: one master tick scheduler drives every
task, all state lives in an append-only journal, one role-swapping worker
does the agent work, and the interface is a command grammar (verbs), not
panels. Runs entirely on GitHub Pages with zero server configuration.
Implements the ORRERY specification (Experiment 004) without changing
its architecture.

## Architecture map

| Piece | File | What it does |
|---|---|---|
| Tick scheduler | `core/clock.js` | 250ms tick, priority queue, 6ms slice budget, real demotion after 2 overruns |
| Journal | `core/journal.js` | append-only oplog in IndexedDB, derived snapshot every 50 ops, dual-slot with checksum, verify-then-swap on load |
| Capability tokens | `core/caps.js` | per-module tokens: verbs + network scopes, enforced before anything runs |
| Bridge | `core/bridge.js` | relay queue (45s min gap, jittered retries), offline parking with replay, hosts and respawns the actor worker |
| Actor worker | `actors/actor.worker.js` + `actors/roles.js` | one stateless worker that swaps between scanner / analyst / reporter roles |
| Command grammar | `verbs/*.js` | registry, parser, executor, and the verbs: help, status, scan, brief, deploy, halt, boot, log, forget, selftest |
| Interface | `ui/*.js` + `styles/orrery.css` | palette (bottom bar), snapshot-rendered views (Log / Agents / Status), canvas HUD ring, safe-area iPhone layout |
| Shell | `index.html`, `sw.js`, `manifest.json`, `icon.svg` | offline-capable PWA shell |

## Decisions not fixed by the spec (adopted here)

- No bootstrapper in the spec: added `ui/boot.js` (wires clock, journal,
  caps, bridge, verbs, UI; registers the service worker).
- Relay endpoint and model were unspecified: pinned to
  `https://text.pollinations.ai/openai`, model `openai-fast`, minimum
  45-second gap (the free tier's real limit).
- Checksum algorithm unspecified: djb2, 32-bit, stored as base-36.
- `deploy` semantics were unspecified: implemented as a real
  reachability check of a URL. Browser policy makes cross-origin bodies
  opaque, so it reports "answered" vs "unreachable" and nothing more.
- Added `selftest` (pure-core test suite), `log`, `help`, `status`,
  `boot` verbs; the four spec verbs (scan, brief, deploy, halt) are all
  real.
- Clock pauses while the tab is hidden (battery); `halt` is the explicit
  kill switch, `boot` restarts.

## Run locally

Any static file server from this directory, e.g.:

```
python3 -m http.server 8080
```

then open `http://localhost:8080/`. IndexedDB and workers work on
localhost; the service worker needs https or localhost.

## Testing instructions

1. Open the app, type `selftest` in the palette. It runs 15 assertions
   over the pure cores (capability enforcement, checksum stability,
   journal replay, parser, registry) and prints PASS/FAIL per line.
   All 15 passing is the baseline; anything FAIL is a real defect.
2. `status` shows clock stats (ticks, overruns, demotions), worker
   state, relay queue depth and journal persistence mode.
3. `scan example.com` dispatches the Scanner agent; the report lands in
   the Log tab within ~45-90 seconds (relay gap). `brief` summarizes the
   journal with the Reporter agent.
4. `deploy <url>` returns reachability of any http(s) URL into the log.
5. `halt` then `boot` proves the kill switch and restart.
6. `forget confirm` wipes the journal (it refuses without "confirm").
7. Offline test: load once online, turn on airplane mode, run
   `scan offline test` - it parks, then replays when you reconnect.
8. Persistence test: run a few commands, reload the page - the Log tab
   still shows them (snapshot + oplog replay).

Note on honesty: the pure cores are unit-checked by `selftest`, and the
syntax of every file was machine-checked at build time. The UI has NOT
been exercised on a real iPhone by the author; treat first-run behavior
on device as the thing to verify.

## Deploy to GitHub Pages

1. Copy the whole `orrery/` directory into your user site repo
   (`<user>.github.io`) at path `orrery/`.
2. Push. Wait for Pages to publish (~1-3 minutes).
3. Open `https://<user>.github.io/orrery/`. First load registers the
   service worker; after that the shell works offline.
4. Each future release should ship to a NEW path (e.g. `orrery2/`) per
   the fleet fresh-path rule, with the service worker version bumped
   (`orrery-v2`).

## Known limitations

- No backend: nothing here can run a server, database or vector store.
  The free relay is the only external service; a 402 FREE_LIMIT reply
  surfaces as a scan/brief error in the journal.
- `deploy` checks are opaque (browser policy): reachable vs not, no
  status codes.
- The journal is capped (240 log entries, 60 command history); older
  entries roll off. The oplog itself is compacted by snapshots, not
  pruned, so storage grows slowly with heavy use.
- Voice/Siri, push notifications and background agents are out of scope
  on a static host.
- iOS PWA quirks: the service worker cache is best-effort on first
  install; add-to-home-screen before judging offline behavior.
- No automated CI: tests are the in-app `selftest` verb.
