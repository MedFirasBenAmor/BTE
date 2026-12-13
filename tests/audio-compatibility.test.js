import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMicrophoneConstraints, isIOS, shouldUseBrowserDefault } from '../src/audio/platform.js';
import { calculateSignalMetrics } from '../src/audio/signal-metrics.js';
import { AudioSessionManager, sessionTypeForMode } from '../src/audio/audio-session.js';
import { MicrophoneSource } from '../src/audio/microphone.js';
import { AudioOutputRouter } from '../src/audio/audio-devices.js';
import { AudioEngine } from '../src/audio/audio-engine.js';

test('iOS and iPadOS detection includes touch-capable iPad desktop identity', () => {
  assert.equal(isIOS('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)'), true); assert.equal(isIOS('Mozilla/5.0', 'MacIntel', 5), true); assert.equal(isIOS('Mozilla/5.0 (Linux; Android 14)'), false);
});
test('iOS acquisition avoids latency and only requests supported constraints', () => {
  const constraints = buildMicrophoneConstraints({ ios: true, automaticProcessing: false, supported: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, latency: true } });
  assert.deepEqual(constraints, { audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
  assert.deepEqual(buildMicrophoneConstraints({ ios: false, supported: { latency: true } }), { audio: { latency: 0.01 } }); assert.equal(shouldUseBrowserDefault({ name: 'OverconstrainedError' }), true); assert.equal(shouldUseBrowserDefault({ name: 'NotAllowedError' }), false);
});
test('unsupported constrained capture retries browser-default audio once', async () => {
  const requests = []; const track = { getSettings: () => ({ sampleRate: 48000 }), getConstraints: () => ({}), getCapabilities: () => ({}) };
  const navigatorRef = { userAgent: 'Android', mediaDevices: { getSupportedConstraints: () => ({ latency: true }), getUserMedia: async (constraints) => { requests.push(constraints); if (requests.length === 1) { const error = new Error('unsupported'); error.name = 'OverconstrainedError'; throw error; } return { getAudioTracks: () => [track], getTracks: () => [track] }; } } };
  const source = new MicrophoneSource({ createMediaStreamSource: () => ({ disconnect() {} }) }, navigatorRef); const result = await source.start();
  assert.equal(result.fallbackUsed, true); assert.deepEqual(requests, [{ audio: { latency: 0.01 } }, { audio: true }]);
});
test('explicit microphone selection never silently falls back to another input', async () => {
  const requests = []; const track = { label: 'Selected input', getSettings: () => ({ deviceId: 'chosen' }), getConstraints: () => ({}), getCapabilities: () => ({}) };
  const navigatorRef = { userAgent: 'iPhone', mediaDevices: { getSupportedConstraints: () => ({ deviceId: true, echoCancellation: true }), getUserMedia: async (constraints) => { requests.push(constraints); const error = new Error('selection failed'); error.name = 'OverconstrainedError'; throw error; } } };
  const source = new MicrophoneSource(null, navigatorRef);
  await assert.rejects(source.acquire({ deviceId: 'chosen', inputPolicy: 'explicit' }), { code: 'INPUT_SELECTION_FAILED' });
  assert.deepEqual(requests, [{ audio: { deviceId: { exact: 'chosen' }, echoCancellation: false } }, { audio: { deviceId: { exact: 'chosen' } } }]);
});
test('audio session uses safe mode mappings and preserves browser fallback', async () => {
  const session = { type: 'auto', state: 'active' }; const manager = new AudioSessionManager({ audioSession: session }); await manager.setMode('live'); assert.equal(session.type, 'play-and-record'); await manager.setMode('media'); assert.equal(session.type, 'playback'); assert.equal(sessionTypeForMode('idle'), 'auto'); assert.equal((await new AudioSessionManager({}).setMode('live')).supported, false);
});
test('floating-point microphone metrics retain RMS and peak independently of master gain', () => {
  const metrics = calculateSignalMetrics(Float32Array.from([0.5, -0.5, 0.5, -0.5])); assert.equal(metrics.peak, 0.5); assert.equal(metrics.rms, 0.5); assert.ok(Math.abs(metrics.rmsDbfs + 6.0206) < 0.01); assert.equal(metrics.clippingCount, 0);
});
test('output routing reports unsupported selection instead of claiming success', async () => {
  const router = new AudioOutputRouter({ destination: {} });
  const result = await router.setOutput('bluetooth-device');
  assert.equal(result.success, false); assert.equal(result.reason, 'unsupported'); assert.equal(router.snapshot().mode, 'system-managed');
});
test('output routing reports rejected sink changes', async () => {
  const router = new AudioOutputRouter({ setSinkId: async () => { throw new Error('denied'); } });
  const result = await router.setOutput('bluetooth-device');
  assert.equal(result.success, false); assert.equal(result.reason, 'rejected');
});
test('session observation remains active for repeated device changes and removes listeners', () => {
  const listeners = new Map(); let routeEvents = 0;
  const mediaDevices = { addEventListener: (type, fn) => listeners.set(type, fn), removeEventListener: (type, fn) => { if (listeners.get(type) === fn) listeners.delete(type); } };
  const manager = new AudioSessionManager({ mediaDevices }); manager.addEventListener('routechange', () => { routeEvents += 1; }); manager.observe({ addEventListener() {}, removeEventListener() {} }, null); listeners.get('devicechange')(); listeners.get('devicechange')(); assert.equal(routeEvents, 2); manager.clearObservation(); assert.equal(listeners.has('devicechange'), false);
});
test('microphone ownership is released across 100 synthetic acquisition cycles', async () => {
  let liveTracks = 0; const navigatorRef = { userAgent: 'Android', mediaDevices: { getSupportedConstraints: () => ({}), getUserMedia: async () => { const track = { readyState: 'live', stop() { this.readyState = 'ended'; liveTracks -= 1; }, getSettings: () => ({}) }; liveTracks += 1; return { getAudioTracks: () => [track], getTracks: () => [track] }; } } };
  const source = new MicrophoneSource(null, navigatorRef);
  for (let i = 0; i < 100; i += 1) { const capture = await source.acquire(); source.disposeCapture(capture); }
  assert.equal(liveTracks, 0);
});
test('diagnostic event history is bounded and redacts identifiers', () => {
  const engine = new AudioEngine({});
  for (let i = 0; i < 120; i += 1) engine.record('TEST', { deviceId: 'private', label: 'private', safe: i });
  const report = JSON.stringify(engine.getDiagnostics());
  assert.equal(engine.eventHistory.length, 100); assert.doesNotMatch(report, /private/); assert.match(report, /safe/);
});
