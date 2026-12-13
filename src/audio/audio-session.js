const sessionTypeForMode = (mode) => (mode === 'live' || mode === 'mixed' ? 'play-and-record' : mode === 'media' ? 'playback' : 'auto');

export class AudioSessionManager extends EventTarget {
  constructor(navigatorRef = globalThis.navigator) {
    super(); this.navigator = navigatorRef; this.session = navigatorRef?.audioSession; this.context = null; this.track = null; this.listeners = [];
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
    this.clearObservation(); this.context = context; this.track = track;
    const add = (target, type, handler) => { target?.addEventListener?.(type, handler); if (target?.removeEventListener) this.listeners.push(() => target.removeEventListener(type, handler)); };
    add(context, 'statechange', () => this.dispatchEvent(new CustomEvent('contextstate', { detail: { state: context.state } })));
    add(context, 'sinkchange', () => this.dispatchEvent(new CustomEvent('routechange', { detail: this.snapshot() })));
    add(track, 'mute', () => this.dispatchEvent(new CustomEvent('trackstate', { detail: { state: 'muted' } })));
    add(track, 'unmute', () => this.dispatchEvent(new CustomEvent('trackstate', { detail: { state: 'unmuted' } })));
    add(track, 'ended', () => this.dispatchEvent(new CustomEvent('trackstate', { detail: { state: 'ended' } })));
    add(this.navigator?.mediaDevices, 'devicechange', this.onDeviceChange);
    add(this.session, 'statechange', () => this.dispatchEvent(new CustomEvent('sessionchange', { detail: this.snapshot() })));
    add(globalThis, 'visibilitychange', () => this.dispatchEvent(new CustomEvent('visibilitychange', { detail: { hidden: globalThis.document?.hidden } })));
  }

  clearObservation() { this.listeners.splice(0).forEach((dispose) => dispose()); this.track = null; this.context = null; }
  destroy() { this.clearObservation(); }
}

export { sessionTypeForMode };
