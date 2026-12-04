# ERTFLIX TV Linux preview packaging

This package contains owned host/input code and Electron for Content Security (ECS) 44.10.1+wvcus. The executable and FFmpeg are unchanged. Only the unused non-root chrome-sandbox helper is omitted from the image. Keep the renderer sandbox enabled; the default launcher selects Chromium user namespaces and never retries with --no-sandbox. Linux distributions with restrictive AppArmor policies may need administrator-provided sandbox configuration; SteamOS remains to be physically tested.

No original TV package, copied frontend, browser profile, cookies, account session, television provisioning, Widevine binary or user token is bundled. The original interface loads dynamically from the provider. The host uses the real runtime Component Updater for ordinary playback setup; it carries no copied provisioning and does not promise every DRM profile.

ECS/Electron MIT and Chromium third-party notices remain in opt/electron/LICENSE and opt/electron/LICENSES.chromium.html. The AppImage runtime, pinned libfuse and squashfuse sources accompany the binary as -runtime-sources.tar.xz. Source URLs and hashes are in tooling.json. ECS source/build information: https://github.com/castlabs/electron-releases/tree/v44.10.1%2Bwvcus .

The host supplies graphics drivers, GTK3, NSS/NSPR, GBM, X11/Wayland, audio and D-Bus libraries. This package does not replace glibc or system graphics libraries. An interface load or headless resource check is not a playback or physical Steam Deck test.

Use --appimage-extract-and-run if FUSE is unavailable. The private startup log is under $XDG_STATE_HOME/ertflix-tv-linux/startup.log. Do not publish profiles, pairing codes, account or DRM logs.
