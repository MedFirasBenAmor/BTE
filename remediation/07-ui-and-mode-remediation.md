# UI and mode remediation

The existing UI remains intact with an added diagnostics details card. Media playback is routed through `AudioEngine.playMedia()`, which rejects playback in Live mode. Device lists are replaced and deduplicated. Media element handlers are bound once and object URL lifecycle remains owned by `MediaPlayer`. Source gain bounds and the conservative defaults are unchanged.
