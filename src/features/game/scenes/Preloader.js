import { Scene } from "phaser";
import { getView, onViewResize } from "../utils/responsive";
import { COLORS, SUIT_COLORS, hexToNumber, textStyle } from "../utils/theme";

const PANEL_HEIGHT = 220;
const BAR_HEIGHT = 20;

export class Preloader extends Scene {
  constructor() {
    super("Preloader");
  }

  init() {
    this.progress = 0;

    this.cameras.main.setBackgroundColor(COLORS.background);

    this.createTerminal();
    this.layout();
    onViewResize(this, () => this.layout());

    //  Use the 'progress' event emitted by the LoaderPlugin to update the loading bar
    this.load.on("progress", (progress) => {
      this.updateProgress(progress);
    });
  }

  createTerminal() {
    this.panel = this.add
      .rectangle(0, 0, 468, PANEL_HEIGHT, hexToNumber(COLORS.panel))
      .setStrokeStyle(2, hexToNumber(COLORS.border));

    this.label = this.add
      .text(
        0,
        0,
        "CARGANDO...",
        textStyle({
          fontSize: 24,
          color: COLORS.accent,
          align: "center",
        })
      )
      .setOrigin(0.5);

    this.barFrame = this.add
      .rectangle(0, 0, 400, BAR_HEIGHT + 8)
      .setStrokeStyle(2, hexToNumber(COLORS.border));

    this.bar = this.add
      .rectangle(0, 0, 4, BAR_HEIGHT, hexToNumber(SUIT_COLORS.oros))
      .setOrigin(0, 0.5);

    this.percent = this.add
      .text(
        0,
        0,
        "0%",
        textStyle({
          fontSize: 18,
          color: COLORS.muted,
          align: "center",
        })
      )
      .setOrigin(0.5);
  }

  layout() {
    const { width, height, cx, cy } = getView(this);

    const panelWidth = Math.max(120, Math.min(520, width - 32));
    const barWidth = Math.max(80, panelWidth - 48);

    this.panel.setPosition(cx, cy).setSize(panelWidth, PANEL_HEIGHT);
    this.label.setPosition(cx, cy - 56);
    this.barFrame.setPosition(cx, cy + 4).setSize(barWidth, BAR_HEIGHT + 8);
    this.bar.setPosition(cx - barWidth / 2 + 4, cy + 4);
    this.barMaxWidth = barWidth - 8;
    this.percent.setPosition(cx, cy + 46);

    this.updateProgress(this.progress || 0);
  }

  updateProgress(progress) {
    const clamped = Math.max(0, Math.min(1, progress || 0));

    this.progress = clamped;
    this.bar.setSize(4 + this.barMaxWidth * clamped, BAR_HEIGHT);
    this.percent.setText(`${Math.round(clamped * 100)}%`);
  }

  preload() {
    //  Load the assets for the game - Replace with your own assets
    this.load.setPath("assets");

    this.load.image("logo", "logo.png");
    this.load.image("star", "star.png");
  }

  create() {
    //  When all the assets have loaded, it's often worth creating global objects here that the rest of the game can use.
    //  For example, you can define global animations here, so we can use them in other scenes.

    //  Move to the MainMenu. You could also swap this for a Scene Transition, such as a camera fade.
    this.scene.start("MainMenu");
  }
}
