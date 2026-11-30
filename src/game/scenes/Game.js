import { EventBus } from "../EventBus";
import { Scene } from "phaser";
import { fitBackground, getView, onViewResize } from "../responsive";

export class Game extends Scene {
    constructor() {
        super("Game");
    }

    create() {
        this.cameras.main.setBackgroundColor(0x00ff00);

        this.background = this.add.image(0, 0, "background").setAlpha(0.5);

        this.message = this.add
            .text(0, 0, "Make something fun!\nand share it with us:\nsupport@phaser.io", {
                fontFamily: "Arial Black",
                fontSize: 38,
                color: "#ffffff",
                stroke: "#000000",
                strokeThickness: 8,
                align: "center",
            })
            .setOrigin(0.5)
            .setDepth(100);

        this.layout();
        onViewResize(this, () => this.layout());

        EventBus.emit("current-scene-ready", this);
    }

    layout() {
        const { width, height, cx, cy } = getView(this);

        fitBackground(this.background, width, height);
        this.message.setPosition(cx, cy);
    }

    changeScene() {
        this.scene.start("GameOver");
    }
}
