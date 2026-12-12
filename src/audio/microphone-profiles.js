export const microphoneProfiles = {
  defaults: { label: 'A — Browser defaults', constraints: {} },
  processingDisabled: { label: 'B — Processing disabled', constraints: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } },
  agcEnabled: { label: 'C — AGC enabled', constraints: { autoGainControl: true } },
  echoCancellation: { label: 'D — Echo cancellation enabled', constraints: { echoCancellation: true } },
  noiseSuppression: { label: 'E — Noise suppression enabled', constraints: { noiseSuppression: true } },
  mono: { label: 'F — Explicit mono', constraints: { channelCount: { ideal: 1 } } },
  selectedDevice: { label: 'G — Selected microphone', constraints: {} },
  playAndRecord: { label: 'H — Play-and-record session', constraints: {} }
};

export function buildAudioConstraints(profileId, deviceId = '') {
  const profile = microphoneProfiles[profileId] || microphoneProfiles.defaults;
  const constraints = { ...profile.constraints };
  if (profileId === 'selectedDevice' && deviceId) constraints.deviceId = { exact: deviceId };
  return Object.keys(constraints).length ? constraints : true;
}

export function getAudioSessionSnapshot() {
  const session = navigator.audioSession;
  return session ? { supported: true, type: session.type, state: session.state } : { supported: false, type: null, state: null };
}
