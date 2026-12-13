import { buildMicrophoneConstraints, isIOS, shouldUseBrowserDefault, supportsConstraint } from './platform.js';

export class InputSelectionError extends Error {
  constructor(message, cause) { super(message, { cause }); this.name = 'InputSelectionError'; this.code = 'INPUT_SELECTION_FAILED'; }
}

export class MicrophoneSource {
  constructor(context = null, navigatorRef = globalThis.navigator) { this.context = context; this.navigator = navigatorRef; this.stream = null; this.node = null; }

  async acquire(options = {}) {
    if (!this.navigator?.mediaDevices?.getUserMedia) throw new Error('This browser does not provide microphone capture.');
    const ios = options.ios ?? isIOS(this.navigator.userAgent, this.navigator.platform, this.navigator.maxTouchPoints);
    const supported = this.navigator.mediaDevices.getSupportedConstraints?.() || {};
    const inputPolicy = options.inputPolicy || (options.deviceId ? 'explicit' : 'system-default');
    const explicit = inputPolicy === 'explicit' && Boolean(options.deviceId);
    if (explicit && !supportsConstraint(supported, 'deviceId')) throw new InputSelectionError('The selected microphone cannot be requested by this browser. Choose System-selected microphone or another available input.');
    const requestedConstraints = buildMicrophoneConstraints({ ...options, ios, supported });
    let fallbackUsed = false;
    try { this.stream = await this.navigator.mediaDevices.getUserMedia(requestedConstraints); }
    catch (error) {
      if (!shouldUseBrowserDefault(error)) throw error;
      if (explicit) {
        const preservedSelection = supportsConstraint(supported, 'deviceId') ? { audio: { deviceId: { exact: options.deviceId } } } : null;
        if (!preservedSelection) throw new InputSelectionError('The selected microphone could not be acquired and cannot be retried without losing its identity.', error);
        try { this.stream = await this.navigator.mediaDevices.getUserMedia(preservedSelection); }
        catch (selectionError) { throw new InputSelectionError('The selected microphone could not be acquired. HearLink kept output muted and did not switch microphones.', selectionError); }
      } else {
        fallbackUsed = true; this.stream = await this.navigator.mediaDevices.getUserMedia({ audio: true });
      }
    }
    const track = this.stream.getAudioTracks()[0];
    if (!track) { this.stream.getTracks().forEach((item) => item.stop()); this.stream = null; throw new Error('The browser returned no audio track.'); }
    return {
      stream: this.stream, track, requestedConstraints, fallbackUsed,
      inputPolicy, requestedDeviceId: options.deviceId || '', inputSelectionStatus: explicit ? 'explicit-requested' : 'system-default',
      fallbackReason: fallbackUsed ? 'constrained-capture-rejected' : '',
      activeInput: track.label || 'Browser-reported microphone',
      settings: track?.getSettings?.() || {}, constraints: track?.getConstraints?.() || {}, capabilities: track?.getCapabilities?.() || {},
    };
  }

  attach(capture) {
    if (!this.context) throw new Error('Audio context is not initialized.');
    this.node = this.context.createMediaStreamSource(capture.stream);
    return { ...capture, node: this.node };
  }

  async start(options = {}) { return this.attach(await this.acquire(options)); }

  disposeCapture(capture) { capture?.stream?.getTracks?.().forEach((track) => track.stop()); if (capture?.node) capture.node.disconnect(); }

  stop() {
    this.node?.disconnect(); this.node = null;
    this.stream?.getTracks().forEach((track) => track.stop()); this.stream = null;
  }
}
