# Lifecycle state machine

`AudioEngine` exposes `IDLE`, `STARTING`, `RUNNING`, `STOPPING`, `INTERRUPTED`, `RECOVERY_REQUIRED`, `ERROR` and `DESTROYED`. Every start receives a generation token. Stop increments the generation, mutes immediately, disposes owned tracks and disconnects the raw analyser. Late permission results are stopped and discarded. Concurrent starts return the existing operation rather than creating a second owner.
