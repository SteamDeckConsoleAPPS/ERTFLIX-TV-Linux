# ERTFLIX TV for Linux

The original ERTFLIX television interface on Linux, with fullscreen viewing, controller navigation and a Steam Deck development target.

**Playback preview · 0.1.0-preview.2.** Picture and sound have been confirmed for *Θάλασσες μας Χώρισαν* (season 1, episode 1) and *Τζαμάικα*. The checked research host delivered 1920 × 1080 AVC/AAC video. The portable source now includes the playback runtime and delivery policy used for those results; its integration has passed automated checks, while a fresh source-install playback replay and physical Steam Deck testing remain pending.

[Ελληνικά](README.el.md) · [Findings and limitations](docs/FINDINGS.md) · [Playback evidence](research/playback-2026-12-03.json)

![The original ERTFLIX TV home displayed on Linux](docs/screenshots/ertflix-tv-home.png)

## Features

- **Original TV interface:** the UI and catalog load from ERTFLIX over HTTPS and can receive service-side updates.
- **Working playback integration:** the original HTML5/Shaka player runs with a pinned CastLabs Electron runtime and official Widevine component registration.
- **Automatic delivery routing:** the host recognizes the ERT delivery pool and follows media redirects within its isolated session. Films do not need individual server entries.
- **Console controls:** D-pad or left stick navigation, A to select, B to return where supported, and fullscreen startup in Steam Gaming Mode.
- **Desktop layout:** keyboard and mouse support, a scalable 1280 × 720 logical interface, and fullscreen switching.
- **Private local storage:** an application-specific profile, enabled Chromium sandbox, isolated renderer, and restricted navigation, popups and downloads.
- **Resilient diagnostics:** failed diagnostic writes do not need to terminate playback; network diagnostics exclude authentication payloads and signed query values.

The compatibility bridge handles unavailable television services asynchronously. It does not provide a television identity or claim hardware DRM capabilities. Provider application code, television packages, runtimes, CDMs and account data are not bundled in this repository.

## Run from source

Requirements: Linux x86_64, Node.js 22.12 or later, npm, Git, an X11/Xwayland or Wayland session, and the system libraries required by Electron.

```sh
npm ci
npm start
# Optional console-style startup:
npm start -- --fullscreen
```

The start script prepares the pinned **CastLabs Electron 44.10.1+wvcus** runtime. First playback startup also prepares the official Widevine component and may restart the host once to register it. These downloads require a network connection.

Chromium's sandbox stays enabled. If a distribution restricts unprivileged user namespaces, its installation must provide a compatible sandbox helper through `CHROME_DEVEL_SANDBOX`; the application does not modify system permissions or disable the sandbox.

There is no AppImage release for this playback preview yet. The Steam Deck is a development target; this ERTFLIX build has not been verified on a physical Deck.

## Controls

| Input | Action |
| --- | --- |
| D-pad / left stick | Arrow navigation |
| A | Enter / select |
| B | Escape / back, where supported |
| F11 | Toggle fullscreen |
| F5 | Reload the original interface |
| `--native-input` | Disable the added controller mapping |

Privacy and account choices stay on the original service screens. The host does not make them automatically.

Local data is stored in `$XDG_CONFIG_HOME/ertflix-tv-linux`, or `~/.config/ertflix-tv-linux` by default. Each installation creates its own profile.

## Validation

```sh
npm test
npm run check
python3 -m unittest discover -s tools -p 'test_*.py'
```

The portable source has **54 passing Node tests** covering host boundaries, controller lifecycle, layout, runtime checks, component readiness, delivery routing and redirect limits. The offline source check does not contact ERTFLIX or establish playback readiness.

Separate runtime observations and user confirmations establish the named playback results above. They do not establish that every catalog title, protected format, subtitle configuration or live channel works. The [evidence record](research/playback-2026-12-03.json) distinguishes source tests, isolated playback tests and user confirmations.

Next: replay playback from a clean portable installation, validate physical Steam Deck controls, test live channels and subtitles, then package a downloadable preview.

<!-- screenshots:start -->

## Screenshots

<table>
<tr><td width="50%"><img src="docs/screenshots/ertflix-tv-home.png" alt="Original ERTFLIX TV home." width="480" /><br />Original ERTFLIX TV home.</td><td width="50%"><img src="docs/screenshots/ertflix-tv-details.png" alt="Series details and episode playback controls." width="480" /><br />Series details and episode playback controls.</td></tr>
<tr><td width="50%"><img src="docs/screenshots/ertflix-tv-catalog.png" alt="Catalog rows with Tzamaika selected." width="480" /><br />Catalog rows with Tzamaika selected.</td><td width="50%"><img src="docs/screenshots/ertflix-tv-player.png" alt="Original player controls during the opening of Spider-Man: Into the Spider-Verse." width="480" /><br />Original player controls during the opening of Spider-Man: Into the Spider-Verse.</td></tr>
</table>

<!-- screenshots:end -->

## Credits and license

The host, tooling and documentation use the [MIT license](LICENSE). ERTFLIX, the remotely supplied interface and its content belong to their respective rightsholders. This is an independent interoperability project, not an official ERT application.
