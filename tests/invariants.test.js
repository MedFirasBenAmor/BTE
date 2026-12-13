import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const engine = await readFile(new URL('../src/audio/audio-engine.js', import.meta.url), 'utf8');
const microphone = await readFile(new URL('../src/audio/microphone.js', import.meta.url), 'utf8');
const limiter = await readFile(new URL('../src/audio/limiter-processor.js', import.meta.url), 'utf8');
const html = await readFile(new URL('../index.html', import.meta.url), 'utf8');

test('project exposes the expected app entry point and one managed context', () => {
  assert.match(html, /src="\/src\/main\.js"/);
  assert.equal((engine.match(/new AudioContextClass/g) || []).length, 1);
  assert.match(microphone, /getUserMedia/);
  assert.match(engine, /rawMicAnalyser/);
  assert.match(engine, /getFloatTimeDomainData/);
  assert.match(engine, /AudioSessionManager/);
  assert.match(engine, /setMode\(mode\)/);
  assert.match(engine, /createDynamicsCompressor/);
});

test('limiter source has a bounded ceiling and processor registration', () => {
  assert.match(limiter, /ceiling = 0\.89/);
  assert.match(limiter, /registerProcessor\('hearlink-limiter'/);
  assert.match(limiter, /Math\.max\(-ceiling, Math\.min\(ceiling/);
  assert.match(limiter, /Number\.isFinite/);
  assert.doesNotMatch(engine, /createWaveShaper/);
});

test('remediation invariants cover cancellation, strict modes and diagnostics privacy', () => {
  assert.match(engine, /STALE_AUDIO_OPERATION/);
  assert.match(engine, /generation/);
  assert.match(engine, /playMedia\(\)/);
  assert.match(engine, /AudioOutputRouter/);
  assert.match(engine, /events: this\.eventHistory\.slice\(-100\)/);
});
