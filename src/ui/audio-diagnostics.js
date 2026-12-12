import { formatDbfs } from '../audio/signal-metrics.js';
import { getAudioSessionSnapshot } from '../audio/microphone-profiles.js';

const stageLabels = { rawMicrophone: 'Raw browser microphone', microphoneGain: 'Microphone gain', highPass: 'High-pass filter', lowPass: 'Low-pass filter', bass: 'Bass EQ', mid: 'Mid EQ', treble: 'Treble EQ', compressor: 'Compressor', limiter: 'Limiter', master: 'Master output' };

function browserInfo() { const ua = navigator.userAgent; return { browser: /CriOS|Chrome/.test(ua) ? 'Chrome' : /Safari/.test(ua) ? 'Safari' : 'Other', os: /iPhone|iPad|iPod/.test(ua) ? 'iOS/iPadOS' : /Android/.test(ua) ? 'Android' : 'Other' }; }
function anonymize(value) { if (Array.isArray(value)) return value.map(anonymize); if (!value || typeof value !== 'object') return value; return Object.fromEntries(Object.entries(value).filter(([key]) => !['deviceId', 'groupId', 'label'].includes(key)).map(([key, item]) => [key, anonymize(item)])); }

export function mountAudioDiagnostics(engine) {
  const host = document.createElement('details'); host.className = 'card diagnostics';
  host.innerHTML = `<summary><span><span class="section-label">Temporary / Audio diagnostics</span><strong>Inspect microphone signal stages</strong></span><span>⌄</span></summary><div class="advanced-content"><p class="diagnostic-note">Read-only measurements only. This panel stores no audio and exports only anonymized metadata and numeric levels.</p><div id="diagnostic-summary" class="diagnostic-summary">Start Live listening to inspect the active microphone path.</div><div class="diagnostic-actions"><button id="copy-diagnostic" class="text-button" type="button">Copy diagnostic report (JSON)</button><span id="copy-status" aria-live="polite"></span></div><pre id="diagnostic-details" class="diagnostic-details"></pre><div class="diagnostic-table-wrap"><table><thead><tr><th>Stage</th><th>RMS</th><th>Peak</th><th>Clip</th></tr></thead><tbody id="diagnostic-stages"></tbody></table></div></div>`;
  document.querySelector('.notice').insertAdjacentElement('afterend', host);
  let permission = 'unknown'; let snapshot = null;
  navigator.permissions?.query?.({ name: 'microphone' }).then((status) => { permission = status.state; status.addEventListener('change', () => { permission = status.state; render(); }); }).catch(() => {});
  navigator.mediaDevices?.addEventListener?.('devicechange', () => engine.recordDeviceEvent('mediaDevices:devicechange'));
  navigator.audioSession?.addEventListener?.('statechange', () => engine.recordDeviceEvent('audioSession:statechange'));

  function report() {
    const session = getAudioSessionSnapshot();
    return anonymize({ reportVersion: 1, generatedAt: new Date().toISOString(), browser: browserInfo(), microphonePermission: permission, audioSession: session, engine: snapshot, privacy: 'No audio samples, recordings, device identifiers, or media names are included.' });
  }
  async function copyReport() {
    const text = JSON.stringify(report(), null, 2);
    try { await navigator.clipboard.writeText(text); document.querySelector('#copy-status').textContent = 'Copied.'; } catch { document.querySelector('#copy-status').textContent = 'Clipboard access unavailable.'; }
  }
  function render() {
    snapshot = engine.getDiagnosticSnapshot(); const session = getAudioSessionSnapshot(); const mic = snapshot.microphone;
    const summary = document.querySelector('#diagnostic-summary');
    summary.textContent = `Permission: ${permission} · Context: ${snapshot.context?.state || 'not initialized'} · Audio session: ${session.supported ? `${session.type}/${session.state}` : 'unavailable'} · Existing peak: ${(snapshot.existingDisplayedPeak * 100).toFixed(1)}%`;
    document.querySelector('#diagnostic-details').textContent = JSON.stringify({ browser: browserInfo(), audioSession: session, context: snapshot.context, microphone: mic ? { label: mic.label || 'Unavailable', enabled: mic.enabled, muted: mic.muted, readyState: mic.readyState, requested: mic.requested, effectiveSettings: mic.settings, trackConstraints: mic.constraints, capabilities: mic.capabilities } : 'No microphone stream', deviceEvents: snapshot.deviceEvents }, null, 2);
    document.querySelector('#diagnostic-stages').innerHTML = Object.entries(snapshot.stages).map(([name, metric]) => `<tr><td>${stageLabels[name] || name}</td><td>${formatDbfs(metric.rmsDbfs)}</td><td>${formatDbfs(metric.peakDbfs)}</td><td>${metric.clippingCount}</td></tr>`).join('') || '<tr><td colspan="4">No active microphone stream.</td></tr>';
  }
  document.querySelector('#copy-diagnostic').addEventListener('click', copyReport);
  engine.addEventListener('statechange', render); engine.addEventListener('diagnosticchange', render); window.setInterval(() => { if (host.open || engine.running) render(); }, 500); render();
}
