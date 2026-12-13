# Architecture

`src/main.js` owns the event-driven UI. `AudioEngine` owns one `AudioContext`, all processing nodes, source switching, lifecycle state, diagnostics and cleanup. `MicrophoneSource` owns the `MediaStream` and stops every track. `MediaPlayer` owns one media element, its `MediaElementAudioSourceNode`, and object URL lifecycle. `audio-devices.js` provides output enumeration and an `AudioOutputRouter` that targets `AudioContext.setSinkId` when the browser exposes it; otherwise output is explicitly system-managed.

The engine uses `IDLE`, `STARTING`, `RUNNING`, `STOPPING`, `INTERRUPTED`, `RECOVERY_REQUIRED`, `ERROR` and `DESTROYED` states. Each start has a generation token. Stop invalidates pending starts, immediately mutes the output gate and disposes late streams. A mode change while active stops the current microphone stream and creates at most one replacement stream. Media is paused during source transitions so switching cannot leave an old playback path running. Interruption and route uncertainty require explicit recovery.

```mermaid
stateDiagram-v2
  [*] --> IDLE
  IDLE --> STARTING: Start
  STARTING --> RUNNING: graph and sources ready
  STARTING --> IDLE: cancelled
  STARTING --> ERROR: initialization failure
  RUNNING --> STOPPING: Stop or mode change
  RUNNING --> RECOVERY_REQUIRED: interruption or route uncertainty
  RECOVERY_REQUIRED --> STOPPING: explicit Recover/Stop
  ERROR --> STOPPING: explicit Stop
  STOPPING --> IDLE: output muted and resources released
  IDLE --> DESTROYED: destroy
```
