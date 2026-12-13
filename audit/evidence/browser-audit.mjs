// Audit harness only: imports production modules unchanged. Synthetic input;
// Chromium is muted at the browser level, with no real microphone permission.
import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const playwrightPath = process.env.HEARLINK_PLAYWRIGHT_PATH;
if (!playwrightPath) throw new Error('Set HEARLINK_PLAYWRIGHT_PATH to an already installed playwright/index.mjs');
const { chromium } = await import(pathToFileURL(playwrightPath));
const wav = Buffer.alloc(44 + 48000 * 2 * 3);
wav.write('RIFF'); wav.writeUInt32LE(wav.length - 8, 4); wav.write('WAVEfmt ', 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22); wav.writeUInt32LE(48000, 24); wav.writeUInt32LE(96000, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write('data', 36); wav.writeUInt32LE(wav.length - 44, 40);
for (let i = 0; i < (wav.length - 44) / 2; i++) wav.writeInt16LE(Math.round(32767 * 0.05 * Math.sin(2 * Math.PI * 1000 * i / 48000)), 44 + 2 * i);
const wavPath = join(tmpdir(), 'hearlink-audit-synthetic.wav'); await writeFile(wavPath, wav);
const browser = await chromium.launch({ headless: true, args: ['--mute-audio', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream', `--use-file-for-fake-audio-capture=${wavPath}`] });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
page.setDefaultTimeout(10000);
const errors = []; page.on('pageerror', e => errors.push(e.message));
const results = { environment: { browser: browser.version(), input: 'Generated 1 kHz sine, peak 0.05; fake capture, no physical microphone', audibleOutput: 'Disabled with Chromium --mute-audio', context: 'Linux desktop Chromium, NOT iOS', origin: 'http://127.0.0.1:5177' } };
try {
  await page.goto(results.environment.origin);
  results.rendering = await page.evaluate(() => ({ secureContext: isSecureContext, mediaDevices: Boolean(navigator.mediaDevices?.getUserMedia), horizontalOverflow: document.documentElement.scrollWidth > innerWidth, start: document.querySelector('#engine-status').textContent }));
  await page.click('#start-stop'); await page.waitForFunction(() => document.querySelector('#start-stop').getAttribute('aria-pressed') === 'true'); await page.waitForTimeout(400);
  results.uiLive = await page.locator('#level-text').textContent();
  await page.click('#start-stop');
  results.engine = await page.evaluate(async () => {
    const { AudioEngine } = await import('/src/audio/audio-engine.js');
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    const engine = new AudioEngine(); window.auditEngine = engine;
    const streams = []; const original = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async constraints => { const stream = await original(constraints); streams.push(stream); return stream; };
    const out = {};
    await engine.start('live'); await wait(500);
    out.live = { state: engine.context.state, running: engine.running, limiter: engine.nodes.limiter.constructor.name, raw: engine.getMicrophoneInputMetrics(), output: engine.getProcessedOutputMetrics(), sampleRate: engine.context.sampleRate, baseLatency: engine.context.baseLatency };
    engine.setMaster(0); await wait(400); out.masterZero = { raw: engine.getMicrophoneInputMetrics(), output: engine.getProcessedOutputMetrics() };
    engine.setMaster(0.42); await engine.context.suspend(); await wait(30); out.suspended = { recovery: engine.needsRecovery, state: engine.context.state };
    await engine.recover(); await wait(200); out.recovered = { recovery: engine.needsRecovery, state: engine.context.state, running: engine.running };
    let track = engine.mic.stream.getAudioTracks()[0]; track.dispatchEvent(new Event('mute')); out.syntheticTrackMute = { recovery: engine.needsRecovery, running: engine.running };
    let routeEvents = 0; engine.audioSession.addEventListener('routechange', () => routeEvents++);
    navigator.mediaDevices.dispatchEvent(new Event('devicechange')); navigator.mediaDevices.dispatchEvent(new Event('devicechange'));
    out.syntheticDeviceChanges = { eventsReceived: routeEvents, recovery: engine.needsRecovery };
    await engine.recover();
    for (const mode of ['media', 'mixed', 'live', 'media', 'mixed']) { await engine.setMode(mode); }
    out.sequentialModes = { activeTracks: streams.flatMap(s => s.getTracks()).filter(t => t.readyState === 'live').length };
    engine.stop(); out.normalStop = { activeTracks: streams.flatMap(s => s.getTracks()).filter(t => t.readyState === 'live').length, running: engine.running };
    // Delay acquisition to reproduce clicking Stop while permission is pending.
    let release; navigator.mediaDevices.getUserMedia = async constraints => { await new Promise(resolve => release = resolve); const s = await original(constraints); streams.push(s); return s; };
    const pending = engine.start('live'); while (!release) await wait(5); engine.stop(); release(); await pending;
    out.stopDuringCapture = { runningAfterStop: engine.running, activeTracks: streams.flatMap(s => s.getTracks()).filter(t => t.readyState === 'live').length };
    engine.stop(); navigator.mediaDevices.getUserMedia = async constraints => { const s = await original(constraints); streams.push(s); return s; };
    await Promise.all([engine.start('live'), engine.start('live')]); engine.stop();
    out.concurrentStarts = { activeTracksAfterStop: streams.flatMap(s => s.getTracks()).filter(t => t.readyState === 'live').length };
    streams.forEach(s => s.getTracks().forEach(t => t.stop())); navigator.mediaDevices.getUserMedia = original; engine.destroy();
    const fresh = new AudioEngine(); await fresh.start('media'); await fresh.context.suspend(); await wait(20); out.mediaOnlySuspension = { state: fresh.context.state, recovery: fresh.needsRecovery }; fresh.destroy();
    return out;
  });
  // Test genuine local-file playback and the UI's live-mode media gate.
  await page.locator('#media-file').setInputFiles({ name: 'synthetic.wav', mimeType: 'audio/wav', buffer: wav });
  await page.click('[data-mode="media"]'); await page.click('#start-stop'); await page.click('#media-play'); await page.waitForTimeout(500);
  results.mediaOutput = await page.locator('#processed-level').textContent();
  await page.click('[data-mode="live"]'); await page.click('#media-play'); await page.waitForTimeout(500);
  results.mediaProgressWhileLive = await page.locator('#seek').inputValue();
  await page.click('#start-stop');
  // Denial injected at browser API boundary, not a real permission decision.
  await page.evaluate(() => navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException('Audit injected denial', 'NotAllowedError')));
  await page.click('#start-stop'); await page.waitForTimeout(100);
  results.injectedDenial = { message: await page.locator('#error').textContent(), pressed: await page.locator('#start-stop').getAttribute('aria-pressed') };
  results.pageErrors = errors;
} finally { await browser.close(); }
await writeFile(new URL('./browser-results.json', import.meta.url), JSON.stringify(results, null, 2) + '\n');
console.log(JSON.stringify(results, null, 2));
