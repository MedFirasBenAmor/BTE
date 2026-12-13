import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const { chromium } = await import(pathToFileURL(process.env.HEARLINK_PLAYWRIGHT_PATH));
const browser = await chromium.launch({ headless: true, args: ['--mute-audio', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
const page = await browser.newPage();
const out = { environment: { browser: browser.version(), kind: 'Desktop Chromium; offline DSP render and short renderer metrics only' } };
try {
  await page.goto('http://127.0.0.1:5177');
  out.render = await page.evaluate(async () => {
    const { AudioEngine } = await import('/src/audio/audio-engine.js'); const { limiterProcessorSource } = await import('/src/audio/limiter-processor.js');
    const results = [];
    for (const rate of [44100, 48000]) for (const fallback of [false, true]) {
      const c = new OfflineAudioContext(1, rate, rate); const buffer = c.createBuffer(1, rate, rate); const samples = buffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = 2 * Math.sin(2 * Math.PI * 997 * i / rate);
      const source = c.createBufferSource(); source.buffer = buffer; let limiter;
      if (fallback) { limiter = c.createWaveShaper(); limiter.curve = new AudioEngine().makeSoftClipCurve(); limiter.oversample = '4x'; }
      else { const url = URL.createObjectURL(new Blob([limiterProcessorSource], { type: 'application/javascript' })); await c.audioWorklet.addModule(url); URL.revokeObjectURL(url); limiter = new AudioWorkletNode(c, 'hearlink-limiter'); }
      source.connect(limiter).connect(c.destination); source.start(); const rendered = (await c.startRendering()).getChannelData(0); let peak = 0; let aboveUnity = 0; for (const x of rendered) { peak = Math.max(peak, Math.abs(x)); if (Math.abs(x) > 1) aboveUnity++; }
      results.push({ rate, fallback, peak, aboveUnity, expectedWorkletCeilingHeld: peak <= 0.890001 });
    }
    return results;
  });
  const cdp = await page.context().newCDPSession(page); await cdp.send('Performance.enable');
  const snapshot = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.filter(m => ['TaskDuration', 'JSHeapUsedSize', 'Nodes', 'JSEventListeners'].includes(m.name)).map(m => [m.name, m.value]));
  out.before = await snapshot();
  await page.evaluate(async () => { const { AudioEngine } = await import('/src/audio/audio-engine.js'); window.resourceEngine = new AudioEngine(); window.resourceEngine.setMaster(0); await window.resourceEngine.start('live'); });
  await page.waitForTimeout(5000); out.afterFiveSecondsLive = await snapshot();
  await page.evaluate(() => window.resourceEngine.destroy());
  out.limitations = 'TaskDuration is renderer main-thread task time, not whole-process/audio-thread CPU. Heap is a short observation, not a leak or iPhone energy benchmark. No physical sound output.';
} finally { await browser.close(); }
await writeFile(new URL('./render-results.json', import.meta.url), JSON.stringify(out, null, 2) + '\n'); console.log(JSON.stringify(out, null, 2));
