// #region agent log
const log = (hypothesisId, message, data) => {
    fetch('http://127.0.0.1:7676/ingest/3571e853-237c-495a-a0f3-03490b96c458', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': '552cf9' },
        body: JSON.stringify({
            sessionId: '552cf9',
            runId: 'pre-fix',
            hypothesisId,
            location: 'src/debugPhaserProbe.js',
            message,
            data,
            timestamp: Date.now()
        })
    }).catch(() => {});
};

import('phaser')
    .then((mod) => {
        const keys = Object.keys(mod);
        log('A', 'dynamic phaser import resolved', {
            hasDefault: Object.prototype.hasOwnProperty.call(mod, 'default'),
            defaultType: typeof mod.default,
            hasEvents: Object.prototype.hasOwnProperty.call(mod, 'Events'),
            eventEmitterType: typeof mod.Events?.EventEmitter,
            hasGame: Object.prototype.hasOwnProperty.call(mod, 'Game'),
            hasScene: Object.prototype.hasOwnProperty.call(mod, 'Scene'),
            keyCount: keys.length,
            keysSample: keys.slice(0, 12)
        });
    })
    .catch((err) => {
        log('E', 'dynamic phaser import threw', {
            name: err?.name,
            message: err?.message
        });
    });
// #endregion
