import Phaser, { Scene } from "phaser";
import { EventBus } from "../utils/EventBus";
import { getPanelSize } from "../utils/panel";
import { getView, onViewResize } from "../utils/responsive";
import {
    COLORS,
    SUIT_COLORS,
    hexToNumber,
    textStyle,
} from "../utils/theme";

export const GRID_COLS = 32;
export const GRID_ROWS = 21;
export const INITIAL_LENGTH = 3;
export const INITIAL_DIRECTION = { x: 1, y: 0 };
export const MOVE_INTERVAL_MS = 150;
export const SWIPE_THRESHOLD = 24;

const HUD_TITLE = "SNAKE";
const HUD_HINT = "[↑↓←→/WASD] mover   [SWIPE]   [ESC] volver";
const HUD_PADDING = 8;
const HUD_GAP = 12;

export class GameScene extends Scene {
    constructor() {
        super("GameScene");
    }

    init() {
        const startX = Math.floor(GRID_COLS / 2);
        const startY = Math.floor(GRID_ROWS / 2);

        this.direction = { ...INITIAL_DIRECTION };
        this.queuedDirection = null;
        this.moveTimer = null;
        this.keyBindings = null;
        this.escKey = null;
        this.escHandler = null;
        this.pointerDownHandler = null;
        this.pointerUpHandler = null;
        this.swipePointerId = null;
        this.swipeStartX = 0;
        this.swipeStartY = 0;
        this.panelBounds = null;
        this.titleText = null;
        this.hintText = null;
        this.backButton = null;
        this.backHandler = null;
        this.snake = [];

        for (let i = 0; i < INITIAL_LENGTH; i++) {
            this.snake.push({
                x: startX - i * INITIAL_DIRECTION.x,
                y: startY - i * INITIAL_DIRECTION.y,
            });
        }
    }

    create() {
        this.cameras.main.setBackgroundColor(COLORS.background);

        this.panel = this.add
            .rectangle(0, 0, 200, 280, hexToNumber(COLORS.background))
            .setStrokeStyle(2, hexToNumber(COLORS.border));

        this.gridGraphics = this.add.graphics();
        this.snakeGraphics = this.add.graphics();

        this.titleText = this.add
            .text(
                0,
                0,
                HUD_TITLE,
                textStyle({
                    fontSize: 22,
                    color: COLORS.accent,
                    fontStyle: "bold",
                    align: "center",
                }),
            )
            .setOrigin(0.5);

        this.hintText = this.add
            .text(
                0,
                0,
                HUD_HINT,
                textStyle({
                    fontSize: 14,
                    color: COLORS.muted,
                    align: "center",
                }),
            )
            .setOrigin(0.5);

        this.backButton = this.add
            .text(
                0,
                0,
                "Volver",
                textStyle({
                    fontSize: 16,
                    color: COLORS.accent,
                    align: "center",
                }),
            )
            .setOrigin(0.5)
            .setInteractive({ useHandCursor: true });

        this.backHandler = () => this.goToMenu();
        this.backButton.on(
            Phaser.Input.Events.GAMEOBJECT_POINTER_UP,
            this.backHandler,
        );

        this.layout();
        onViewResize(this, () => this.layout());

        this.startMovement();
        this.setupKeyboard();
        this.setupPointerControls();
        this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
            this.stopMovement();
            this.stopInput();
            this.stopPointerControls();
        });

        EventBus.emit("current-scene-ready", this);
    }

    setupKeyboard() {
        const cursors = this.input.keyboard.createCursorKeys();
        const wasd = this.input.keyboard.addKeys("W,A,S,D");
        const esc = this.input.keyboard.addKey("ESC");

        const directions = [
            [cursors.up, { x: 0, y: -1 }],
            [cursors.down, { x: 0, y: 1 }],
            [cursors.left, { x: -1, y: 0 }],
            [cursors.right, { x: 1, y: 0 }],
            [wasd.W, { x: 0, y: -1 }],
            [wasd.A, { x: -1, y: 0 }],
            [wasd.S, { x: 0, y: 1 }],
            [wasd.D, { x: 1, y: 0 }],
        ];

        this.keyBindings = directions.map(([key, direction]) => {
            const handler = () => this.queueDirection(direction);

            key.on(Phaser.Input.Keyboard.Events.DOWN, handler);

            return { key, handler };
        });

        this.escHandler = () => this.goToMenu();
        this.escKey = esc;
        this.escKey.on(Phaser.Input.Keyboard.Events.DOWN, this.escHandler);
    }

    stopInput() {
        if (this.keyBindings) {
            this.keyBindings.forEach(({ key, handler }) => {
                key.off(Phaser.Input.Keyboard.Events.DOWN, handler);
            });
            this.keyBindings = null;
        }

        if (this.escKey && this.escHandler) {
            this.escKey.off(Phaser.Input.Keyboard.Events.DOWN, this.escHandler);
            this.escKey = null;
            this.escHandler = null;
        }

        if (this.backButton && this.backHandler) {
            this.backButton.off(
                Phaser.Input.Events.GAMEOBJECT_POINTER_UP,
                this.backHandler,
            );
            this.backHandler = null;
        }
    }

    setupPointerControls() {
        this.pointerDownHandler = (pointer) => {
            if (
                this.isPointerOnBackButton(pointer) ||
                !this.isInsidePlayArea(pointer)
            ) {
                this.swipePointerId = null;
                return;
            }

            this.swipePointerId = pointer.id;
            this.swipeStartX = pointer.x;
            this.swipeStartY = pointer.y;
        };

        this.pointerUpHandler = (pointer) => {
            if (this.swipePointerId !== pointer.id) {
                return;
            }

            const startX = this.swipeStartX;
            const startY = this.swipeStartY;
            this.swipePointerId = null;

            if (
                this.isPointerOnBackButton(pointer) ||
                !this.isInsidePlayArea(pointer)
            ) {
                return;
            }

            this.handleSwipe(pointer.x - startX, pointer.y - startY);
        };

        this.input.on(Phaser.Input.Events.POINTER_DOWN, this.pointerDownHandler);
        this.input.on(Phaser.Input.Events.POINTER_UP, this.pointerUpHandler);
    }

    stopPointerControls() {
        if (this.pointerDownHandler) {
            this.input.off(
                Phaser.Input.Events.POINTER_DOWN,
                this.pointerDownHandler,
            );
            this.pointerDownHandler = null;
        }

        if (this.pointerUpHandler) {
            this.input.off(Phaser.Input.Events.POINTER_UP, this.pointerUpHandler);
            this.pointerUpHandler = null;
        }

        this.swipePointerId = null;
    }

    isInsidePlayArea(pointer) {
        return Boolean(
            this.panelBounds &&
                this.panelBounds.contains(pointer.x, pointer.y),
        );
    }

    isPointerOnBackButton(pointer) {
        if (!this.backButton) {
            return false;
        }

        return this.backButton.getBounds().contains(pointer.x, pointer.y);
    }

    handleSwipe(dx, dy) {
        const absX = Math.abs(dx);
        const absY = Math.abs(dy);

        if (Math.max(absX, absY) < SWIPE_THRESHOLD) {
            return;
        }

        if (absX >= absY) {
            this.queueDirection({ x: dx > 0 ? 1 : -1, y: 0 });
        } else {
            this.queueDirection({ x: 0, y: dy > 0 ? 1 : -1 });
        }
    }

    goToMenu() {
        this.scene.start("MainMenu");
    }

    startMovement() {
        this.stopMovement();
        this.moveTimer = this.time.addEvent({
            delay: MOVE_INTERVAL_MS,
            callback: this.step,
            callbackScope: this,
            loop: true,
        });
    }

    stopMovement() {
        if (this.moveTimer) {
            this.moveTimer.remove(false);
            this.moveTimer = null;
        }
    }

    step() {
        if (this.queuedDirection) {
            this.direction = this.queuedDirection;
            this.queuedDirection = null;
        }

        const head = this.snake[0];
        let nextX = head.x + this.direction.x;
        let nextY = head.y + this.direction.y;

        if (nextX < 0) nextX = GRID_COLS - 1;
        if (nextX >= GRID_COLS) nextX = 0;
        if (nextY < 0) nextY = GRID_ROWS - 1;
        if (nextY >= GRID_ROWS) nextY = 0;

        this.snake.unshift({ x: nextX, y: nextY });
        this.snake.pop();

        this.redraw();
    }

    queueDirection(direction) {
        if (!direction) {
            return;
        }

        const isOpposite = (current) =>
            current.x === -direction.x && current.y === -direction.y;

        if (
            isOpposite(this.direction) ||
            (this.queuedDirection && isOpposite(this.queuedDirection))
        ) {
            return;
        }

        this.queuedDirection = { x: direction.x, y: direction.y };
    }

    layout() {
        const { width, height, cx, cy } = getView(this);
        
        const { width: panelWidth, height: panelHeight } = getPanelSize(
            width,
            height,
        );

        this.panel.setPosition(cx, cy).setSize(panelWidth, panelHeight);
        this.panelWidth = panelWidth;
        this.panelHeight = panelHeight;
        this.panelBounds = new Phaser.Geom.Rectangle(
            cx - panelWidth / 2,
            cy - panelHeight / 2,
            panelWidth,
            panelHeight,
        );

        this.cellSize = Math.min(panelWidth / GRID_COLS, panelHeight / GRID_ROWS);

        this.gridWidth = this.cellSize * GRID_COLS;
        this.gridHeight = this.cellSize * GRID_ROWS;
        this.gridX = cx - this.gridWidth / 2;
        this.gridY = cy - this.gridHeight / 2;

        this.positionHud(width, height, cx, cy, panelWidth, panelHeight);
        this.redraw();
    }

    positionHud(width, height, cx, cy, panelWidth, panelHeight) {
        const padding = HUD_PADDING;
        const gap = HUD_GAP;
        const panelTop = cy - panelHeight / 2;
        const panelBottom = cy + panelHeight / 2;

        const maxHintWidth = Math.max(1, width - padding * 2);
        const hintScale = Math.min(1, maxHintWidth / this.hintText.width);
        this.hintText.setScale(hintScale);

        const titleHeight = this.titleText.height;
        const hintHeight = this.hintText.displayHeight;
        const backHeight = this.backButton.displayHeight;

        const clampY = (y, elementHeight) =>
            Math.max(
                padding + elementHeight / 2,
                Math.min(height - padding - elementHeight / 2, y),
            );

        const titleOutsideSpace = panelTop >= titleHeight + gap + padding;
        const titleY = titleOutsideSpace
            ? panelTop - gap - titleHeight / 2
            : panelTop + padding + titleHeight / 2;

        this.titleText.setPosition(cx, clampY(titleY, titleHeight));

        const bottomSpace = height - panelBottom;
        const hintOutsideSpace =
            bottomSpace >= gap * 2 + hintHeight + backHeight + padding;

        let hintY;
        let backY;

        if (hintOutsideSpace) {
            hintY = panelBottom + gap + hintHeight / 2;
            backY = panelBottom + gap + hintHeight + gap + backHeight / 2;
        } else {
            backY = panelBottom - padding - backHeight / 2;
            hintY = backY - backHeight / 2 - gap - hintHeight / 2;
        }

        this.hintText.setPosition(cx, clampY(hintY, hintHeight));
        this.backButton.setPosition(cx, clampY(backY, backHeight));
    }

    redraw() {
        this.drawGrid();
        this.drawSnake();
    }

    drawGrid() {
        const color = hexToNumber(COLORS.border);

        this.gridGraphics.clear();
        this.gridGraphics.lineStyle(1, color, 0.35);

        for (let col = 1; col < GRID_COLS; col++) {
            const x = this.gridX + col * this.cellSize;
            this.gridGraphics.lineBetween(
                x,
                this.gridY,
                x,
                this.gridY + this.gridHeight,
            );
        }

        for (let row = 1; row < GRID_ROWS; row++) {
            const y = this.gridY + row * this.cellSize;
            this.gridGraphics.lineBetween(
                this.gridX,
                y,
                this.gridX + this.gridWidth,
                y,
            );
        }
    }

    drawSnake() {
        const color = hexToNumber(SUIT_COLORS.bastos);

        this.snakeGraphics.clear();

        this.snake.forEach((segment, index) => {
            const x = this.gridX + segment.x * this.cellSize;
            const y = this.gridY + segment.y * this.cellSize;
            const inset = index === 0 ? 1 : 2;

            this.snakeGraphics.fillStyle(color, index === 0 ? 1 : 0.85);
            this.snakeGraphics.fillRect(
                x + inset,
                y + inset,
                this.cellSize - inset * 2,
                this.cellSize - inset * 2,
            );
        });
    }
}
