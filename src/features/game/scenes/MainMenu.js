import { EventBus } from "../utils/EventBus";
import Phaser, { Scene } from "phaser";
import { getPanelSize } from "../utils/panel";
import { getView, onViewResize } from "../utils/responsive";
import { COLORS, TEXT_STYLES, hexToNumber, textStyle } from "../utils/theme";

const TITLE_EMBLEM = "GIGA SNAKE";
const TITLE_TEXT = "GIGA SNAKE";
const MENU_OPTIONS = ["Jugar", "Match", "Opciones"];
const HINT_TEXT = "[↑↓/W S] mover   [ENTER] confirmar";

export class MainMenu extends Scene {
  constructor() {
    super("MainMenu");
  }

  init() {
    this.selectedIndex = 0;
    this.transitioning = false;
  }

  create() {
    this.cameras.main.setBackgroundColor(COLORS.background);

    this.panel = this.add
      .rectangle(0, 0, 480, 360, hexToNumber(COLORS.panel))
      .setStrokeStyle(2, hexToNumber(COLORS.border));

    this.emblem = this.add
      .text(0, 0, TITLE_EMBLEM, TEXT_STYLES.emblem)
      .setDepth(100)
      .setOrigin(0.5);

    this.title = this.add
      .text(0, 0, TITLE_TEXT, TEXT_STYLES.title)
      .setDepth(100)
      .setOrigin(0.5);

    this.options = MENU_OPTIONS.map((label) =>
      this.add
        .text(0, 0, label, TEXT_STYLES.option)
        .setDepth(100)
        .setOrigin(0.5),
    );

    this.indicators = MENU_OPTIONS.map(() =>
      this.add
        .text(0, 0, ">", textStyle({ fontSize: 30, color: COLORS.accent }))
        .setDepth(100)
        .setOrigin(0.5, 0.5),
    );

    this.statusText = this.add
      .text(0, 0, "", TEXT_STYLES.status)
      .setDepth(100)
      .setOrigin(0.5)
      .setVisible(false);

    this.hint = this.add
      .text(0, 0, HINT_TEXT, TEXT_STYLES.hint)
      .setDepth(100)
      .setOrigin(0.5);

    this.updateSelection();

    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys("W,S");
    this.enterKey = this.input.keyboard.addKey("ENTER");

    const onUp = () => this.changeSelection(-1);
    const onDown = () => this.changeSelection(1);
    const onConfirm = () => this.confirmSelection();

    this.cursors.up.on(Phaser.Input.Keyboard.Events.DOWN, onUp);
    this.cursors.down.on(Phaser.Input.Keyboard.Events.DOWN, onDown);
    this.keys.W.on(Phaser.Input.Keyboard.Events.DOWN, onUp);
    this.keys.S.on(Phaser.Input.Keyboard.Events.DOWN, onDown);
    this.enterKey.on(Phaser.Input.Keyboard.Events.DOWN, onConfirm);
    this.cursors.space.on(Phaser.Input.Keyboard.Events.DOWN, onConfirm);

    this.options.forEach((option, index) => {
      option.setInteractive({ useHandCursor: true });

      option.on(Phaser.Input.Events.GAMEOBJECT_POINTER_OVER, () => {
        this.selectedIndex = index;
        this.updateSelection();
      });

      option.on(Phaser.Input.Events.GAMEOBJECT_POINTER_UP, () => {
        this.selectedIndex = index;
        this.updateSelection();
        this.confirmSelection();
      });
    });

    this.layout();
    onViewResize(this, () => this.layout());

    EventBus.emit("current-scene-ready", this);
  }

  changeSelection(delta) {
    const length = this.options.length;

    this.selectedIndex = (this.selectedIndex + delta + length) % length;
    this.updateSelection();
  }

  confirmSelection() {
    if (this.transitioning) {
      return;
    }

    const label = MENU_OPTIONS[this.selectedIndex] || "";

    if (label === "Jugar") {
      this.transitioning = true;
      this.scene.start("GameScene");
    } else {
      this.statusText.setText(`$ Modo demo: ${label}`).setVisible(true);
    }
  }

  updateSelection() {
    this.options.forEach((option, index) => {
      const isSelected = index === this.selectedIndex;
      option.setColor(isSelected ? COLORS.accent : COLORS.muted);
      option.setScale(isSelected ? 1.08 : 1);
      this.indicators[index].setVisible(isSelected);
    });

    this.positionIndicators();
  }

  positionIndicators() {
    this.options.forEach((option, index) => {
      const halfWidth = (option.width * option.scaleX) / 2;

      this.indicators[index].setPosition(option.x - halfWidth - 16, option.y);
    });
  }

  layout() {
    const { width, height, cx, cy } = getView(this);

    const { width: panelWidth, height: panelHeight } = getPanelSize(
      width,
      height,
    );
    const top = cy - panelHeight / 2;
    const bottom = cy + panelHeight / 2;

    this.panel.setPosition(cx, cy).setSize(panelWidth, panelHeight);

    this.emblem.setPosition(cx, top + panelHeight * 0.14);
    this.title.setPosition(cx, top + panelHeight * 0.28);

    const optionStartY = top + panelHeight * 0.5;
    const optionGap = Math.max(42, Math.min(58, panelHeight * 0.13));

    this.options.forEach((option, index) => {
      option.setPosition(cx, optionStartY + index * optionGap);
    });

    this.statusText.setPosition(
      cx,
      optionStartY + this.options.length * optionGap + 12,
    );

    this.hint.setPosition(cx, bottom - 20);

    this.positionIndicators();
  }
}

