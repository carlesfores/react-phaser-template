import Phaser from 'phaser';

export const LOGICAL_WIDTH = 1024;
export const LOGICAL_HEIGHT = 768;
export const MIN_WIDTH = 800;
export const MIN_HEIGHT = 600;

// Touch devices up to tablet width use a viewport-sized camera. A narrow desktop
// window still uses the desktop layout, so the 800x600 minimum can clamp it.
export const MOBILE_QUERY = '(pointer: coarse) and (max-width: 1024px)';

export const isMobileLayout = () => window.matchMedia(MOBILE_QUERY).matches;

export function applyLayout (game)
{
    if (!game?.scale?.canvas)
    {
        return false;
    }

    const scale = game.scale;
    const mobile = isMobileLayout();

    // Keep CENTER_BOTH in both modes: NO_CENTER would leave stale FIT margins.
    scale.autoCenter = Phaser.Scale.CENTER_BOTH;

    if (mobile)
    {
        scale.scaleMode = Phaser.Scale.RESIZE;
        scale.displaySize.setAspectMode(Phaser.Structs.Size.NONE);
        scale.displaySize.setMin(0, 0);
        scale.displaySize.setMax(Number.MAX_VALUE, Number.MAX_VALUE);

        // The RESIZE branch does not clear inline styles left behind by FIT.
        game.canvas.style.width = '';
        game.canvas.style.height = '';

        scale.refresh();
    }
    else
    {
        scale.scaleMode = Phaser.Scale.FIT;
        scale.displaySize.setAspectMode(Phaser.Structs.Size.FIT);
        scale.displaySize.setMax(LOGICAL_WIDTH, LOGICAL_HEIGHT);
        scale.displaySize.setMin(MIN_WIDTH, MIN_HEIGHT);
        scale.setGameSize(LOGICAL_WIDTH, LOGICAL_HEIGHT);
    }

    return mobile;
}
