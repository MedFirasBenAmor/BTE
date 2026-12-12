export async function listAudioOutputs() {
  if (!navigator.mediaDevices?.enumerateDevices) return [];
  return (await navigator.mediaDevices.enumerateDevices()).filter((device) => device.kind === 'audiooutput');
}

export async function listAudioInputs() {
  if (!navigator.mediaDevices?.enumerateDevices) return [];
  return (await navigator.mediaDevices.enumerateDevices()).filter((device) => device.kind === 'audioinput');
}

export async function setAudioSink(element, deviceId) {
  if (typeof element.setSinkId !== 'function') return false;
  await element.setSinkId(deviceId); return true;
}
