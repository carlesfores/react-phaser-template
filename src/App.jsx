import { useEffect, useRef, useState } from 'react';

import Phaser from 'phaser';

import { PhaserGame } from './components/PhaserGame';
import { EventBus } from './game/EventBus';
import { isMobileLayout } from './game/layout';

function App ()
{
    // The sprite can only be moved in the MainMenu Scene
    const [canMoveSprite, setCanMoveSprite] = useState(true);

    //  References to the PhaserGame component (game and scene are exposed)
    const phaserRef = useRef();
    const [spritePosition, setSpritePosition] = useState({ x: 0, y: 0 });
    const [viewport, setViewport] = useState(() => ({
        width: window.innerWidth,
        height: window.innerHeight,
        mobile: isMobileLayout()
    }));

    useEffect(() => {

        const onViewportResize = (size) => setViewport(size);

        EventBus.on('viewport-resize', onViewportResize);

        return () => {

            EventBus.removeListener('viewport-resize', onViewportResize);

        }

    }, []);

    const changeScene = () => {

        const scene = phaserRef.current.scene;

        if (scene)
        {
            scene.changeScene();
        }
    }

    const moveSprite = () => {

        const scene = phaserRef.current.scene;

        if (scene && scene.scene.key === 'MainMenu')
        {
            // Get the update logo position
            scene.moveLogo(({ x, y }) => {

                setSpritePosition({ x, y });

            });
        }
    }

    const addSprite = () => {

        const scene = phaserRef.current.scene;

        if (scene)
        {
            // Add more stars
            const x = Phaser.Math.Between(64, scene.scale.width - 64);
            const y = Phaser.Math.Between(64, scene.scale.height - 64);

            //  `add.sprite` is a Phaser GameObjectFactory method and it returns a Sprite Game Object instance
            const star = scene.add.sprite(x, y, 'star');

            //  ... which you can then act upon. Here we create a Phaser Tween to fade the star sprite in and out.
            //  You could, of course, do this from within the Phaser Scene code, but this is just an example
            //  showing that Phaser objects and systems can be acted upon from outside of Phaser itself.
            scene.add.tween({
                targets: star,
                duration: 500 + Math.random() * 1000,
                alpha: 0,
                yoyo: true,
                repeat: -1
            });
        }
    }

    // Event emitted from the PhaserGame component
    const currentScene = (scene) => {
        setCanMoveSprite(scene.scene.key !== 'MainMenu');
    }

    return (
        <>
            <PhaserGame ref={phaserRef} currentActiveScene={currentScene} />
            <div id="react-ui">
                <div className="ui-panel ui-safe">
                    <div className="viewport-info">
                        {viewport.mobile ? 'Mobile' : 'Desktop'} camera: {viewport.width}×{viewport.height}
                    </div>
                    <div>
                        <button className="button" onClick={changeScene}>Change Scene</button>
                    </div>
                    <div>
                        <button disabled={canMoveSprite} className="button" onClick={moveSprite}>Toggle Movement</button>
                    </div>
                    <div className="spritePosition">Sprite Position:
                        <pre>{`{\n  x: ${spritePosition.x}\n  y: ${spritePosition.y}\n}`}</pre>
                    </div>
                    <div>
                        <button className="button" onClick={addSprite}>Add New Sprite</button>
                    </div>
                </div>
            </div>
        </>
    )
}

export default App
