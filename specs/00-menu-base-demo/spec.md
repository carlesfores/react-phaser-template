# Spec: Plantilla base con menú de demostración

## Contexto

El proyecto es una plantilla React 19 + Phaser 4 + Vite 6 en JavaScript/JSX (ESM). El flujo actual de arranque es `Boot → Preloader → MainMenu → Game → GameOver`, e incluye una UI de demostración en React (`App.jsx` con panel de información del viewport y botón "Change Scene") y escenas de ejemplo (`Game`, `GameOver`) con lógica de cambio de escena mediante `changeScene()` y `moveLogo()`.

Se quiere refactorizar la lógica del juego utilizando las skills de Phaser 4 instaladas para obtener una plantilla base limpia que llegue hasta la escena `MainMenu`: un menú principal con título y dos opciones seleccionables ("Jugar" y "Opciones") en modo demostración, operable con teclado, ratón y pantalla táctil.

## Objetivo

Dejar la plantilla con el flujo `Boot → Preloader → MainMenu`, sin las escenas `Game`/`GameOver` ni la UI de demostración en React, y con una escena `MainMenu` refactorizada que muestre un título, dos opciones seleccionables con resaltado visual y un texto de estado de demostración al confirmar, usando los assets existentes (`bg.png`, `logo.png`).

## Requisitos

1. **Flujo de escenas reducido**
   - El flujo de arranque debe ser únicamente `Boot → Preloader → MainMenu`.
   - Deben eliminarse las escenas `Game` y `GameOver` y sus imports/entradas en `src/features/game/main.js`.
   - `MainMenu` no debe navegar a ninguna otra escena.

2. **Limpieza de la UI de demostración en React**
   - `src/App.jsx` debe renderizar únicamente el componente `Game` (sin panel de viewport, sin botón "Change Scene", sin estado `viewport`, sin suscripciones a `EventBus` ni uso de `phaserRef`).
   - Deben eliminarse las llamadas/expuesta de `changeScene` y `moveLogo` de la escena `MainMenu` y las referencias desde React.
   - `src/components/Box.jsx` debe eliminarse si queda sin uso.
   - El puente React↔Phaser (`Game.jsx`, `EventBus.js`) se mantiene funcional; `current-scene-ready` se sigue emitiendo al final de `create()` en cada escena.

3. **Escena `MainMenu` con título y dos opciones**
   - Debe mostrar el fondo con `bg.png` adaptado al viewport (`fitBackground`) y el logo con `logo.png`.
   - Debe mostrar un título en español y dos opciones: **"Jugar"** y **"Opciones"**.
   - "Jugar" debe estar seleccionada por defecto al crear la escena.
   - Debe mostrar un texto de estado (oculto o vacío al inicio) que aparece al confirmar una opción con feedback visual de modo demostración (p. ej. "Modo demo: Jugar" / "Modo demo: Opciones"). No se navega a otra escena.

4. **Selección y resaltado visual**
   - Debe existir un estado de opción activa (`selectedIndex`) compartido por teclado y puntero.
   - La opción activa debe distinguirse visualmente (p. ej. color/estilo resaltado y/o escala); las no activas deben verse atenuadas.
   - La selección debe poder cambiar con:
     - Teclado: flechas `Arriba`/`Abajo` y `W`/`S`.
     - Ratón: hover sobre cada opción (`POINTER_OVER`).
   - La navegación vertical debe envolver circularmente entre las dos opciones.
   - La confirmación debe funcionar con:
     - Teclado: `Enter` y `Espacio`.
     - Ratón: click (`POINTER_UP`).
     - Táctil: tap (`POINTER_UP` sobre el objeto interactivo).
   - Al confirmar "Jugar" u "Opciones" se actualiza el texto de estado; no se inicia ni detiene otra escena.

5. **Responsive y limpieza**
   - `MainMenu` debe seguir usando `getView`, `fitBackground` y `onViewResize` de `utils/responsive.js` para recolocar fondo, logo, título, opciones y texto de estado al redimensionar.
   - La interacción táctil debe funcionar sobre el canvas con `touch-action: none` (ya existente en `public/style.css`).
   - Los listeners/objetos creados por la escena (teclas, listeners de puntero, eventos de escena) no deben acumularse al reiniciar la escena ni dejar escapes en `SHUTDOWN`; seguir las recomendaciones de la skill `scenes` (no usar listeners globales sin retirarlos en `SHUTDOWN`).
   - El componente `Game` debe seguir creando/destruyendo la instancia correctamente bajo `React.StrictMode`.

## Criterios de aceptación

- Al ejecutar `npm run dev-nolog` y abrir la app se ve el flujo `Boot → Preloader → MainMenu` sin errores en consola.
- En `MainMenu` se ven el fondo, el logo, un título en español y las opciones "Jugar" y "Opciones", con "Jugar" resaltada por defecto.
- Las flechas `Arriba`/`Abajo` y `W`/`S` cambian la opción activa con comportamiento circular y el resaltado se actualiza.
- `Enter` y `Espacio` confirman la opción activa y actualizan el texto de estado de demostración sin cambiar de escena.
- El hover del ratón selecciona la opción y el click la confirma; en táctil, el tap confirma la opción tocada.
- Al redimensionar (escritorio y móvil) los elementos del menú se recolocan sin solaparse ni quedar fuera de pantalla.
- No existen referencias a `Game` ni `GameOver` en la escena/configuración, ni botón "Change Scene" ni panel de cámara en la UI.
- `npm run build-nolog` finaliza correctamente.

## Fuera de alcance

- Crear escenas de juego reales, niveles, física, sonido o guardado de partida.
- Implementar una pantalla de opciones real; "Opciones" es solo demostración con feedback visual.
- Sustituir o añadir assets gráficos nuevos (se reutilizan `bg.png` y `logo.png`).
- Cambiar el sistema de layout responsive (`layout.js`) o el modelo de cámara desktop/móvil.
- Añadir tests automatizados o configuración de lint/typecheck.
- Mantener la UI React de información de viewport o el botón "Change Scene".

## Supuestos

- Título visible: `"Mi Juego"` (o texto equivalente en español configurable como constante en `MainMenu`).
- Texto de estado al confirmar: `"Modo demo: Jugar"` / `"Modo demo: Opciones"`, visible bajo las opciones; puede ocultarse al cambiar de selección.
- El resaltado visual se implementa con color/estilo de texto (y opcionalmente escala) sin requerir assets adicionales.
- Los `Key` de teclado se crean con `this.input.keyboard.addKey(...)`/`addKeys(...)` dentro de `MainMenu`; Phaser los elimina al apagar la escena. Las capturas de teclado globales son aceptables en esta plantilla sin inputs HTML.
- `MainMenu` sigue emitiendo `EventBus.emit("current-scene-ready", this)` al final de `create()`, como el resto de escenas.
- Se conserva `Game.jsx` como puente React↔Phaser aunque `App.jsx` ya no use el ref ni las suscripciones de viewport.

## Notas técnicas

- Entrypoints: `index.html → src/main.jsx → src/App.jsx → src/features/game/Game.jsx → src/features/game/main.js`.
- Configuración Phaser: `src/features/game/main.js` (lista `scene: [Boot, Preloader, MainMenu]`; `applyLayout`/`resolve` en `utils/layout.js`).
- Escenas: `src/features/game/scenes/Boot.js`, `Preloader.js`, `MainMenu.js`; eliminar `Game.js` y `GameOver.js`.
- Utilidades responsive: `src/features/game/utils/responsive.js` (`getView`, `fitBackground`, `onViewResize`); `onViewResize` ya retira el listener en `SHUTDOWN`.
- Comunicación React↔Phaser: `src/features/game/utils/EventBus.js`; `Game.jsx` emite `viewport-resize` y reenvía `current-scene-ready`.
- Input Phaser 4 (skill `input-keyboard-mouse-touch`): usar `setInteractive({ useHandCursor: true })`, eventos `Phaser.Input.Events.GAMEOBJECT_POINTER_OVER` y `GAMEOBJECT_POINTER_UP`; teclado con `this.input.keyboard.createCursorKeys()`/`addKeys('W,S')` o `addKey('ENTER')`/`addKey('SPACE')` y eventos `Phaser.Input.Keyboard.Events.DOWN` o `JustDown`.
- Texto Phaser 4 (skill `text-and-bitmaptext`): `this.add.text(...).setOrigin(0.5)`, estilos en objeto, actualizar con `setText`/`setStyle`; no crear textos nuevos en cada cambio de selección.
- Escenas (skill `scenes`): el estado por ejecución se inicializa en `init()`/`create()`; `this.scene.start('MainMenu')` reinicia si ya está activa; no dejar listeners en emisores globales sin retirarlos en `SHUTDOWN`.
- CSS relevante: `public/style.css` (`#game-container`, `touch-action: none`, `#react-ui` actualmente con `pointer-events: none`).
- Verificación disponible: `npm run build-nolog`; no hay test runner ni lint funcional (ver `AGENTS.md`).
