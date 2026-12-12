import { buildMicrophoneConstraints, isIOS, shouldUseBrowserDefault } from './platform.js';

export class MicrophoneSource {
  constructor(context = null, navigatorRef = globalThis.navigator) { this.context = context; this.navigator = navigatorRef; this.stream = null; this.node = null; }

  async acquire(options = {}) {
    if (!this.navigator?.mediaDevices?.getUserMedia) throw new Error('This browser does not provide microphone capture.');
    const ios = options.ios ?? isIOS(this.navigator.userAgent, this.navigator.platform, this.navigator.maxTouchPoints);
    const supported = this.navigator.mediaDevices.getSupportedConstraints?.() || {};
    const requestedConstraints = buildMicrophoneConstraints({ ...options, ios, supported });
    let fallbackUsed = false;
    try { this.stream = await this.navigator.mediaDevices.getUserMedia(requestedConstraints); }
    catch (error) {
      if (!shouldUseBrowserDefault(error)) throw error;
      fallbackUsed = true; this.stream = await this.navigator.mediaDevices.getUserMedia({ audio: true });
    }
    const track = this.stream.getAudioTracks()[0];
    return {
      stream: this.stream, track, requestedConstraints, fallbackUsed,
      settings: track?.getSettings?.() || {}, constraints: track?.getConstraints?.() || {}, capabilities: track?.getCapabilities?.() || {},
    };
  }

  attach(capture) {
    if (!this.context) throw new Error('Audio context is not initialized.');
    this.node = this.context.createMediaStreamSource(capture.stream);
    return { ...capture, node: this.node };
  }

  async start(options = {}) { return this.attach(await this.acquire(options)); }

  stop() {
    this.node?.disconnect(); this.node = null;
    this.stream?.getTracks().forEach((track) => track.stop()); this.stream = null;
  }
}
