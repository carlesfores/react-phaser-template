import { EventBus } from "../utils/EventBus";
import Phaser, { Scene } from "phaser";
import { fitBackground, getView, onViewResize } from "../utils/responsive";

const TITLE_TEXT = "Mi Juego";
const MENU_OPTIONS = ["Jugar", "Opciones"];
const ACTIVE_COLOR = "#ffd600";
const INACTIVE_COLOR = "#a0a0a0";

export class MainMenu extends Scene {
  constructor() {
    super("MainMenu");
  }

  init() {
    this.selectedIndex = 0;
  }

  create() {
    this.background = this.add.image(0, 0, "background");

    this.logo = this.add.image(0, 0, "logo").setDepth(100);

    this.title = this.add
      .text(0, 0, TITLE_TEXT, {
        fontFamily: "Arial Black",
        fontSize: 38,
        color: "#ffffff",
        stroke: "#000000",
        strokeThickness: 8,
        align: "center",
      })
      .setDepth(100)
      .setOrigin(0.5);

    this.options = MENU_OPTIONS.map((label) =>
      this.add
        .text(0, 0, label, {
          fontFamily: "Arial Black",
          fontSize: 32,
          color: "#ffffff",
          stroke: "#000000",
          strokeThickness: 6,
          align: "center",
        })
        .setDepth(100)
        .setOrigin(0.5)
    );

    this.statusText = this.add
      .text(0, 0, "", {
        fontFamily: "Arial",
        fontSize: 22,
        color: "#ffffff",
        stroke: "#000000",
        strokeThickness: 4,
        align: "center",
      })
      .setDepth(100)
      .setOrigin(0.5)
      .setVisible(false);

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
    const label = MENU_OPTIONS[this.selectedIndex] || "";

    this.statusText.setText(`Modo demo: ${label}`).setVisible(true);
  }

  updateSelection() {
    this.options.forEach((option, index) => {
      const isSelected = index === this.selectedIndex;

      option.setColor(isSelected ? ACTIVE_COLOR : INACTIVE_COLOR);
      option.setScale(isSelected ? 1.1 : 1);
    });
  }

  layout() {
    const { width, height, cx } = getView(this);

    fitBackground(this.background, width, height);

    const logoScale = Math.min(1, (width * 0.7) / this.logo.width);
    this.logo.setScale(logoScale).setPosition(cx, height * 0.2);

    this.title.setPosition(cx, height * 0.34);

    const optionStartY = height * 0.48;
    const optionGap = Math.max(44, Math.min(64, height * 0.1));

    this.options.forEach((option, index) => {
      option.setPosition(cx, optionStartY + index * optionGap);
    });

    this.statusText.setPosition(
      cx,
      optionStartY + this.options.length * optionGap + 16
    );
  }
}
