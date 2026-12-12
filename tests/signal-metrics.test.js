import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateSignalMetrics, dbfs } from '../src/audio/signal-metrics.js';

test('calculates PCM RMS, peak, clipping count, and DC offset', () => {
  const metrics = calculateSignalMetrics(new Float32Array([0.5, -0.5, 1, -1]));
  assert.equal(metrics.peak, 1);
  assert.equal(metrics.clippingCount, 2);
  assert.equal(metrics.dcOffset, 0);
  assert.ok(Math.abs(metrics.rms - Math.sqrt(0.625)) < 1e-6);
});

test('converts linear full scale to dBFS and treats silence as negative infinity', () => {
  assert.equal(dbfs(1), 0);
  assert.ok(Math.abs(dbfs(0.06) + 24.4369) < 0.001);
  assert.equal(calculateSignalMetrics(new Float32Array(8)).rmsDbfs, -Infinity);
});
