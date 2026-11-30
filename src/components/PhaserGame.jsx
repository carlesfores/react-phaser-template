import { forwardRef, useEffect, useLayoutEffect, useRef } from 'react';
import Phaser from 'phaser';
import StartGame from '../game/main';
import { EventBus } from '../game/EventBus';
import { MOBILE_QUERY, applyLayout, isMobileLayout } from '../game/layout';

export const PhaserGame = forwardRef(function PhaserGame ({ currentActiveScene }, ref)
{
    const game = useRef();

    // Create the game inside a useLayoutEffect hook to avoid the game being created outside the DOM
    useLayoutEffect(() => {

        if (game.current !== undefined)
        {
            return undefined;
        }

        const instance = StartGame("game-container");

        game.current = instance;

        if (ref)
        {
            ref.current = { game: instance, scene: null };
        }

        const mediaQuery = window.matchMedia(MOBILE_QUERY);

        const emitViewport = (gameSize) => {

            const size = gameSize || instance.scale.gameSize;

            EventBus.emit('viewport-resize', {
                width: size.width,
                height: size.height,
                mobile: isMobileLayout()
            });

        }

        const onScaleResize = (gameSize) => emitViewport(gameSize);
        const onMediaChange = () => applyLayout(instance);

        const onReady = () => {

            // ScaleManager parses its config on BOOT, after `new Phaser.Game` returns.
            applyLayout(instance);
            emitViewport();

            instance.scale.on(Phaser.Scale.Events.RESIZE, onScaleResize);
            mediaQuery.addEventListener('change', onMediaChange);

        }

        instance.events.once(Phaser.Core.Events.READY, onReady);

        return () => {

            mediaQuery.removeEventListener('change', onMediaChange);
            instance.scale.off(Phaser.Scale.Events.RESIZE, onScaleResize);
            instance.events.off(Phaser.Core.Events.READY, onReady);

            if (game.current === instance)
            {
                instance.destroy(true);
                game.current = undefined;
            }

        }

    }, [ref]);

    useEffect(() => {

        const onCurrentSceneReady = (currentScene) => {

            if (currentActiveScene instanceof Function)
            {
                currentActiveScene(currentScene);
            }

            if (ref)
            {
                ref.current.scene = currentScene;
            }

        }

        EventBus.on('current-scene-ready', onCurrentSceneReady);

        return () => {

            EventBus.removeListener('current-scene-ready', onCurrentSceneReady);

        }

    }, [currentActiveScene, ref])

    return (
        <div id="game-container"></div>
    );

});
