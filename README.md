# ERTFLIX TV for Linux

The original ERTFLIX television interface with a Linux playback host and console-style navigation.

**Working playback preview.** Picture and sound were confirmed for *Θάλασσες μας Χώρισαν* and *Τζαμάικα*. The tested Linux host delivered **1920×1080 AVC/AAC** video. The portable source includes its playback runtime and delivery policy.

[Ελληνικά](README.el.md) · [All apps](https://github.com/SteamDeckConsoleAPPS) · [Releases](https://github.com/SteamDeckConsoleAPPS/ERTFLIX-TV-Linux/releases)

<!-- release-status:start -->
**AppImage:** [Download 0.1.0-preview.2](https://github.com/SteamDeckConsoleAPPS/ERTFLIX-TV-Linux/releases/tag/v0.1.0-preview.2) for Linux x86_64. The release includes the image, build information, runtime-source notices and SHA-256 checksums. Package checks passed; physical Steam Deck playback remains a separate test.
<!-- release-status:end -->

## Features

- Original remote TV interface and catalogue, with service-side updates.
- Original HTML5/Shaka player with a pinned content-security runtime.
- Delivery-pool routing and bounded redirects without individual server entries per film.
- Keyboard, mouse and standard-controller navigation; Steam Gaming Mode fullscreen request.
- Private application profile, renderer sandbox and diagnostics without signed media query values.

## Screenshots

<table>
<tr><td width="50%"><img src="docs/screenshots/ertflix-tv-home.png" alt="Original ERTFLIX TV Home." width="480" /><br />Original ERTFLIX TV Home.</td><td width="50%"><img src="docs/screenshots/ertflix-tv-details.png" alt="Series details and episode controls." width="480" /><br />Series details and episode controls.</td></tr>
<tr><td width="50%"><img src="docs/screenshots/ertflix-tv-catalog.png" alt="Catalogue browsing with Τζαμάικα selected." width="480" /><br />Catalogue browsing with Τζαμάικα selected.</td><td width="50%"><img src="docs/screenshots/ertflix-tv-player.png" alt="Original player controls during a playback trial." width="480" /><br />Original player controls during a playback trial.</td></tr>
</table>

## Try on Steam Deck / Linux

When a verified AppImage asset is available, make it executable and open it once in Desktop Mode. Add it to Steam as a native Linux non-Steam game, **without Proton**. Use the provider's ordinary sign-in screens. First setup needs internet access; some playback runtimes request one restart.

If FUSE is unavailable, `--appimage-extract-and-run` is the fallback for supporting AppImages. Keep sandboxing enabled. Each app, build and handheld needs its own physical-device test; a development-PC playback result is a separate milestone.

## Controls

D-pad / left stick → arrows · A → Enter · B → Back where supported · F11 → fullscreen. Physical-controller behavior remains app/build dependent.

## Validation and limits

Named development playback tests do not establish every catalogue item, live channel, subtitle configuration or protected format. A clean packaged-install replay, long sessions and physical Steam Deck controls still need validation.

[Findings](docs/FINDINGS.md) · [Playback evidence](research/playback-2026-12-03.json)

<details>
<summary>Source development</summary>

Requires Node.js 22.12+, npm, Git and Electron desktop libraries.

```sh
npm ci
npm test
npm run check
npm start
npm start -- --fullscreen
```

The pinned runtime prepares its native playback component normally; first registration can require one process restart. The host does not change system sandbox permissions.

</details>

## Credits and license

The host, tooling and documentation use the [MIT license](LICENSE). ERTFLIX, the remotely supplied interface and its content belong to their respective rightsholders. This is an independent interoperability project, not an official ERT application.
