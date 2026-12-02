# ERTFLIX TV for Linux

The original ERTFLIX television interface in a controller-friendly Linux window, with fullscreen support for console-style setups and a Steam Deck development target.

**0.1.0 preview — catalog UI only.** The original Greek home screen has loaded successfully in a sandboxed Linux host. Video playback is currently blocked and muted; sign-in, playback and physical Steam Deck operation have not been validated.

[Ελληνικά](README.el.md) · [Technical findings](docs/FINDINGS.md) · [Evidence manifest](research/manifest.json)

![Original ERTFLIX television home displayed on Linux](docs/screenshots/ertflix-tv-home.png)

## What is included

- The service supplies its original TV interface over HTTPS; no recovered application source or IPK is bundled.
- A small asynchronous compatibility bridge lets unsupported TV-service requests fail without blocking the application's initial dependency setup. It reports no successful TV services, hardware identity or DRM capabilities.
- Sandboxed, isolated renderer; scoped network/navigation rules; blocked popups and downloads.
- Persistent application-specific storage, independent of other browser profiles.
- A 1280 × 720 logical layout that scales within desktop windows and 16:10 displays.
- Keyboard, mouse and standard controller input support. Controller focus pauses when the window is hidden or unfocused.

The screenshot is an actual guest-session capture, not a reconstruction. The hosted catalog and interface can change independently of this project.

## Run from source

Requires Linux x86_64, Node.js 22.12 or later, npm and an X11/Xwayland or Wayland graphical session with Electron's system libraries. The pinned development runtime is Electron 44.8.0. Chromium's sandbox remains enabled.

```sh
npm ci
npm start
npm start -- --fullscreen
```

Steam Gaming Mode markers enable fullscreen startup automatically. There is no AppImage release yet, and operation on a physical Steam Deck remains untested. Do not disable the sandbox to work around startup failures.

## Controls

| Input | Action |
| --- | --- |
| D-pad / left stick | Arrow navigation |
| A | Enter / select |
| B | Escape / back, where supported by the original page |
| F11 | Toggle fullscreen |
| F5 | Reload the original interface |
| `--native-input` | Disable the added controller mapping |

Privacy choices remain on the original ERTFLIX consent screen for the user to select. The application does not make consent or account choices automatically.

Local profile data is stored in `$XDG_CONFIG_HOME/ertflix-tv-linux`, or `~/.config/ertflix-tv-linux` by default. No credentials, account sessions, TV identity or licenses are included in this repository.

## Validation and next steps

```sh
npm test
npm run check
python3 -m unittest discover -s tools -p 'test_*.py'
```

The checks cover the renderer boundaries, private storage, logical viewport, controller lifecycle and asynchronous failure-only bridge. The headless check does not contact the service or create a profile. Separate runtime evidence confirms the original catalog home; it does not establish a working player.

Next: validate original menu navigation, then sign-in and the actual player requirements in separate controlled tests; test a physical Steam Deck; package a preview after those results are recorded. Protected playback, codecs, resolution, subtitles and account persistence remain open work.

## Credits and license

Our host, tooling and documentation use the [MIT license](LICENSE). ERTFLIX and the remotely supplied interface and content belong to their respective rightsholders. This is an independent interoperability project, not an official ERT application.
