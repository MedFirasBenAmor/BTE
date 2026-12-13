# Interruption and session management

`AudioSessionManager` now owns removable listener references and observes context state, sink changes, session state where exposed, track mute/unmute/ended, repeated `devicechange`, and page visibility. Mute, ended, suspension and observable route changes suppress output and require explicit recovery. An unmute event alone never restores output. Browser events cannot reveal every physical Bluetooth transition.
