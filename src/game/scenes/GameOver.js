import { EventBus } from '../EventBus';
import { Scene } from 'phaser';
import { fitBackground, getView, onViewResize } from '../responsive';

export class GameOver extends Scene
{
    constructor ()
    {
        super('GameOver');
    }

    create ()
    {
        this.cameras.main.setBackgroundColor(0xff0000);

        this.background = this.add.image(0, 0, 'background').setAlpha(0.5);

        this.title = this.add.text(0, 0, 'Game Over', {
            fontFamily: 'Arial Black', fontSize: 64, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
            align: 'center'
        }).setOrigin(0.5).setDepth(100);

        this.layout();
        onViewResize(this, () => this.layout());

        EventBus.emit('current-scene-ready', this);
    }

    layout ()
    {
        const { width, height, cx, cy } = getView(this);

        fitBackground(this.background, width, height);
        this.title.setPosition(cx, cy);
    }

    changeScene ()
    {
        this.scene.start('MainMenu');
    }
}
