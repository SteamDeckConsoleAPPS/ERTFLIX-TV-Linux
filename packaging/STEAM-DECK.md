# ERTFLIX TV AppImage preview

Download the x86_64 AppImage, make it executable and open it once in Desktop Mode. Add it as a non-Steam game without forced Proton compatibility. Gaming Mode requests fullscreen automatically; F11 toggles fullscreen in Desktop Mode.

D-pad/left stick map to arrow keys, A to Enter and B to Escape through the owned standard-gamepad translator. Release controls after focus/startup. Use --native-input to disable the translator if the service handles your controller directly. Physical controller behavior on Steam Deck remains unverified. Mouse/touch are handled by the provider UI.

The image starts a private local application profile; sign in only through the original service if desired. No profile is bundled. Use --check for an offline, window-free resource check. If FUSE is unavailable, run with --appimage-extract-and-run. The sandbox stays required and no insecure retry is performed.

Runtime version: ECS44.10.1+wvcus. Source-host playback evidence and packaged playback are separate: the package's --check does not claim video, sound, codec, resolution, sign-in or physical Deck compatibility. A valid account and access rights may be necessary for some content.
