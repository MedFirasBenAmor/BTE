# Microphone selection remediation

`MicrophoneSource` distinguishes system-default capture from explicit device selection. A selected device is retried only with constraints that preserve its `deviceId`; failure raises `INPUT_SELECTION_FAILED` and does not silently switch to another microphone. System-default capture may use the documented browser-default retry. Effective settings are exposed to diagnostics, while identity confidence remains browser-reported only.
