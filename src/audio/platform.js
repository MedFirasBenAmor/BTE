export function isIOS(userAgent = '', platform = '', maxTouchPoints = 0) {
  return /iPad|iPhone|iPod/i.test(userAgent)
    || (platform === 'MacIntel' && Number(maxTouchPoints) > 1);
}

export function supportedAudioConstraints(supported = {}, requested = {}) {
  return Object.fromEntries(Object.entries(requested).filter(([key]) => supported[key]));
}

export function supportsConstraint(supported = {}, name) {
  return supported[name] === true;
}

export function buildMicrophoneConstraints({ ios = false, automaticProcessing = false, deviceId = '', supported = {} } = {}) {
  const requested = {};
  if (deviceId) requested.deviceId = { exact: deviceId };

  // iOS is deliberately allowed to choose its normal capture configuration. In
  // particular, no latency or sample-rate request is made because Safari may
  // reject or ignore those values during a Bluetooth route change.
  const processing = automaticProcessing ? true : false;
  Object.assign(requested, {
    echoCancellation: processing,
    noiseSuppression: processing,
    autoGainControl: processing,
  });
  if (!ios) requested.latency = 0.01;

  const filtered = supportedAudioConstraints(supported, requested);
  return Object.keys(filtered).length ? { audio: filtered } : { audio: true };
}

export function shouldUseBrowserDefault(error) {
  return error?.name === 'OverconstrainedError' || error?.name === 'ConstraintNotSatisfiedError' || error?.name === 'TypeError';
}
