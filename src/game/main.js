import { Boot } from './scenes/Boot';
import { Game } from './scenes/Game';
import { GameOver } from './scenes/GameOver';
import { MainMenu } from './scenes/MainMenu';
import Phaser from 'phaser';

// #region agent log
fetch('http://127.0.0.1:7676/ingest/3571e853-237c-495a-a0f3-03490b96c458',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'552cf9'},body:JSON.stringify({sessionId:'552cf9',runId:'pre-fix',hypothesisId:'D',location:'src/game/main.js:5',message:'main.js default import evaluated',data:{phaserType:typeof Phaser,hasGame:typeof Phaser?.Game,hasAUTO:Phaser?.AUTO},timestamp:Date.now()})}).catch(()=>{});
// #endregion
import { Preloader } from './scenes/Preloader';

// Find out more information about the Game Config at:
// https://docs.phaser.io/api-documentation/typedef/types-core#gameconfig
const config = {
    type: Phaser.AUTO,
    width: 1024,
    height: 768,
    parent: 'game-container',
    backgroundColor: '#028af8',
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
