# AGENTS.md

React 19 + Phaser 4 + Vite 6 template in plain JavaScript/JSX (ESM). No TypeScript, tests, or formatter.

## Commands

- Use `npm run dev-nolog` (server on `http://localhost:8080`) and `npm run build-nolog` (outputs `dist/`). `dev`/`build` also spawn `node log.js`, which makes an outbound HTTPS ping to `gryzor.co` and is not needed for verification.
- There is no test runner, typecheck, or lint script. `npx eslint .` currently crashes: `eslint.config.js` references `reactHooks.configs.flat.recommended`, which does not exist in the installed `eslint-plugin-react-hooks@5.2.0` (its flat preset is `recommended-latest`). `.eslintrc.cjs` is legacy and unused by ESLint 9. `npm run build-nolog` is the only working automated check.
- npm scripts target `vite/config.dev.mjs` and `vite/config.prod.mjs` (both set `base: './'`, prod minifies with terser and splits Phaser into its own chunk). The root `vite.config.js` is not referenced by any script.

## Layout and entrypoints

- Boot flow: `index.html` → `src/main.jsx` → `src/App.jsx` → `src/features/game/Game.jsx` → `src/features/game/main.js`.
- `src/features/game/Game.jsx` is the React↔Phaser bridge (named export `Game`, wrapped in `forwardRef`). The README still describes the old `src/PhaserGame.jsx` and `src/game/` paths; trust the current `src/features/game/` layout.
- `src/features/game/main.js` holds the Phaser config and scene list `[Boot, Preloader, MainMenu, Game, GameOver]`. Register any new scene there.
- `Game.jsx` creates the game inside `useLayoutEffect` with a ref guard and destroys it in cleanup. This is required because `src/main.jsx` wraps the app in `React.StrictMode` (double-invoked effects); do not move game creation to `useEffect` or render.
- CSS is loaded from `public/style.css` via `index.html`; `src/index.css` and `src/App.css` are empty. Static assets live in `public/assets/`. `Boot` loads `background` (`assets/bg.png`) before the preloader exists; `Preloader` calls `this.load.setPath("assets")` before loading `logo` and `star` — add preloader assets there.

## React ↔ Phaser

- Cross-boundary communication uses the shared `EventBus` (`Phaser.Events.EventEmitter`) in `src/features/game/utils/EventBus.js`.
- Events in use:
  - `current-scene-ready` — emitted by each scene at the end of `create()`; `Game.jsx` forwards it to the `currentActiveScene` prop and `ref.current.scene`.
  - `viewport-resize` — emitted by the bridge with `{ width, height, mobile }` on READY and scale resize; `App.jsx` subscribes and must unsubscribe on cleanup.
- React calls scene methods through the ref, e.g. `phaserRef.current.scene.changeScene()`. Always guard against `scene` being `null` during boot/transitions.

## Responsive layout

- `src/features/game/utils/layout.js` is the source of truth for sizing: logical 1024×768; desktop uses `FIT` clamped to 800×600; mobile (`(pointer: coarse) and (max-width: 1024px)`) uses `RESIZE` to fill the viewport. `applyLayout` switches modes at runtime when the media query changes.
- Scenes lay out with `getView`, `fitBackground`, and `onViewResize` from `utils/responsive.js`. `onViewResize` removes its scale listener on scene `SHUTDOWN`; use it for new scenes instead of registering raw `scale.on` listeners.
- Do not set canvas width/height in CSS; Phaser manages its inline styles and input scaling.
- `#react-ui` is a fixed overlay with `pointer-events: none`; interactive children need `pointer-events: auto` (currently `.ui-panel`, `button`, `[role="dialog"]`).

## Conventions

- Indentation is inconsistent: `src/features/game/` files use 4 spaces, `App.jsx`/`Box.jsx` use 2. Match the file you edit; don't reformat unrelated code.
- `opencode.json` sets `default_agent: "manager"` and loads this file via `instructions`. Agents live in `.opencode/agents/`: `manager` (primary) orchestrates the subagents `planner`, `developer`, and `reviewer`; the flow writes specs to `specs/NN-slug/{spec.md,task.md}`.
