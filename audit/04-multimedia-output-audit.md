# Multimedia output audit

The graph terminates at **`AudioContext.destination`**, the context's **AudioDestinationNode** (`audio-engine.js:32`). The only HTMLAudioElement is a local-file **source** (`media-player.js:3–5`). No `MediaStreamAudioDestinationNode`, processed `MediaStream`, output `srcObject`, Audio2Ear API, or protocol conversion is implemented.

## Required questions

| Question | Verdict | Evidence and qualification |
|---|---|---|
| 1. Continuously playable microphone audio? | VERIFIED | Live synthetic capture produces nonzero post-DSP PCM with a running context; `browser-results.json: engine.live`; engine `:32,54–59` |
| 2. Sent to system audio output? | VERIFIED, graph scope | Destination connection is present; desktop render path operates. Browser was deliberately muted, so physical sound delivery was not measured |
| 3. Routing-equivalent to another multimedia application? | UNKNOWN / cannot assume | A destination provides audio output, but session category, current capture, background policy and OS route matter. HearLink requests `play-and-record` in Live/Mixed, `playback` in Media (`audio-session.js:1`). See A03/A08/A12 |
| 4. Can iOS send it to Bluetooth? | SUPPORTED BY OFFICIAL DOCUMENTATION, conditional | Apple documents Bluetooth audio routes (A04/A06). This does not establish the original AudioLink's exact route/profile or the requested split input/output |
| 5. Requires an HTML audio element for live output? | VERIFIED: no output element needed | Mic graph goes directly to destination. An unused media-source element is still created at initialization; it is incidental to Live, not a microphone output bridge |
| 6. Coexist with Audio2Ear? | REQUIRES HARDWARE TESTING | MED-EL documents third-party media use (M02), not HearLink simultaneous capture or specific audio-session compatibility |
| 7. Simultaneous mic capture and Bluetooth playback? | THEORETICALLY POSSIBLE for supported routes; target requires hardware | The graph runs capture and playback together. Retaining the built-in iPhone mic with the original AudioLink is a separate unsolved route requirement |

Apple evidence IDs are resolved in [05](05-apple-official-documentation.md); MED-EL IDs in [06](06-medel-official-documentation.md).

## F01: output selection does not target the graph destination

`main.js:41` calls `setAudioSink(engine.media.element, deviceId)`. `audio-devices.js:11–13` calls HTMLMediaElement.setSinkId. There is no `context.setSinkId` call. The selected element supplies the graph rather than receiving processed mic audio. Therefore the control cannot establish the live DSP output route; README `:35` is inaccurate. This is **VERIFIED** by source.

The [Web Audio specification](https://webaudio.github.io/web-audio-api/#MediaElementAudioSourceNode) describes rerouting a media element through its source node; the [Audio Output Devices specification](https://www.w3.org/TR/audio-output/) scopes element sink selection to that element. Neither grants arbitrary native route independence. Browser support must be feature-detected; no unverified current Safari support matrix is asserted here.

The current selection handler neither mutes output before setting the sink nor binds that selection to subsequent capture transitions (`main.js:41`). Route events rely on `devicechange`, which is not a complete route notification API. `AudioContext` sink-change and native `currentRoute` observation are absent.

## Would a media-stream bridge solve it?

An alternative `processed nodes → MediaStreamAudioDestinationNode → audio.srcObject` can provide an element playback surface on supporting browsers. It would add lifecycle, autoplay, sink and latency considerations and must avoid a duplicate destination connection. It does **not** change the underlying iOS route constraints or grant Audio2Ear interoperability. No such alternative was implemented or tested in this audit.

Audio2Ear's documented role is enabling phone media transmission to AudioLink; a serial PCM handoff “HearLink → Audio2Ear” is not established by the public sources. The smallest relevant experiment is keeping the same HearLink media tone running while capture is enabled in Mixed mode, then separately proving the live input comes from the phone (report 10).
