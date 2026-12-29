import { Boot } from "./scenes/Boot";
import { GameScene } from "./scenes/GameScene";
import { MainMenu } from "./scenes/MainMenu";
import { Preloader } from "./scenes/Preloader";
import Phaser from "phaser";
import {
  MIN_HEIGHT,
  MIN_WIDTH,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  isMobileLayout,
} from "./utils/layout";
import { COLORS } from "./utils/theme";

const mobileAtBoot = isMobileLayout();

const config = {
  type: Phaser.AUTO,
  parent: "game-container",
  backgroundColor: COLORS.background,
  expandParent: false,
  scale: {
    width: LOGICAL_WIDTH,
    height: LOGICAL_HEIGHT,
    mode: mobileAtBoot ? Phaser.Scale.RESIZE : Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    ...(mobileAtBoot
      ? {}
      : {
          min: { width: MIN_WIDTH, height: MIN_HEIGHT },
          max: { width: LOGICAL_WIDTH, height: LOGICAL_HEIGHT },
        }),
  },
  scene: [Boot, Preloader, MainMenu, GameScene],
};

const StartGame = (parent) => {
  return new Phaser.Game({ ...config, parent });
};

export default StartGame;

