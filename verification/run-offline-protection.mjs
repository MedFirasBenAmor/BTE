import { writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
const playwrightPath = process.env.HEARLINK_PLAYWRIGHT_PATH || '/home/ziii/.npm/_npx/e41f203b7505f1fb/node_modules/playwright/index.mjs';
const { chromium } = await import(pathToFileURL(playwrightPath));
const browser = await chromium.launch({ headless: true, args: ['--mute-audio'] }); const page = await browser.newPage(); await page.goto('http://127.0.0.1:5177/');
const results = await page.evaluate(async () => {
  const sourceCode = (await import('/src/audio/limiter-processor.js')).limiterProcessorSource;
  async function render(sampleRate, kind) {
    const frames = Math.floor(sampleRate * 0.25); const context = new OfflineAudioContext(1, frames, sampleRate); const buffer = context.createBuffer(1, frames, sampleRate); const samples = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) samples[i] = kind === 'silence' ? 0 : kind === 'impulse' ? (i === 100 ? 4 : 0) : kind === 'nonfinite' ? (i === 100 ? NaN : 0.2) : 4 * Math.sin(2 * Math.PI * 997 * i / sampleRate);
    const url = URL.createObjectURL(new Blob([sourceCode], { type: 'application/javascript' })); await context.audioWorklet.addModule(url); URL.revokeObjectURL(url);
    const mic = context.createGain(); const media = context.createGain(); const mixer = context.createGain(); const hp = context.createBiquadFilter(); const lp = context.createBiquadFilter(); const bass = context.createBiquadFilter(); const mid = context.createBiquadFilter(); const treble = context.createBiquadFilter(); const compressor = context.createDynamicsCompressor(); const limiter = new AudioWorkletNode(context, 'hearlink-limiter'); const master = context.createGain();
    hp.type = 'highpass'; hp.frequency.value = 70; lp.type = 'lowpass'; lp.frequency.value = 12000; bass.type = 'lowshelf'; bass.frequency.value = 180; bass.gain.value = 12; mid.type = 'peaking'; mid.frequency.value = 1000; mid.Q.value = 0.7; mid.gain.value = 12; treble.type = 'highshelf'; treble.frequency.value = 4200; treble.gain.value = 12; compressor.threshold.value = -18; compressor.knee.value = 18; compressor.ratio.value = 4; master.gain.value = 1;
    mic.connect(mixer); media.connect(mixer); mixer.connect(hp).connect(lp).connect(bass).connect(mid).connect(treble).connect(compressor).connect(limiter).connect(master).connect(context.destination);
    const first = context.createBufferSource(); first.buffer = buffer; first.connect(mic); first.start(); if (kind === 'mixed') { const second = context.createBufferSource(); second.buffer = buffer; second.connect(media); second.start(); } const rendered = await context.startRendering(); const values = rendered.getChannelData(0); let peak = 0; let nonFinite = 0; let overCeiling = 0; for (const value of values) { if (!Number.isFinite(value)) nonFinite += 1; else { peak = Math.max(peak, Math.abs(value)); if (Math.abs(value) > 0.890001) overCeiling += 1; } } return { sampleRate, kind, peak, overCeiling, nonFinite, samples: values.length };
  }
  const out = []; for (const rate of [44100, 48000]) for (const kind of ['over-range', 'mixed', 'impulse', 'silence', 'nonfinite']) out.push(await render(rate, kind)); return out;
});
await browser.close(); await writeFile('verification/offline-protection-results.json', JSON.stringify(results, null, 2) + '\n'); console.log(JSON.stringify(results, null, 2));
