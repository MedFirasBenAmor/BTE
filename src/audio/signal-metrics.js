export function dbfs(value) {
  return value > 0 ? 20 * Math.log10(value) : -Infinity;
}

export function calculateSignalMetrics(samples, { clipThreshold = 0.999 } = {}) {
  if (!samples?.length) {
    return { rms: 0, peak: 0, rmsDbfs: -Infinity, peakDbfs: -Infinity, clippingCount: 0, dcOffset: 0, sampleCount: 0 };
  }
  let sum = 0;
  let sumSquares = 0;
  let peak = 0;
  let clippingCount = 0;
  for (const sample of samples) {
    const value = Number.isFinite(sample) ? sample : 0;
    sum += value;
    sumSquares += value * value;
    peak = Math.max(peak, Math.abs(value));
    if (Math.abs(value) >= clipThreshold) clippingCount += 1;
  }
  const rms = Math.sqrt(sumSquares / samples.length);
  return {
    rms,
    peak,
    rmsDbfs: dbfs(rms),
    peakDbfs: dbfs(peak),
    clippingCount,
    dcOffset: sum / samples.length,
    sampleCount: samples.length
  };
}

export function formatDbfs(value) {
  return Number.isFinite(value) ? `${value.toFixed(1)} dBFS` : '−∞ dBFS';
}
