# Original TV startup: findings and limits

The retained ERTFLIX STV package is version 3.0.1, 193,778 bytes, SHA256 `239c9db2f2f3b8adb5cd4d8f9e7713b3d3295b81dc5a1fb22e48d06540956ac0`. The package contains 16 regular files, 3 NCG-marked resources and no observed native ELF file. This package version differs from the provided 3.0.3 store screenshot; it is not presented as the latest store release.

## Entry and observed result

An owner-authorized normal application-file read recovered the bootstrap privately. It redirects to the public original entry:

`https://website.ertflix.opentv.com/lg/index.html`

A bounded isolated Electron 44.8.0 run displayed the original Greek home carousel, left navigation and catalog artwork. The [published screenshot](screenshots/ertflix-tv-home.png) is an actual guest-session capture, SHA256 `32eb5cc9bd1546b40f6aad728ac66f4b9a7c8faed4af7924191bb565d184d62f`. During that research run, the original Disagree privacy choice was selected once after the exact visible consent labels were confirmed. Production code makes no automatic consent choice.

Runtime evidence: `ev_45ffb2ab7460b74bbf44803b14cad552935c63daf24f9705da340f17e7d472ee`. Baseline caller-stack evidence: `ev_28da5931f1bab63f1d473130b675555be4c7e6abf56ff03b2344bfd8591b80ef`.

## Smallest compatibility obligation

The original login-service factory calls its device-service OS-version function without a callback while constructing its platform description. When `PalmServiceBridge` is absent, the supplied webOS SDK invokes the failure callback synchronously. An absent callback is then called, throwing `TypeError: t is not a function` during Angular dependency construction and leaving a blank page.

The Linux bridge preserves asynchronous callback timing and returns only `returnValue:false` with `LINUX_SERVICE_UNSUPPORTED`. This lets dependency construction complete without inventing a successful TV service. It supplies no LG identity, device identifier, OS version, certificate, hardware capability or DRM provider. Original application assets and the actual browser user agent remain unchanged.

Nonfatal errors remain in original callbacks, including `t is not a function` and `e.split is not a function` after unsupported asynchronous replies. The displayed home is evidence that startup advances; it does not establish that every platform-dependent feature works.

## Source and execution boundaries

The repository contains our host, tests, documentation and safe screenshot. Recovered code, original packages, private profiles and raw diagnostics stay outside the published source. The offline IPK inspector remains available; its retained REA archive-format rejection is an inventory-tool limitation, distinct from the later successful runtime observation. No native ELF was observed in the package, so Ghidra is not the appropriate tool for this JavaScript loader.

Chromium sandbox, context isolation and web security remain enabled. Popups, downloads and unapproved origins are blocked. The preview blocks standard media requests and mutes audio; playback is deliberately outside its verified scope.

## Not established

- Complete menu and controller behavior on the actual service.
- Account sign-in or persistence across launches.
- Video authorization, media DRM/CDM, codecs, resolution, subtitles or audio.
- Operation on a physical Steam Deck.

The next steps are menu validation, followed by separate account/player tests with actual runtime evidence. TV application-file protection and streaming-media DRM are separate layers.
