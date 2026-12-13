export async function listAudioOutputs() {
  if (!navigator.mediaDevices?.enumerateDevices) return [];
  return (await navigator.mediaDevices.enumerateDevices()).filter((device) => device.kind === 'audiooutput');
}

export async function listAudioInputs() {
  if (!navigator.mediaDevices?.enumerateDevices) return [];
  return (await navigator.mediaDevices.enumerateDevices()).filter((device) => device.kind === 'audioinput');
}

export class AudioOutputRouter extends EventTarget {
  constructor(context) { super(); this.context = context; this.requestedOutput = ''; this.appliedOutput = ''; this.mode = 'system-managed'; this.status = 'unknown'; }
  capabilities() { return { contextSetSinkId: typeof this.context?.setSinkId === 'function', destinationSetSinkId: typeof this.context?.destination?.setSinkId === 'function' }; }
  snapshot() { return { requestedOutput: this.requestedOutput, appliedOutput: this.appliedOutput, mode: this.mode, status: this.status, physicalDestination: 'unknown', capabilities: this.capabilities() }; }
  async setOutput(deviceId = '') {
    this.requestedOutput = deviceId;
    const setter = typeof this.context?.setSinkId === 'function' ? this.context.setSinkId.bind(this.context) : typeof this.context?.destination?.setSinkId === 'function' ? this.context.destination.setSinkId.bind(this.context.destination) : null;
    if (!setter) { this.mode = 'system-managed'; this.status = deviceId ? 'unsupported' : 'unknown'; this.appliedOutput = ''; return { ...this.snapshot(), success: !deviceId, reason: deviceId ? 'unsupported' : 'system-managed' }; }
    try { await setter(deviceId || 'default'); this.appliedOutput = deviceId || 'default'; this.mode = 'explicit'; this.status = 'applied'; return { ...this.snapshot(), success: true }; }
    catch (error) { this.mode = 'system-managed'; this.status = 'rejected'; this.appliedOutput = ''; return { ...this.snapshot(), success: false, reason: 'rejected', error }; }
  }
  dispose() { this.context = null; }
}
