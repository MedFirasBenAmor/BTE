import test from 'node:test';
import assert from 'node:assert/strict';
import { buildMicrophoneConstraints, isIOS, shouldUseBrowserDefault } from '../src/audio/platform.js';
import { calculateSignalMetrics } from '../src/audio/signal-metrics.js';
import { AudioSessionManager, sessionTypeForMode } from '../src/audio/audio-session.js';
import { MicrophoneSource } from '../src/audio/microphone.js';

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
test('audio session uses safe mode mappings and preserves browser fallback', async () => {
  const session = { type: 'auto', state: 'active' }; const manager = new AudioSessionManager({ audioSession: session }); await manager.setMode('live'); assert.equal(session.type, 'play-and-record'); await manager.setMode('media'); assert.equal(session.type, 'playback'); assert.equal(sessionTypeForMode('idle'), 'auto'); assert.equal((await new AudioSessionManager({}).setMode('live')).supported, false);
});
test('floating-point microphone metrics retain RMS and peak independently of master gain', () => {
  const metrics = calculateSignalMetrics(Float32Array.from([0.5, -0.5, 0.5, -0.5])); assert.equal(metrics.peak, 0.5); assert.equal(metrics.rms, 0.5); assert.ok(Math.abs(metrics.rmsDbfs + 6.0206) < 0.01); assert.equal(metrics.clippingCount, 0);
});
