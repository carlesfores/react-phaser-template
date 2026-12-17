import { Scene } from "phaser";
import { COLORS } from "../utils/theme";

export class Boot extends Scene {
  constructor() {
    super("Boot");
  }

  preload() {
    //  The Boot Scene is typically used to load in any assets you require for your Preloader, such as a game logo or background.
    //  The smaller the file size of the assets, the better, as the Boot Scene itself has no preloader.

    this.load.image("background", "assets/bg.png");
  }

  create() {
    this.cameras.main.setBackgroundColor(COLORS.background);
    this.scene.start("Preloader");
  }
}

