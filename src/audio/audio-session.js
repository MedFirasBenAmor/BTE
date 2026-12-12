const sessionTypeForMode = (mode) => (mode === 'live' || mode === 'mixed' ? 'play-and-record' : mode === 'media' ? 'playback' : 'auto');

export class AudioSessionManager extends EventTarget {
  constructor(navigatorRef = globalThis.navigator) {
    super(); this.navigator = navigatorRef; this.session = navigatorRef?.audioSession; this.context = null; this.track = null;
    this.onDeviceChange = () => this.dispatchEvent(new CustomEvent('routechange', { detail: this.snapshot() }));
  }

  snapshot() { return { supported: Boolean(this.session), type: this.session?.type || 'system-managed', state: this.session?.state || 'unknown' }; }

  async setMode(mode) {
    const type = sessionTypeForMode(mode);
    if (this.session) {
      try { this.session.type = type; } catch (error) { this.dispatchEvent(new CustomEvent('warning', { detail: { message: 'The browser did not accept the requested audio session.', error } })); }
    }
    this.dispatchEvent(new CustomEvent('sessionchange', { detail: this.snapshot() }));
    return this.snapshot();
  }

  observe(context, track) {
    this.context = context; this.track = track;
    context?.addEventListener?.('statechange', () => this.dispatchEvent(new CustomEvent('contextstate', { detail: { state: context.state } })));
    track?.addEventListener?.('mute', () => this.dispatchEvent(new CustomEvent('trackstate', { detail: { state: 'muted' } })));
    track?.addEventListener?.('unmute', () => this.dispatchEvent(new CustomEvent('trackstate', { detail: { state: 'unmuted' } })));
    track?.addEventListener?.('ended', () => this.dispatchEvent(new CustomEvent('trackstate', { detail: { state: 'ended' } })));
    this.navigator?.mediaDevices?.addEventListener?.('devicechange', this.onDeviceChange, { once: true });
  }

  clearObservation() { this.navigator?.mediaDevices?.removeEventListener?.('devicechange', this.onDeviceChange); this.track = null; }
}

export { sessionTypeForMode };
