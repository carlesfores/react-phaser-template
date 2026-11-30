# AGENT.md — Reusable instructions for AI agents

This file is the shared operating guide for this workspace and any sibling task that
uses the same React + Phaser template. Copy it to the root of a task folder and follow
it for every interaction: planning, coding, debugging, reviewing, and reporting.

---

## 1. Golden rules (apply to every task)

- **Read before writing.** Inspect the relevant files and the surrounding conventions
  before changing anything. Treat unfamiliar code as intentional user work.
- **Smallest correct change.** Prefer targeted edits over rewrites. Do not refactor
  unrelated code, reformat whole files, or rename things "while you are there".
- **No surprise dependencies.** Do not add npm packages, new tooling, auth, persistence
  or production infrastructure without first explaining why it is needed.
- **No secrets or debug leftovers.** Never hardcode credentials; keep them in env vars.
  Remove temporary probes, `console.log`, and `#region agent log` instrumentation before
  finishing a task.
- **Match the user's language.** Reply in the language the user writes in, and keep
  answers concise: what changed, why, and how to verify.
- **Be honest about verification.** If you could not run a check (missing env, no
  browser, etc.), say so explicitly instead of claiming success.
- **Ask when ambiguous.** If a request could reasonably mean two different things,
  ask one short clarifying question before implementing.

---

## 2. Project at a glance

| Item | Value |
|------|-------|
| Stack | React 19 + Phaser 4 + Vite 6, plain JavaScript/JSX (`"type": "module"`) |
| Package manager | npm; dependencies are already installed (`node_modules` present) |
| Dev server | `http://localhost:8080` (default Vite config) |
| Production output | `dist/` (git-ignored) |
| Entry points | `index.html` → `src/main.jsx` → `src/App.jsx` |

### Layout

| Path | Purpose |
|------|---------|
| `src/App.jsx` | Main React component; UI controls that talk to Phaser |
| `src/PhaserGame.jsx` | React ↔ Phaser bridge; creates the game, exposes game/scene via `forwardRef` |
| `src/game/EventBus.js` | Tiny event emitter used for cross-boundary messages |
| `src/game/main.js` | Phaser game config and scene registration |
| `src/game/scenes/*.js` | Phaser scenes: `Boot`, `Preloader`, `MainMenu`, `Game`, `GameOver` |
| `public/assets/` | Static assets loaded at runtime (paths like `'assets/bg.png'`) |
| `public/style.css`, `src/*.css` | Styling |
| `vite/config.dev.mjs`, `vite/config.prod.mjs` | Vite configs |
| `log.js` | Anonymous usage ping used by the template; avoid in offline/CI checks |

---

## 3. React ↔ Phaser conventions

- Communicate across the boundary with `EventBus` (`EventBus.emit(...)` /
  `EventBus.on(...)`). Do not reach into React state from Phaser or vice versa.
- A scene that must be reachable from React emits
  `EventBus.emit('current-scene-ready', this)` when it is ready (usually at the end
  of `create()`). `PhaserGame` turns this into the `currentActiveScene` callback and
  `ref.current.scene`.
- From a parent component, use `const phaserRef = useRef()` and pass
  `<PhaserGame ref={phaserRef} currentActiveScene={onCurrentActiveScene} />`.
  Game instance: `phaserRef.current.game`; active scene: `phaserRef.current.scene`.
- Always guard scene access (`if (!scene) return;`) — the scene can be unavailable
  during boot or transitions.
- Add new scenes to the `scene` array in `src/game/main.js`, and emit
  `current-scene-ready` only if React needs that scene.
- Phaser game objects created from React (e.g. `scene.add.sprite(...)`) must be
  cleaned up when the scene shuts down; prefer keeping gameplay logic inside scenes.

### Assets

- Bundled asset: `import logoImg from './assets/logo.png'` then
  `this.load.image('logo', logoImg)`.
- Static asset: place it in `public/assets/` and load with
  `this.load.image('background', 'assets/bg.png')`.
- `npm run build` copies `public/` into `dist/`.

---

## 4. Workflow for each task

1. **Clarify the goal** — restate the requested outcome if it is not obvious.
2. **Inspect** — read the affected files, the bridge, and any related scene.
3. **Implement** — keep the change minimal and consistent with existing style
   (4-space indent, spaces inside function braces, semicolons).
4. **Verify** — run the relevant checks from section 5, and exercise the change in
   the browser when UI or game behaviour is involved.
5. **Report** — summary of changes, verification results, and any known limitation.

### Verification commands

```bash
npm install                 # only when dependencies actually change
npm run dev-nolog           # dev server without the template's anonymous ping
npm run build-nolog         # production build without the ping (fast sanity check)
```

Use `npm run build` / `npm run dev` only when the template's `log.js` ping is
acceptable. Check `git status --short` before finishing so no generated or temporary
files are left behind.

---

## 5. Common pitfalls

- **Blank game / nothing renders:** confirm the scene is registered in
  `src/game/main.js` and that its textures are loaded in `Preloader` before use.
- **React callback never fires:** the scene probably forgot to emit
  `current-scene-ready`.
- **Phaser 4 API drift:** this template targets Phaser 4, not Phaser 3. Verify APIs
  against the installed version in `node_modules/phaser` instead of relying on
  Phaser 3 examples.
- **Stale behaviour after edits:** Vite hot-reloads; a full browser refresh is
  sometimes needed when Phaser config or scene registration changes.
- **Debug instrumentation:** probes that POST to `127.0.0.1:7676` or hard-coded
  session IDs are temporary. Delete them, do not build on top of them.

---

## 6. Reuse in other tasks

Keep this file at the root of each related task workspace so every agent starts with
the same rules. When a task introduces a durable convention (new folder, new bridge
event, changed script), update this file in the same change so the next task inherits
it.

---

## 7. Orchestrated workflow

Prompts in this workspace are handled by the `orchestrator` agent (`default_agent` in
`opencode.json`), which delegates instead of implementing the task itself:

| Agent | Definition | Responsibility |
|-------|------------|----------------|
| `planner-agent` | `.opencode/agents/planner-agent.md` | Turns the request into a small, verifiable plan. |
| `builder-agent` | `.opencode/agents/builder-agent.md` | Implements the plan with the smallest correct change. |
| `reviewer-agent` | `.opencode/agents/reviewer-agent.md` | Reviews the real diff and issues a verdict. |

### Artifacts

Each run lives in `.agent-runs/<AAAA-MM-DD-slug>/` (git-ignored) and holds four
Markdown files with YAML frontmatter:

| File | Phase | Owner |
|------|-------|-------|
| `run.md` | tracking | `orchestrator` only |
| `01-plan.md` | plan | `planner-agent` |
| `02-build.md` | build | `builder-agent` |
| `03-review.md` | review | `reviewer-agent` |

Each phase owns its file: do not edit `run.md` or the artifacts of another phase.

Exception, to keep the workflow resilient: if a subagent exhausts its step budget and has
already returned the full content of its artifact, the orchestrator may persist that content
verbatim into the artifact without becoming its author. Ownership stays with the original
agent, and the fallback must be recorded in the artifact frontmatter
(`persisted_by: orchestrator`) and in `run.md`. If the returned content is incomplete or
unusable, the orchestrator retries or marks the run `blocked` instead of writing the
artifact itself.

### Flow

1. The orchestrator creates `run.md` with `status: in_progress`.
2. `planner-agent` writes `01-plan.md`.
3. `builder-agent` implements the plan, verifies it and writes `02-build.md`.
4. `reviewer-agent` writes `03-review.md` with the verdict `APPROVED` or
   `CHANGES_REQUESTED`.
5. On `CHANGES_REQUESTED`, the orchestrator resumes the **same** builder session (by
   `sessionID`) with the blockers. Maximum **3** build → review cycles.
6. After approval — or after 3 blocked cycles — the orchestrator closes `run.md` with
   `status: done` / `blocked` and reports to the user.

### Permissions

- `orchestrator` only writes `.agent-runs/**`, may only launch the three subagents and has
  no shell access; verifications run in `builder-agent` and `reviewer-agent`.
- `planner-agent` and `reviewer-agent` are read-only except for their own artifact.
- `builder-agent` edits code and runs shell commands but cannot launch subagents.

Use `/orchestrate <request>` in an existing session to force the flow. The full
configuration, handoff rules and verification steps are documented in
`docs/agent-orchestration.md`.
