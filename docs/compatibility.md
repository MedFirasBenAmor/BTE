# Compatibility matrix

| Environment | Expected support | Hardware validation needed |
| --- | --- | --- |
| Android Chrome | Web Audio, microphone, local media; output route managed by Android | Yes |
| iOS Safari | Web Audio and local media with user gesture; output route managed by iOS | Yes |
| Desktop Chrome/Edge/Firefox | Web Audio and local media; output device selection depends on `setSinkId` | Yes |
| Wired headphones | Usually system route | Yes |
| Bluetooth headphones | Usually system route, with possible latency | Yes |
| BTE hearing aids | Depends on phone OS, hearing aid profile, and browser routing | Physical validation required |

Pair the hearing aid in phone settings, select it as the system media output, then start HearLink. The browser may not expose the actual route or a device label. Microphone routing can change after pairing.
