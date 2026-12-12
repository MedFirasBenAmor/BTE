import { MicrophoneSource } from './microphone.js';
import { MediaPlayer } from './media-player.js';
import { AudioSessionManager } from './audio-session.js';
import { calculateSignalMetrics } from './signal-metrics.js';
import { limiterProcessorSource } from './limiter-processor.js';

const emptyMetrics = () => calculateSignalMetrics(new Float32Array());

export class AudioEngine extends EventTarget {
  constructor() {
    super();
    this.context = null; this.mic = new MicrophoneSource(); this.media = null; this.audioSession = new AudioSessionManager(); this.running = false; this.needsRecovery = false;
    this.mode = 'live'; this.mediaLoaded = false; this.nodes = {}; this.micGainValue = 0.55; this.mediaGainValue = 0.55; this.masterValue = 0.42;
    this.microphoneOptions = { automaticProcessing: false, deviceId: '' }; this.bindSessionEvents();
  }
  async initialize() {
    if (this.context) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) throw new Error('Web Audio API is not supported by this browser.');
    this.context = new AudioContextClass({ latencyHint: 'interactive' });
    const c = this.context; const n = this.nodes;
    n.micGain = c.createGain(); n.mediaGain = c.createGain(); n.mixer = c.createGain(); n.highpass = c.createBiquadFilter(); n.lowpass = c.createBiquadFilter();
    n.bass = c.createBiquadFilter(); n.mid = c.createBiquadFilter(); n.treble = c.createBiquadFilter(); n.compressor = c.createDynamicsCompressor(); n.master = c.createGain(); n.processedAnalyser = c.createAnalyser();
    n.highpass.type = 'highpass'; n.highpass.frequency.value = 70; n.lowpass.type = 'lowpass'; n.lowpass.frequency.value = 12000;
    n.bass.type = 'lowshelf'; n.bass.frequency.value = 180; n.mid.type = 'peaking'; n.mid.frequency.value = 1000; n.mid.Q.value = 0.7; n.treble.type = 'highshelf'; n.treble.frequency.value = 4200;
    n.compressor.threshold.value = -18; n.compressor.knee.value = 18; n.compressor.ratio.value = 4; n.compressor.attack.value = 0.008; n.compressor.release.value = 0.12;
    n.master.gain.value = 0; n.processedAnalyser.fftSize = 1024; n.processedAnalyser.smoothingTimeConstant = 0;
    const workletCode = URL.createObjectURL(new Blob([limiterProcessorSource], { type: 'application/javascript' }));
    try { await c.audioWorklet.addModule(workletCode); n.limiter = new AudioWorkletNode(c, 'hearlink-limiter'); }
    catch { n.limiter = c.createWaveShaper(); n.limiter.curve = this.makeSoftClipCurve(); n.limiter.oversample = '4x'; }
    finally { URL.revokeObjectURL(workletCode); }
    n.micGain.connect(n.mixer); n.mediaGain.connect(n.mixer); n.mixer.connect(n.highpass).connect(n.lowpass).connect(n.bass).connect(n.mid).connect(n.treble).connect(n.compressor).connect(n.limiter).connect(n.master).connect(n.processedAnalyser).connect(c.destination);
    this.mic.context = c; this.media = new MediaPlayer(c); this.media.node.connect(n.mediaGain);
    this.setGain('mic', this.micGainValue); this.setGain('media', this.mediaGainValue); this.setMaster(this.masterValue);
  }
  bindSessionEvents() {
    this.audioSession.addEventListener('contextstate', (event) => { if (event.detail.state === 'interrupted' || event.detail.state === 'suspended') this.requireRecovery('Audio was interrupted. Use Recover audio after checking the phone audio route.'); });
    this.audioSession.addEventListener('trackstate', (event) => { if (event.detail.state === 'ended') this.requireRecovery('Microphone capture ended. Check permission and audio routing, then recover.'); if (event.detail.state === 'muted') this.dispatchEvent(new CustomEvent('warning', { detail: { message: 'The microphone is temporarily muted by the browser or operating system.' } })); });
    this.audioSession.addEventListener('routechange', () => this.requireRecovery('Audio route changed. Confirm the system output, then recover audio.'));
  }
  requireRecovery(message) { if (!this.running) return; this.needsRecovery = true; this.muteOutput(); this.dispatchEvent(new CustomEvent('recoveryneeded', { detail: { message } })); }
  muteOutput() { if (this.nodes.master && this.context) this.nodes.master.gain.setTargetAtTime(0, this.context.currentTime, 0.015); }
  makeSoftClipCurve() { const curve = new Float32Array(44100); for (let i = 0; i < curve.length; i += 1) { const x = (i * 2) / curve.length - 1; curve[i] = Math.tanh(1.4 * x) / Math.tanh(1.4); } return curve; }
  configureMicrophone(options = {}) { this.microphoneOptions = { ...this.microphoneOptions, ...options }; }
  async start(mode = this.mode) {
    this.mode = mode; this.stopSources(false);
    // On the first iOS capture, acquire before constructing the context. This
    // follows WebKit's documented category-change workaround while preserving
    // the existing context for later starts and Android.
    let pendingCapture;
    if (!this.context && (mode === 'live' || mode === 'mixed')) { await this.audioSession.setMode(mode); pendingCapture = await this.mic.acquire(this.microphoneOptions); }
    await this.initialize(); this.muteOutput(); await this.context.resume(); await this.audioSession.setMode(mode);
    if (mode === 'live' || mode === 'mixed') {
      const source = pendingCapture ? this.mic.attach(pendingCapture) : await this.mic.start(this.microphoneOptions);
      this.nodes.rawMicAnalyser?.disconnect(); this.nodes.rawMicAnalyser = this.context.createAnalyser(); this.nodes.rawMicAnalyser.fftSize = 1024; this.nodes.rawMicAnalyser.smoothingTimeConstant = 0;
      source.node.connect(this.nodes.rawMicAnalyser); source.node.connect(this.nodes.micGain); this.audioSession.observe(this.context, source.track);
      this.dispatchEvent(new CustomEvent('micsettings', { detail: { ...source, stream: undefined, node: undefined, track: undefined } }));
    }
    this.running = true; this.needsRecovery = false; this.nodes.master.gain.setTargetAtTime(this.masterValue, this.context.currentTime, 0.035); this.dispatchEvent(new Event('statechange'));
  }
  stopSources(restoreSession = true) { this.audioSession?.clearObservation(); this.mic?.stop(); if (this.media) this.media.pause(); if (restoreSession) this.audioSession?.setMode('idle'); }
  stop() { this.muteOutput(); this.stopSources(); this.running = false; this.needsRecovery = false; this.dispatchEvent(new Event('statechange')); }
  async recover() { if (!this.needsRecovery) return; this.stop(); await this.start(this.mode); }
  async setMode(mode) { this.mode = mode; if (this.running) await this.start(mode); }
  setGain(source, value) { const bounded = Math.max(0, Math.min(1, Number(value))); const node = source === 'mic' ? this.nodes.micGain : this.nodes.mediaGain; if (!node) { this[`${source}GainValue`] = bounded; return; } node.gain.setTargetAtTime(bounded, this.context.currentTime, 0.025); this[`${source}GainValue`] = bounded; }
  setMaster(value) { this.masterValue = Math.max(0, Math.min(1, Number(value))); if (this.nodes.master) this.nodes.master.gain.setTargetAtTime(this.running && !this.needsRecovery ? this.masterValue : 0, this.context.currentTime, 0.035); }
  setEq(band, value) { const node = this.nodes[band]; if (node) node.gain.setTargetAtTime(Math.max(-12, Math.min(12, Number(value))), this.context.currentTime, 0.04); }
  setConversationFilter(enabled) { if (this.nodes.highpass) this.nodes.highpass.frequency.setTargetAtTime(enabled ? 220 : 70, this.context.currentTime, 0.08); if (this.nodes.lowpass) this.nodes.lowpass.frequency.setTargetAtTime(enabled ? 5000 : 12000, this.context.currentTime, 0.08); }
  metricsFrom(analyser) { if (!analyser) return emptyMetrics(); const samples = new Float32Array(analyser.fftSize); analyser.getFloatTimeDomainData(samples); return calculateSignalMetrics(samples); }
  getMicrophoneInputMetrics() { return this.metricsFrom(this.nodes.rawMicAnalyser); }
  getProcessedOutputMetrics() { return this.metricsFrom(this.nodes.processedAnalyser); }
  getLevel() { return this.getMicrophoneInputMetrics().peak; }
  async loadMedia(file) { await this.initialize(); this.media.load(file); this.mediaLoaded = true; this.dispatchEvent(new Event('medialoaded')); }
  destroy() { this.stop(); this.media?.destroy(); this.context?.close(); this.context = null; }
}
