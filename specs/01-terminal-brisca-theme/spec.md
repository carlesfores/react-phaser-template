# Spec: Estética terminal y paleta de brisca para las escenas

## Contexto

La plantilla ya cuenta con el flujo `Boot → Preloader → MainMenu` definido en `specs/00-menu-base-demo/spec.md`. Las escenas actuales conservan el aspecto original de la plantilla: fondo con `bg.png`, logo con `logo.png`, tipografía `Arial Black`, colores de selección `#ffd600`/`#a0a0a0` y fondo de cámara `#028af8`, además de estilos heredados en `public/style.css`.

Se solicita modificar el estilo de las escenas actuales (`Boot`, `Preloader` y `MainMenu`) para darles una estética de consola/terminal, e introducir un esquema de colores coherente con un juego de cartas como la brisca (baraja española: oros, copas, espadas y bastos). La funcionalidad existente del menú (navegación, confirmación, feedback de demo y responsive) debe mantenerse intacta.

## Objetivo

Unificar la presentación de todas las escenas bajo un tema visual de terminal CRT de mesa de cartas, centralizado en tokens de color y tipografía reutilizables, de modo que el juego tenga una identidad coherente y una paleta semántica lista para futuras escenas de brisca sin añadir dependencias ni assets externos.

## Requisitos

1. **Tema centralizado reutilizable**
   - Crear un módulo de tema en `src/features/game/utils/theme.js` que exporte la paleta, la tipografía monoespaciada y los estilos base de texto para escenas.
   - Todas las escenas y la configuración de Phaser deben consumir los tokens del tema en lugar de colores y fuentes literales dispersos.
   - No añadir dependencias npm, fuentes externas ni archivos de imagen nuevos; usar una pila de fuentes monoespaciadas del sistema (p. ej. `Cascadia Mono`, `IBM Plex Mono`, `Courier New`, `monospace`).

2. **Paleta de brisca + terminal (obligatoria)**
   - Define y usa estos tokens base:
     - `background` / fondo terminal: `#0A110D` (verde botella casi negro, mesa de juego).
     - `panel` / superficie: `#111B15`.
     - `border` / líneas y marcos: `#2B3D31`.
     - `text` / texto principal: `#E8DCC0` (hueso de carta).
     - `muted` / texto atenuado: `#7C8C7E`.
     - `accent` / acento terminal y selección: `#F2C14E` (oro fósforo).
   - Define y exporta los colores de palos de la baraja española:
     - Oros: `#F2C14E` (ámbar/oro).
     - Copas: `#D4574E` (carmesí).
     - Espadas: `#5C9FD6` (azul acero).
     - Bastos: `#86B05A` (verde oliva).
   - Semántica de uso: `accent`/oros para opción activa y progreso; `bastos` para confirmación/estado correcto; `espadas` para información secundaria o foco; `copas` para alertas/errores futuros; `muted` para texto inactivo. No usar colores fuera de la paleta salvo transparencias derivadas de estos tokens.

3. **Estética terminal en todas las escenas actuales**
   - `src/features/game/main.js`: usar `background` del tema como `backgroundColor` de Phaser (sin `#028af8`).
   - `Boot`: evitar destellos con el color azul original; dejar la cámara/escena en el fondo del tema mientras carga y continúa a `Preloader`.
   - `Preloader`: rediseñar como pantalla de terminal sobre fondo `background`: panel o marco con borde `border`, etiqueta monoespaciada en español (p. ej. `CARGANDO...`), barra de progreso estilizada con color `accent`/oros y porcentaje o bloques de progreso, sin mostrar `bg.png` como fondo ni `logo.png`. Mantener `getView`, `onViewResize` y el flujo hacia `MainMenu`.
   - `MainMenu`: rediseñar con estética terminal:
     - Fondo `background` (sin mostrar `bg.png`) y sin `logo.png`; sustituir el logo por una cabecera/emblema textual de terminal con el título `Mi Juego` (p. ej. prompt `>` y/o marco con caracteres ASCII).
     - Título en monoespaciado, color `text`/`accent`, con jerarquía clara.
     - Opciones `Jugar` y `Opciones` en monoespaciado; la opción activa en `accent`/oros con indicador de selección tipo prompt (`>`), escala/resaltado visible y, si procede, fondo `panel`; las inactivas en `muted`.
     - Texto de estado de demo (`Modo demo: Jugar` / `Modo demo: Opciones`) en `bastos` y con prefijo tipo terminal (`$` o `>`); conservar oculto/vacío al inicio.
     - Pie o cabecera con una pista de controles en `muted` (p. ej. `[↑↓/W S] mover   [ENTER] confirmar`), opcional pero recomendado para reforzar el lenguaje de terminal.
     - Opcional: superponer líneas de scanline/viñeta muy sutiles generadas con `Graphics` o CSS, sin interferir con la legibilidad ni con la interacción táctil.
   - No es necesario aplicar decoración dentro de `Boot` más allá del color de fondo.

4. **Estilos globales y HTML**
   - Actualizar `public/style.css`: `body` con color de texto principal y fondo `background` del tema, tipografía monoespaciada base; retirar o actualizar reglas de la antigua UI React que usen colores ajenos a la paleta (`.button hover`, etc.) si quedan sin uso.
   - Actualizar `index.html`: `lang="es"`, `<meta name="theme-color">` con el color de fondo y título acorde (p. ej. `Mi Juego`). Mantener el enlace a `style.css`.

5. **Conservar comportamiento**
   - Se mantienen el flujo `Boot → Preloader → MainMenu`, los textos "Mi Juego", "Jugar", "Opciones" y el feedback de estado de demostración.
   - Se mantienen la navegación con flechas/WASD y hover, la confirmación con Enter/Espacio/click/tap, "Jugar" seleccionada por defecto, la envoltura circular y `onViewResize`.
   - Se conserva `EventBus.emit("current-scene-ready", this)` al final de `create()` en las escenas que lo emiten.
   - No deben quedar listeners globales ni objetos acumulados entre reinicios de escena; si se añaden tweens o `Graphics` decorativos, deben destruirse/limpiarse con el apagado de la escena.

## Criterios de aceptación

- Existe `src/features/game/utils/theme.js` con los tokens `background`, `panel`, `border`, `text`, `muted`, `accent`, `oros`, `copas`, `espadas`, `bastos` y la fuente monoespaciada, consumidos por `main.js`, `Preloader`, `MainMenu`, `style.css`/`index.html`.
- Al abrir la app no aparece el azul `#028af8` ni el fondo/logo originales: `Boot` no produce destello azul y `Preloader`/`MainMenu` muestran la estética terminal sobre fondo `#0A110D`.
- `Preloader` muestra una pantalla de carga terminal con etiqueta y progreso en la paleta del tema, y al completar pasa a `MainMenu`.
- `MainMenu` muestra título "Mi Juego", opciones "Jugar" y "Opciones" con tipografía monoespaciada, opción activa resaltada en oro con indicador de prompt, opciones inactivas atenuadas y texto de estado en verde bastos con prefijo terminal.
- La navegación y confirmación siguen funcionando igual con teclado, ratón y táctil; "Jugar" sigue activa por defecto.
- El menú se recoloca correctamente al redimensionar en escritorio y móvil sin solapamientos ni desbordes.
- No hay errores en consola al recargar/reiniciar escenas y `npm run build-nolog` finaliza correctamente.

## Fuera de alcance

- Crear nuevas escenas, lógica de juego de brisca, reparto de cartas, barajas o sprites.
- Dibujar cartas, palos o naipes reales; los colores de palos quedan definidos y listos para futuras escenas.
- Añadir fuentes web, iconos, imágenes o dependencias nuevas.
- Cambiar la estructura de navegación, atajos de teclado, textos de demo o el sistema de layout responsive.
- Añadir tests automatizados o lint/typecheck.

## Supuestos

- Se mantienen los textos existentes: título `Mi Juego`, opciones `Jugar`/`Opciones` y estado `Modo demo: <opción>`.
- `bg.png` y `logo.png` dejan de mostrarse en `Preloader` y `MainMenu` para no romper la estética terminal; se puede conservar su carga en `Boot`/`Preloader` para no romper la caché/estructura de la plantilla, aunque no se rendericen.
- La fuente monoespaciada es una pila del sistema con fallback a `Courier New, monospace`; no se descarga ninguna fuente.
- La estética terminal se resuelve con tipografía monoespaciada, colores, marcos/prompt y, opcionalmente, scanlines sutiles; no se requiere efecto CRT animado ni sonido.
- El esquema de color se documenta y exporta también para futuras escenas; en estas tres escenas se aplica principalmente a fondo, marcos, textos, selección y estado.
- `Game.jsx` y `EventBus.js` no requieren cambios funcionales por esta spec.

## Notas técnicas

- Archivos de escena: `src/features/game/scenes/Boot.js`, `Preloader.js`, `MainMenu.js`.
- Configuración Phaser: `src/features/game/main.js` (`backgroundColor`; lista `scene: [Boot, Preloader, MainMenu]`).
- Utilidades responsive existentes: `src/features/game/utils/responsive.js` (`getView`, `fitBackground`, `onViewResize`).
- Nuevo módulo propuesto: `src/features/game/utils/theme.js` (exportar `COLORS`, `SUIT_COLORS`, `FONT_FAMILY` y estilos reutilizables; usar valores string hex para `this.add.text` y números/hex válidos para `Graphics`/cámara según API de Phaser 4).
- Texto Phaser 4 (skill `text-and-bitmaptext`): `this.add.text(...).setOrigin(...)`, estilos pasados en el objeto de configuración; actualizar con `setColor`/`setStyle` en lugar de recrear textos. Para `fontFamily` usar la pila monoespaciada entre comillas cuando corresponda.
- Escenas (skill `scenes`): inicializar estado en `init`/`create`; retirar listeners globales en `SHUTDOWN`; `onViewResize` ya lo hace.
- Input (skill `input-keyboard-mouse-touch`): conservar `setInteractive({ useHandCursor: true })`, `POINTER_OVER`/`POINTER_UP`, teclas y eventos ya usados en `MainMenu`.
- CSS/html: `public/style.css` y `index.html`.
- Verificación: `npm run build-nolog` (única comprobación automatizada disponible; ver `AGENTS.md`).
