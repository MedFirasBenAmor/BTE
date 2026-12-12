import { MicrophoneSource } from './microphone.js';
import { MediaPlayer } from './media-player.js';
import { limiterProcessorSource } from './limiter-processor.js';
import { calculateSignalMetrics } from './signal-metrics.js';

export class AudioEngine extends EventTarget {
  constructor() {
    super(); this.context = null; this.mic = null; this.media = null; this.running = false;
    this.mode = 'live'; this.mediaLoaded = false; this.nodes = {}; this.micGainValue = 0.55; this.mediaGainValue = 0.55; this.masterValue = 0.42; this.microphoneInfo = null; this.deviceEvents = [];
  }
  async initialize() {
    if (this.context) return;
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) throw new Error('Web Audio API is not supported by this browser.');
    this.context = new AudioContextClass({ latencyHint: 'interactive' });
    const c = this.context; const n = this.nodes;
    n.micGain = c.createGain(); n.mediaGain = c.createGain(); n.mixer = c.createGain(); n.highpass = c.createBiquadFilter(); n.lowpass = c.createBiquadFilter(); n.probes = {};
    n.bass = c.createBiquadFilter(); n.mid = c.createBiquadFilter(); n.treble = c.createBiquadFilter(); n.compressor = c.createDynamicsCompressor(); n.master = c.createGain(); n.analyser = c.createAnalyser();
    n.highpass.type = 'highpass'; n.highpass.frequency.value = 70; n.lowpass.type = 'lowpass'; n.lowpass.frequency.value = 12000;
    n.bass.type = 'lowshelf'; n.bass.frequency.value = 180; n.mid.type = 'peaking'; n.mid.frequency.value = 1000; n.mid.Q.value = 0.7; n.treble.type = 'highshelf'; n.treble.frequency.value = 4200;
    n.compressor.threshold.value = -18; n.compressor.knee.value = 18; n.compressor.ratio.value = 4; n.compressor.attack.value = 0.008; n.compressor.release.value = 0.12;
    n.master.gain.value = 0; n.analyser.fftSize = 512; n.analyser.smoothingTimeConstant = 0.75;
    const workletCode = URL.createObjectURL(new Blob([limiterProcessorSource], { type: 'application/javascript' }));
    try { await c.audioWorklet.addModule(workletCode); n.limiter = new AudioWorkletNode(c, 'hearlink-limiter'); } catch { n.limiter = c.createWaveShaper(); n.limiter.curve = this.makeSoftClipCurve(); n.limiter.oversample = '4x'; }
    URL.revokeObjectURL(workletCode);
    n.micGain.connect(n.mixer); n.mediaGain.connect(n.mixer); n.mixer.connect(n.highpass).connect(n.lowpass).connect(n.bass).connect(n.mid).connect(n.treble).connect(n.compressor).connect(n.limiter).connect(n.master).connect(n.analyser).connect(c.destination);
    this.addProbe('microphoneGain', n.micGain); this.addProbe('highPass', n.highpass); this.addProbe('lowPass', n.lowpass); this.addProbe('bass', n.bass); this.addProbe('mid', n.mid); this.addProbe('treble', n.treble); this.addProbe('compressor', n.compressor); this.addProbe('limiter', n.limiter); this.addProbe('master', n.master);
    this.mic = new MicrophoneSource(c); this.media = new MediaPlayer(c); this.media.node.connect(n.mediaGain);
    this.setGain('mic', this.micGainValue); this.setGain('media', this.mediaGainValue); this.setMaster(this.masterValue);
  }
  addProbe(name, source) { const analyser = this.context.createAnalyser(); analyser.fftSize = 2048; analyser.smoothingTimeConstant = 0; source.connect(analyser); this.nodes.probes[name] = analyser; }
  makeSoftClipCurve() { const curve = new Float32Array(44100); for (let i = 0; i < curve.length; i += 1) { const x = (i * 2) / curve.length - 1; curve[i] = Math.tanh(1.4 * x) / Math.tanh(1.4); } return curve; }
  async start(mode = this.mode) {
    await this.initialize(); this.mode = mode; await this.context.resume(); this.stopSources();
    if (mode === 'live' || mode === 'mixed') {
      const source = await this.mic.start(); source.node.connect(this.nodes.micGain); this.addProbe('rawMicrophone', source.node);
      this.microphoneInfo = { requested: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, latency: 0.01 }, settings: source.settings, constraints: source.constraints, capabilities: source.capabilities, label: source.track?.label || '', enabled: source.track?.enabled, muted: source.track?.muted, readyState: source.track?.readyState };
      ['mute', 'unmute', 'ended'].forEach((eventName) => source.track?.addEventListener(eventName, () => this.recordDeviceEvent(`track:${eventName}`)));
      this.dispatchEvent(new CustomEvent('micsettings', { detail: source.settings }));
    }
    this.running = true; this.nodes.master.gain.setTargetAtTime(this.masterValue, this.context.currentTime, 0.035); this.dispatchEvent(new Event('statechange'));
  }
  stopSources() { this.mic?.stop(); if (this.media) this.media.pause(); }
  stop() { this.stopSources(); this.running = false; if (this.nodes.master) this.nodes.master.gain.setTargetAtTime(0, this.context.currentTime, 0.015); this.dispatchEvent(new Event('statechange')); }
  async setMode(mode) { this.mode = mode; if (this.running) await this.start(mode); }
  setGain(source, value) { const bounded = Math.max(0, Math.min(1, Number(value))); const node = source === 'mic' ? this.nodes.micGain : this.nodes.mediaGain; if (!node) return; node.gain.setTargetAtTime(bounded, this.context.currentTime, 0.025); this[`${source}GainValue`] = bounded; }
  setMaster(value) { this.masterValue = Math.max(0, Math.min(1, Number(value))); if (this.nodes.master) this.nodes.master.gain.setTargetAtTime(this.running ? this.masterValue : 0, this.context.currentTime, 0.035); }
  setEq(band, value) { const node = this.nodes[band]; if (node) node.gain.setTargetAtTime(Math.max(-12, Math.min(12, Number(value))), this.context.currentTime, 0.04); }
  setConversationFilter(enabled) { if (this.nodes.highpass) this.nodes.highpass.frequency.setTargetAtTime(enabled ? 220 : 70, this.context.currentTime, 0.08); if (this.nodes.lowpass) this.nodes.lowpass.frequency.setTargetAtTime(enabled ? 5000 : 12000, this.context.currentTime, 0.08); }
  getLevel() { if (!this.nodes.analyser) return 0; const data = new Uint8Array(this.nodes.analyser.fftSize); this.nodes.analyser.getByteTimeDomainData(data); let peak = 0; data.forEach((v) => { peak = Math.max(peak, Math.abs(v - 128) / 128); }); return peak; }
  recordDeviceEvent(type) { this.deviceEvents.unshift({ type, at: new Date().toISOString() }); this.deviceEvents = this.deviceEvents.slice(0, 12); this.dispatchEvent(new Event('diagnosticchange')); }
  getStageMetrics() {
    const stages = {};
    Object.entries(this.nodes.probes || {}).forEach(([name, analyser]) => { const samples = new Float32Array(analyser.fftSize); analyser.getFloatTimeDomainData(samples); stages[name] = { ...calculateSignalMetrics(samples), sampleRate: this.context.sampleRate, channelCount: this.microphoneInfo?.settings?.channelCount ?? analyser.channelCount }; });
    return stages;
  }
  getDiagnosticSnapshot() {
    const track = this.mic?.stream?.getAudioTracks?.()[0];
    return { capturedAt: new Date().toISOString(), context: this.context ? { state: this.context.state, sampleRate: this.context.sampleRate, baseLatency: this.context.baseLatency, outputLatency: this.context.outputLatency } : null, microphone: this.microphoneInfo ? { ...this.microphoneInfo, enabled: track?.enabled, muted: track?.muted, readyState: track?.readyState, settings: track?.getSettings?.() || this.microphoneInfo.settings, constraints: track?.getConstraints?.() || this.microphoneInfo.constraints, capabilities: track?.getCapabilities?.() || this.microphoneInfo.capabilities } : null, gains: { microphone: this.micGainValue, media: this.mediaGainValue, master: this.masterValue }, existingDisplayedPeak: this.getLevel(), stages: this.getStageMetrics(), deviceEvents: this.deviceEvents };
  }
  async loadMedia(file) { await this.initialize(); this.media.load(file); this.mediaLoaded = true; this.dispatchEvent(new Event('medialoaded')); }
  destroy() { this.stop(); this.media?.destroy(); this.context?.close(); this.context = null; }
}
