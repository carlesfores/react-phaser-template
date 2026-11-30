import { useEffect, useRef, useState } from 'react';
import Box from "./components/Box";
import { Game } from './features/game/Game';
import { EventBus } from './features/game/utils/EventBus';
import { isMobileLayout } from './features/game/utils/layout';

function App() {
  const phaserRef = useRef();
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

    if (scene) {
      scene.changeScene();
    }
  }

  // Event emitted from the PhaserGame component
  const currentScene = (scene) => {
    console.log(scene);
  }

  const flexStyle = {
    alignItems: 'center',
    display: 'flex',
    gap: '6px',
    justifyContent: 'space-between'
  }

  return (
    <>
      <Game ref={phaserRef} currentActiveScene={currentScene} />

      <div id="react-ui">
        <Box>
          <div style={flexStyle}>
            <div>{viewport.mobile ? 'Mobile' : 'Desktop'} camera: {viewport.width}×{viewport.height}</div>
            <button className="button" onClick={changeScene}>Change Scene</button>
          </div>
        </Box>
      </div>
    </>
  )
}

export default App
