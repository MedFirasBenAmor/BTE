import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const playwrightPath = process.env.HEARLINK_PLAYWRIGHT_PATH || '/home/ziii/.npm/_npx/e41f203b7505f1fb/node_modules/playwright/index.mjs';
const { chromium } = await import(pathToFileURL(playwrightPath));
const browser = await chromium.launch({ headless: true, args: ['--mute-audio', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
const cases = ['context-creation', 'resume', 'get-user-media', 'worklet-loading', 'graph-construction', 'processorerror', 'media-error', 'output-routing', 'mode-transition', 'recovery', 'destruction'];
const results = {};
for (const failure of cases) {
  const page = await browser.newPage(); page.setDefaultTimeout(15000); await page.goto('http://127.0.0.1:5177/');
  results[failure] = await page.evaluate(async (kind) => {
    const { AudioEngine } = await import('/src/audio/audio-engine.js'); const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms)); const originalContext = window.AudioContext; const originalGetUserMedia = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); const out = { kind }; let engine;
    const activeTracks = (engine) => engine.mic.stream?.getTracks?.().filter((track) => track.readyState === 'live').length || 0;
    try {
      if (kind === 'context-creation') { window.AudioContext = class { constructor() { throw new Error('injected context failure'); } }; }
      if (kind === 'worklet-loading') { const Native = window.AudioContext; window.AudioContext = class extends Native { constructor(...args) { super(...args); this.audioWorklet.addModule = async () => { throw new Error('injected worklet failure'); }; } }; }
      if (kind === 'graph-construction') { const Native = window.AudioContext; window.AudioContext = class extends Native { createGain() { throw new Error('injected graph failure'); } }; }
      engine = new AudioEngine();
      if (kind === 'get-user-media') navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('injected capture failure', 'NotAllowedError'); };
      if (kind === 'resume') { await engine.initialize(); engine.context.resume = async () => { throw new Error('injected resume failure'); }; }
      if (kind === 'processorerror') { await engine.start('media'); engine.nodes.limiter.dispatchEvent(new Event('processorerror')); await wait(20); }
      else if (kind === 'media-error') { await engine.initialize(); engine.media.element.dispatchEvent(new Event('error')); await wait(20); }
      else if (kind === 'output-routing') { await engine.initialize(); engine.outputRouter.context.setSinkId = async () => { throw new Error('injected route failure'); }; await engine.setOutputDevice('injected-output'); }
      else if (kind === 'mode-transition') { await engine.start('live'); navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('injected transition failure', 'NotAllowedError'); }; await engine.setMode('mixed'); }
      else if (kind === 'recovery') { await engine.start('media'); await engine.context.suspend(); await wait(20); engine.context.resume = async () => { throw new Error('injected recovery failure'); }; await engine.recover(); }
      else if (kind === 'destruction') { await engine.start('media'); engine.destroy(); }
      else await engine.start(kind === 'get-user-media' ? 'live' : 'media');
    } catch (error) { out.thrown = error.message; }
    if (engine) { out.state = engine.state; out.running = engine.running; out.needsRecovery = engine.needsRecovery; out.context = engine.context?.state || 'closed-or-uninitialized'; out.liveTracks = activeTracks(engine); out.gate = engine.getDiagnostics().output.gate; out.protection = engine.getDiagnostics().engine.protection; if (kind !== 'destruction' && !engine.destroyed) engine.destroy(); }
    navigator.mediaDevices.getUserMedia = originalGetUserMedia; window.AudioContext = originalContext; return out;
  }, failure);
  await page.close();
}
await browser.close(); await writeFile('verification/f09-error-injection-results.json', JSON.stringify(results, null, 2) + '\n'); console.log(JSON.stringify(results, null, 2));
