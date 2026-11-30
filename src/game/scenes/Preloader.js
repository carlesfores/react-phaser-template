import { Scene } from 'phaser';
import { fitBackground, getView, onViewResize } from '../responsive';

export class Preloader extends Scene
{
    constructor ()
    {
        super('Preloader');
    }

    init ()
    {
        //  We loaded this image in our Boot Scene, so we can display it here
        this.background = this.add.image(0, 0, 'background');

        //  A simple progress bar. This is the outline of the bar.
        this.barOutline = this.add.rectangle(0, 0, 468, 32).setStrokeStyle(1, 0xffffff);

        //  The bar itself grows from the left based on the % of progress.
        this.bar = this.add.rectangle(0, 0, 4, 28, 0xffffff).setOrigin(0, 0.5);

        this.layout();
        onViewResize(this, () => this.layout());

        //  Use the 'progress' event emitted by the LoaderPlugin to update the loading bar
        this.load.on('progress', (progress) => {

            this.updateProgress(progress);

        });
    }

    layout ()
    {
        const { width, height, cx, cy } = getView(this);

        fitBackground(this.background, width, height);

        const barWidth = Math.min(468, Math.max(160, width - 48));

        this.barOutline.setPosition(cx, cy).setSize(barWidth, 32);
        this.bar.setPosition(cx - barWidth / 2, cy);
        this.barMaxWidth = barWidth - 8;

        this.updateProgress(this.progress || 0);
    }

    updateProgress (progress)
    {
        this.progress = progress;
        this.bar.width = 4 + ((this.barMaxWidth || 460) * progress);
    }

    preload ()
    {
        //  Load the assets for the game - Replace with your own assets
        this.load.setPath('assets');

        this.load.image('logo', 'logo.png');
        this.load.image('star', 'star.png');
    }

    create ()
    {
        //  When all the assets have loaded, it's often worth creating global objects here that the rest of the game can use.
        //  For example, you can define global animations here, so we can use them in other scenes.

        //  Move to the MainMenu. You could also swap this for a Scene Transition, such as a camera fade.
        this.scene.start('MainMenu');
    }
}
