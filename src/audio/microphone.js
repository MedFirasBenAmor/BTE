export class MicrophoneSource {
  constructor(context) { this.context = context; this.stream = null; this.node = null; }

  async start() {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error('This browser does not provide microphone capture.');
    this.stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, latency: 0.01 }
    });
    this.node = this.context.createMediaStreamSource(this.stream);
    return { stream: this.stream, node: this.node, settings: this.stream.getAudioTracks()[0]?.getSettings?.() || {} };
  }

  stop() {
    this.node?.disconnect(); this.node = null;
    this.stream?.getTracks().forEach((track) => track.stop()); this.stream = null;
  }
}
