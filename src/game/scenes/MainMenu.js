import { EventBus } from '../EventBus';
import { Scene } from 'phaser';
import { fitBackground, getView, onViewResize } from '../responsive';

export class MainMenu extends Scene
{
    logoTween;

    constructor ()
    {
        super('MainMenu');
    }

    create ()
    {
        this.background = this.add.image(0, 0, 'background');

        this.logo = this.add.image(0, 0, 'logo').setDepth(100);

        this.title = this.add.text(0, 0, 'Main Menu', {
            fontFamily: 'Arial Black', fontSize: 38, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
            align: 'center'
        }).setDepth(100).setOrigin(0.5);

        this.layout();
        onViewResize(this, () => this.layout());

        EventBus.emit('current-scene-ready', this);
    }

    layout ()
    {
        const { width, height, cx } = getView(this);

        fitBackground(this.background, width, height);

        this.logo.setPosition(cx, height * 0.4);
        this.title.setPosition(cx, height * 0.62);

        if (this.logoTween)
        {
            const wasPlaying = this.logoTween.isPlaying();

            this.logoTween.stop();
            this.logoTween = null;

            if (wasPlaying)
            {
                this.startLogoTween();
            }
        }
    }

    changeScene ()
    {
        if (this.logoTween)
        {
            this.logoTween.stop();
            this.logoTween = null;
        }

        this.scene.start('Game');
    }

    moveLogo (reactCallback)
    {
        this.reactCallback = reactCallback;

        if (this.logoTween)
        {
            if (this.logoTween.isPlaying())
            {
                this.logoTween.pause();
            }
            else
            {
                this.logoTween.play();
            }

            return;
        }

        this.startLogoTween();
    }

    startLogoTween ()
    {
        const { width, height } = getView(this);
        const targetX = Math.max(width - 64, 64);
        const targetY = Math.max(64, height * 0.12);

        this.logoTween = this.tweens.add({
            targets: this.logo,
            x: { value: targetX, duration: 3000, ease: 'Back.easeInOut' },
            y: { value: targetY, duration: 1500, ease: 'Sine.easeOut' },
            yoyo: true,
            repeat: -1,
            onUpdate: () => {

                if (this.reactCallback)
                {
                    this.reactCallback({
                        x: Math.floor(this.logo.x),
                        y: Math.floor(this.logo.y)
                    });
                }

            }
        });
    }
}
