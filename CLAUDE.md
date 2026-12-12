# Agentic HQ

Agentic HQ is a local mission control for AI coding agents: one page on 127.0.0.1 with widgets, a skills
deck, routines, an artifact ring and a Second Brain map of the workspace. Plain Node server, no build step,
vanilla HTML, CSS and JS. MIT, public. `README.md` has the overview, install steps and the security model.

## Parts

- `server.js`: the HQ server (no dependencies). It also starts the Second Brain engine in `engine/`.
- `os.html`, `index.html`, `assets/`, `brain/`, `views/`, `radar.html`, `widgets.html`: the pages.
- `lib/`: server modules. `refresh/`: builds map data. `tools/`: doctor, watchdog, backups, ingest readers.
- `config/`, `os-config.json`: example settings. `demo/`: made-up fixtures. `test/`, `tests/`: suites.

## Commands

- Run: `node server.js` (http://localhost:50000). Demo: `npm run demo` (http://localhost:50170).
- Tests: `npm test` (Node 22 or newer). Read-only health check: `node tools/hq-doctor.mjs`

## Rules for every change

1. **Local only.** Both servers listen on 127.0.0.1 and need a local Host header. A POST needs a local
   Origin or none; Origin `null` is refused unless `allowNullOrigin` is on, and then only for
   `/api/apply-comments`. JSON actions need a JSON content type; bodies over 1 MB are refused. Only
   `/api/apply-comments` and `/api/run-status` get CORS, and only for a local Origin.
2. **Ring pages stay sandboxed.** `/artifacts/` is served with the sandbox CSP and no `allow-same-origin`.
   The review bar reaches HQ only through `assets/review-confirm.html` and the per-start nonce.
3. **Only page files are served.** `config/`, `snapshots/`, `engine/`, `refresh/`, `os-runs/`,
   `os-config.json` and `data/` never are, and paths must resolve inside their folder. The file viewer
   reads only text under 500 KB inside the workspace root, never secret-looking names.
4. **Deck cards run only on a click or a routine.** Prompts go on stdin or as a short allowed-character
   argument; model and effort come from the allowed lists. `/api/open` opens no program files, no shell.
5. **Demo mode touches nothing real.** With `HQ_DEMO=1` the feeds answer from `demo/fixtures/` and every
   POST is refused. `tools/demo.mjs` copies the kit to a sandbox without private files or add-ons.
6. **No personal data in the repo.** No real names, emails, user names, machine paths, keys or tokens in
   code, config, fixtures, screenshots or docs. Tests and the demo use made-up people and paths such as
   `C:\Users\sam`. `HQ_TOKEN` and API keys are never printed or logged; secret files stay in `.gitignore`.
7. **Redaction holds.** `tools/ingest/redact.mjs` strips keys, Bearer values, assignments, emails and phone
   numbers, and `tests/ingest-redact.test.mjs` proves it. Don't loosen a rule without a test.
8. **Outside calls only in parts the user turns on** (calendar, email, AI Radar, the `claude-api` runner,
   the Admin key meters, `hq-context.mjs --ai`). The `claude-api` runner defaults to `claude-opus-5-5` in
   `server.js` and `tools/claude-api-task.mjs`; keep the two in step.
9. **No server dependencies, licences kept.** `googleapis` is only for the Gmail and Calendar tools. Keep
   the original notice in `LICENSE` and list bundled files in `THIRD_PARTY_NOTICES.md`.

## Working rules

- Never commit to `main` directly. One topic per branch and pull request.
- A change in behaviour comes with a test that fails without it. Files `.gitignore` lists stay out.

## Reviewing a pull request

- Check the change against the rules above first, then look for bugs. Name the rule, file and line.
- Flag a behaviour change with no test, a new route without the Host and Origin checks, and any real
  name, path or key in fixtures, screenshots or docs.
- Skip style and naming, and problems that were there before the pull request.
