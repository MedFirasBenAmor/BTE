export class MicrophoneSource {
  constructor(context) { this.context = context; this.stream = null; this.node = null; }

  async start(audioConstraints = { echoCancellation: false, noiseSuppression: false, autoGainControl: false, latency: 0.01 }) {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('This browser does not provide microphone capture.');
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: audioConstraints });
    this.node = this.context.createMediaStreamSource(this.stream);
    const track = this.stream.getAudioTracks()[0];
    return {
      stream: this.stream,
      node: this.node,
      track,
      settings: track?.getSettings?.() || {},
      constraints: track?.getConstraints?.() || {},
      capabilities: track?.getCapabilities?.() || {}
    };
  }

  stop() {
    this.node?.disconnect(); this.node = null;
    this.stream?.getTracks().forEach((track) => track.stop()); this.stream = null;
  }
}
