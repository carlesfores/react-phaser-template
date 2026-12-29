# Spec: Escena de juego `GameScene` (plantilla base de Snake)

## Contexto

La plantilla tiene el flujo `Boot → Preloader → MainMenu` con estética terminal definida en `src/features/game/utils/theme.js`. `MainMenu` (`src/features/game/scenes/MainMenu.js`) muestra un panel terminal (`this.panel`) con opciones seleccionables; actualmente `MENU_OPTIONS = ["Jugar", "Match", "Opciones"]` y todas las opciones, incluida "Jugar", solo muestran un texto de estado de demostración. El tamaño del panel se calcula en `MainMenu.layout()` como `panelWidth = max(200, min(640, width - 16))` y `panelHeight = max(280, min(420, height - 32))`.

Se quiere empezar la parte jugable: al confirmar "Jugar" debe iniciarse una nueva escena `GameScene`, que será la base de un Snake clásico de móviles, con una configuración mínima para mover la serpiente sobre una rejilla. El área de juego debe tener el mismo tamaño que el panel de `MainMenu`. Esta spec deja la base preparada para añadir después comida, crecimiento, puntuación y colisiones.

## Objetivo

Añadir `GameScene` registrada en `main.js`, conectada desde la opción "Jugar" de `MainMenu`, con una rejilla interna escalada dentro de un panel del mismo tamaño que el de `MainMenu`, una serpiente que avanza periódicamente y puede cambiar de dirección con teclado (flechas/WASD) y swipe táctil, HUD mínimo con estética terminal y vuelta a `MainMenu` con `Esc` y una acción "Volver".

## Requisitos

1. **Navegación desde el menú**
   - Confirmar "Jugar" en `MainMenu` (con `Enter`/`Espacio`, click o tap) debe iniciar `GameScene` mediante `this.scene.start("GameScene")`.
   - `Match` y `Opciones` mantienen su comportamiento actual de demo (texto de estado), sin cambios.
   - `GameScene` debe importarse y registrarse en la lista `scene` de `src/features/game/main.js` (después de `MainMenu`).

2. **Tamaño del área de juego = panel de `MainMenu`**
   - Centralizar el cálculo de tamaño del panel en un helper compartido (p. ej. `getPanelSize(width, height)` en `src/features/game/utils/panel.js`) que replique exactamente la fórmula actual de `MainMenu`: ancho `max(200, min(640, width - 16))`, alto `max(280, min(420, height - 32))`.
   - `MainMenu` debe usar ese helper para su `this.panel`.
   - `GameScene` debe dibujar su panel de juego con exactamente esas mismas dimensiones y centrado en la vista (`getView`), de modo que a cualquier tamaño de viewport el área de juego coincida con el panel del menú.
   - El panel de `GameScene` debe usar el estilo terminal: relleno `COLORS.panel`, borde `COLORS.border` y fondo de cámara `COLORS.background`.
   - La rejilla lógica interna debe escalarse para encajar dentro del panel: rejilla fija de `32` columnas × `21` filas (proporción 640×420 con celdas de 20 px en escritorio), calculando `cellSize = min(panelWidth / 32, panelHeight / 21)` y centrando la rejilla dentro del panel. Al redimensionar (`onViewResize`) se recalcula el layout y se redibuja la serpiente.

3. **Plantilla base de Snake (solo movimiento)**
   - Crear `src/features/game/scenes/GameScene.js` con la clase `GameScene` y clave de escena `"GameScene"`.
   - Configuración en constantes nombradas y fáciles de extender: dimensiones de rejilla (`GRID_COLS = 32`, `GRID_ROWS = 21`), longitud inicial de la serpiente (p. ej. `3`), dirección inicial (derecha), intervalo de movimiento (`MOVE_INTERVAL_MS`, p. ej. `150`) y tamaño de paso táctil mínimo.
   - Estado de la serpiente como lista de coordenadas de rejilla con la cabeza en el índice 0; en `init()` se reinicia a una posición centrada con longitud inicial y dirección derecha.
   - Un temporizador (`this.time.addEvent`) avanza la serpiente cada `MOVE_INTERVAL_MS`: cada paso calcula la nueva cabeza según la dirección activa y desplaza el cuerpo (sin crecer). Mientras no existan colisiones, la serpiente debe envolver los bordes del tablero (comportamiento toroidal) para no quedarse bloqueada.
   - No implementar todavía comida, crecimiento, puntuación, colisiones con muros/cuerpo ni game over; la estructura debe dejar métodos claros (`step`, `queueDirection`, `draw`/`redraw`, `layout`, `goToMenu`) para añadirlos más adelante.
   - Dibujar la serpiente con el color `SUIT_COLORS.bastos` (cabeza y cuerpo diferenciados sutilmente si se desea), sobre el panel terminal; opcionalmente dibujar una rejilla muy sutil con `COLORS.border`/`muted` de baja opacidad.

4. **Controles**
   - **Teclado**: flechas (`Arriba`, `Abajo`, `Izquierda`, `Derecha`) y `W`, `A`, `S`, `D` cambian la dirección; `Esc` vuelve a `MainMenu`.
   - **Dirección opuesta**: debe ignorarse cualquier dirección opuesta a la dirección actual o a la última dirección encolada, para evitar giros de 180° sobre el propio cuerpo.
   - **Buffer de giro**: aceptar cambios válidos durante el intervalo entre pasos (p. ej. una cola pequeña o siguiente dirección pendiente) y aplicarlos en el siguiente `step()`.
   - **Touch**: swipe sobre el área de juego (pointer down + pointer up con desplazamiento mínimo, p. ej. 24 px) detecta el eje dominante y aplica esa dirección con las mismas reglas de dirección opuesta. El tap en "Volver" no debe interpretarse como swipe.
   - **Ratón/táctil**: la acción "Volver" debe ser interactiva (`setInteractive({ useHandCursor: true })`) y responder a `POINTER_UP`, además de la tecla `Esc`.

5. **HUD mínimo y estética terminal**
   - `GameScene` reutiliza `COLORS`, `SUIT_COLORS`, `textStyle`/`TEXT_STYLES` y `hexToNumber` de `utils/theme.js`; no introducir colores literales ajenos al tema.
   - Mostrar HUD mínimo: título o etiqueta de estado (p. ej. `SNAKE`) y pista de controles (`[↑↓←→/WASD] mover   [SWIPE]   [ESC] volver`), en tipografía monoespaciada y colores `text`/`muted`/`accent`.
   - Mostrar acción "Volver" visible y operable; su posición y la del HUD deben recolocarse con `layout()` sin cambiar el rectángulo del área de juego y sin solaparse con el panel ni salirse del viewport (si el alto es reducido, adaptar posición dentro/junto al borde del panel).
   - La serpiente usa `bastos`; reservar `copas`/`oros` para futuras features (por ejemplo comida); `espadas`/`accent` pueden usarse para foco/acciones de UI.

6. **Ciclo de vida y responsive**
   - `GameScene` debe usar `getView` y `onViewResize` de `utils/responsive.js` para recolocar panel, rejilla, serpiente y HUD.
   - Al apagar/reiniciar la escena no deben quedar listeners, temporizadores ni gráficos acumulados; limpiar en `SHUTDOWN` lo que corresponda y usar `init()` para reiniciar estado.
   - Emitir `EventBus.emit("current-scene-ready", this)` al final de `create()`.

## Criterios de aceptación

- En `MainMenu`, confirmar "Jugar" con teclado, ratón o táctil inicia `GameScene`; "Match" y "Opciones" siguen mostrando su texto de estado de demo.
- `GameScene` está registrada en `main.js` y al entrar se ve el fondo del tema, un panel con el mismo rectángulo que el panel de `MainMenu` y una serpiente de 3 celdas sobre la rejilla.
- La serpiente avanza sola cada `MOVE_INTERVAL_MS` y el cuerpo sigue a la cabeza (longitud constante), envolviendo los bordes del tablero.
- Flechas y WASD cambian la dirección en el siguiente paso; una dirección opuesta se ignora.
- El swipe táctil sobre el área de juego cambia la dirección en el eje dominante; el tap en "Volver" no provoca un swipe.
- `Esc` y la acción "Volver" regresan a `MainMenu`.
- Al redimensionar en escritorio y móvil, el panel de `GameScene` mantiene exactamente el tamaño del panel de `MainMenu` para ese viewport y la rejilla/serpiente/HUD se reescalan y recolocan sin desbordar.
- No hay errores en consola al entrar, salir y volver a entrar en `GameScene`; `npm run build-nolog` finaliza correctamente.

## Fuera de alcance

- Comida, crecimiento de la serpiente, puntuación, récords, niveles o velocidad progresiva.
- Colisiones con paredes, con el propio cuerpo o condición de game over.
- Sonidos, animaciones complejas, efectos de partículas o guardado de estado.
- Selector de "Match" u otras pantallas de juego; "Match" y "Opciones" siguen como demo en `MainMenu`.
- Nuevos assets, fuentes o dependencias npm.
- Cambiar el sistema de layout responsive (`layout.js`) o el tema visual de las escenas existentes.

## Supuestos

- La rejilla lógica es de `32 × 21` celdas, lo que encaja exactamente en el panel máximo de `640 × 420` con celdas de 20 px; en viewports menores se escala proporcionalmente dentro del panel.
- Longitud inicial de la serpiente: 3 celdas; dirección inicial: derecha; intervalo de movimiento: 150 ms (constantes configurables).
- Al no haber colisiones todavía, la serpiente envuelve los bordes (toroidal); esto se sustituirá por colisión en una feature futura.
- El buffer de dirección admite al menos un giro válido por paso; las direcciones opuestas se descartan.
- El swipe se detecta con un umbral mínimo de ~24 px sobre el área de juego y decide por el eje de mayor desplazamiento.
- El HUD y "Volver" pueden situarse en los márgenes alrededor del panel o superpuestos en sus bordes si el viewport es pequeño, sin modificar el rectángulo del área de juego.
- La opción "Match" existente en `MainMenu` no se toca en esta iteración.
- `Game.jsx` y `EventBus.js` no requieren cambios funcionales.

## Notas técnicas

- Escena nueva: `src/features/game/scenes/GameScene.js` (clase `GameScene`, `super("GameScene")`).
- Registro: `src/features/game/main.js` → `scene: [Boot, Preloader, MainMenu, GameScene]`.
- Menú: `src/features/game/scenes/MainMenu.js` → en `confirmSelection()`, si la opción activa es `"Jugar"` llamar a `this.scene.start("GameScene")`; conservar el estado demo para las demás. Considerar ignorar dobles disparos mientras la transición está en cola si fuera necesario.
- Helper de panel compartido: nuevo `src/features/game/utils/panel.js` con `getPanelSize(width, height)`; actualizar `MainMenu.layout()` para usarlo.
- Tema: `src/features/game/utils/theme.js` (`COLORS`, `SUIT_COLORS`, `FONT_FAMILY`, `textStyle`, `TEXT_STYLES`, `hexToNumber`).
- Responsive: `src/features/game/utils/responsive.js` (`getView`, `onViewResize`).
- Input Phaser 4 (skill `input-keyboard-mouse-touch`): `createCursorKeys()` + `addKeys("W,A,S,D")` + `addKey("ESC")`/`createCursorKeys()`; eventos `Phaser.Input.Keyboard.Events.DOWN` o `JustDown`; swipe con `this.input.on(Phaser.Input.Events.POINTER_DOWN/POINTER_UP)` o eventos de un `Zone` sobre el área de juego; el botón "Volver" debe gestionar su propio `POINTER_UP` y no disparar swipe.
- Renderizado (skill `sprites-and-images`): `this.add.graphics()`/`this.add.rectangle()` con `hexToNumber(...)`; redibujar la serpiente en cada paso y en `layout()`; no crear objetos nuevos por frame.
- Texto (skill `text-and-bitmaptext`): `this.add.text(...)` con `textStyle({...})`, `setOrigin`, actualizar con `setText`/`setPosition`.
- Escenas (skill `scenes`): estado por ejecución en `init()`, no en el constructor; limpiar listeners/timers globales en `SHUTDOWN`; `this.scene.start("MainMenu")` para volver; `EventBus.emit("current-scene-ready", this)` al final de `create()`.
- Verificación: `npm run build-nolog` (única comprobación automatizada disponible; ver `AGENTS.md`).
