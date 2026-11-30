import { Boot } from './scenes/Boot';
import { Game } from './scenes/Game';
import { GameOver } from './scenes/GameOver';
import { MainMenu } from './scenes/MainMenu';
import { Preloader } from './scenes/Preloader';
import Phaser from 'phaser';
import {
    MIN_HEIGHT,
    MIN_WIDTH,
    LOGICAL_HEIGHT,
    LOGICAL_WIDTH,
    isMobileLayout
} from './layout';

// Find out more information about the Game Config at:
// https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
const mobileAtBoot = isMobileLayout();

const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#028af8',
    expandParent: false,
    scale: {
        width: LOGICAL_WIDTH,
        height: LOGICAL_HEIGHT,
        mode: mobileAtBoot ? Phaser.Scale.RESIZE : Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        ...(mobileAtBoot ? {} : {
            min: { width: MIN_WIDTH, height: MIN_HEIGHT },
            max: { width: LOGICAL_WIDTH, height: LOGICAL_HEIGHT }
        })
    },
    scene: [
        Boot,
        Preloader,
        MainMenu,
        Game,
        GameOver
    ]
};

const StartGame = (parent) => {

    return new Phaser.Game({ ...config, parent });

}

export default StartGame;
