# Architecture

`src/main.js` owns the event-driven UI. `AudioEngine` owns one `AudioContext`, all processing nodes, source switching, and cleanup. `MicrophoneSource` owns the `MediaStream` and stops every track. `MediaPlayer` owns one media element, its `MediaElementAudioSourceNode`, and object URL lifecycle. `audio-devices.js` provides output enumeration and optional `setSinkId`.

The engine uses explicit start/stop transitions. A mode change while active stops the current microphone stream and creates at most one replacement stream. Media is paused during source transitions so switching cannot leave an old playback path running.
