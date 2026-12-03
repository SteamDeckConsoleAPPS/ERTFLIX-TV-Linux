# Original TV interface and playback: findings and limits

The original ERTFLIX television interface has loaded and played video on Linux. On 3 December 2026, the user confirmed picture and sound for **«Θάλασσες μας Χώρισαν», season 1 episode 1**, and **«Τζαμάικα»**. Runtime samples recorded 1920 × 1080 video with AVC/AAC and advancing decoded frames.

These are results from the digest-identified research candidates, not a claim that every catalog title, protected stream or packaged installation has been tested. The [playback summary](../research/playback-2026-12-03.json) separates user confirmation, numerical observations, static analysis and unit tests.

## Retained package and original entry

The retained ERTFLIX STV package is version 3.0.1, 193,778 bytes, SHA256 `239c9db2f2f3b8adb5cd4d8f9e7713b3d3295b81dc5a1fb22e48d06540956ac0`. It contains 16 regular files, 3 NCG-marked resources and no observed native ELF file. This differs from the provided 3.0.3 store screenshot; it is not presented as the latest store release.

An owner-authorized normal application-file read identified the public original entry:

`https://website.ertflix.opentv.com/lg/index.html`

The hosted interface and catalog are supplied by the service and can change independently of the retained package. Original frontend assets were not rewritten for the recorded playback tests.

The [published home screenshot](screenshots/ertflix-tv-home.png) remains the initial guest-session capture, SHA256 `32eb5cc9bd1546b40f6aad728ac66f4b9a7c8faed4af7924191bb565d184d62f`. It illustrates the original interface; it is not playback evidence. Runtime evidence for that initial Electron 44.8.0 startup is `ev_45ffb2ab7460b74bbf44803b14cad552935c63daf24f9705da340f17e7d472ee`, with baseline caller-stack evidence `ev_28da5931f1bab63f1d473130b675555be4c7e6abf56ff03b2344bfd8591b80ef`.

## Compatibility bridge

The original login-service factory invokes its device-service OS-version function without a callback while constructing its platform description. When `PalmServiceBridge` is absent, the supplied webOS SDK invokes the failure callback synchronously. An absent callback is then called, throwing `TypeError: t is not a function` during Angular dependency construction and leaving a blank page.

The Linux bridge preserves asynchronous callback timing and returns failure for unsupported services. This lets dependency construction complete without inventing a successful TV service. It supplies no LG identity, device identifier, OS version, certificate or hardware/DRM capabilities. The actual browser user agent remains unchanged.

Nonfatal errors remain in original callbacks, including `t is not a function` and `e.split is not a function` after unsupported asynchronous replies. The observed startup and playback do not establish that every platform-dependent feature works.

## Player contract

Static inspection of the original public scripts and video template found a standard HTML5/Shaka player through `ArxPlayerShaka`. The original video element uses `autoplay`; playback does not require the host to imitate a native Luna media service.

The original webOS path configures `com.widevine.alpha` with `SW_SECURE_CRYPTO` audio/video robustness. Its source-defined license endpoint is `https://ertp8gz3.anycast.nagra.com/ERTP8GZ3/wvls/contentlicenseservice/v1/licenses`. Authorization remains the original player's responsibility. No token, license body or certificate is supplied by this repository.

The static player evidence is a **partial** JavaScript graph: parent `ev_442d513907e63965bd6237cab38ed5334e8e5a2cac4515803496db3106cc4f08`, summary `ev_ca18d244c198b9efe04cd6293a7b30dcd1368a05cae8cfc12b8ae58358d0ee56`. Original public artifact URLs, byte counts and hashes are recorded in the playback summary. Static configuration alone does not establish a valid license or playback result.

## Delivery policy

The initial catalog-only host deliberately blocked media and muted audio. Enabling the player also exposed that manifests were redirected through several ERT delivery servers. Adding a host for each observed title was a diagnostic step, not a sustainable playback design.

The second playback candidate replaces that list with:

- Exact canonical ERT delivery origins and the anchored numbered ERT server family under `siliconweb.com`.
- HTTPS read requests for media/XHR only; these rules do not permit script execution or page navigation on delivery origins.
- Session-scoped approval of an exact target origin reached through an actual HTTP redirect from an already approved media request.
- Bounded redirect state: 32 learned origins, 8 redirect hops and 256 tracked active requests. Completion/error events release request state.

No title identifier needs to be added to this policy. Additional numbered servers are covered by the transport rule; that is not a claim that each server or every title was playback-tested. Native TLS verification, CORS, Chromium sandboxing and the original service's authorization remain in effect.

The host also records bounded response-status metadata for allowed media servers. Diagnostic reports use atomic writes, and simulated disk-write failures do not replace the previous report or terminate playback.

## Recorded validation

| Scope | Observation | Boundary |
| --- | --- | --- |
| First candidate, named episode | User confirmed picture and sound; 1080p AVC/AAC samples advanced from 1.9 to 39.7 seconds and from 50 to 996 decoded frames. | No EME events were observed for this episode in that trial. |
| First candidate, «Τζαμάικα» | User confirmed normal playback; retained 1080p samples advanced from 1 to 17 seconds and from 27 to 427 frames. | This is not a complete-film endurance test. |
| Second candidate, isolated episode trial | 25 samples advanced from 1.2 to 49.2 seconds and from 32 to 1,232 frames at 1080p; actual native redirects and successful media responses were recorded. | Output was muted in this isolated trial. Observed redirects were canonical/pool matches. |
| Second candidate, user window | The user confirmed playback after deployment. The observer recorded successful media delivery, NAGRA license transport and `createMediaKeys`/`setMediaKeys` completion. | The recorded key-system family was `other`; no title-specific or all-DRM claim follows. |
| Research-candidate focused tests | 32 passed, 0 failed. | Covers transport bounds/rejections, diagnostics and atomic writes; it does not certify service availability or release readiness. |

Learning a previously unknown redirect origin, rejected redirect cases, state bounds and session isolation were unit-tested. The live isolated trial established native redirect event handling and playback through recognized delivery servers; it did not encounter an unknown live CDN origin. The portable source host's tests and installation replay are separate from this frozen research-candidate suite.

## Source and publication boundaries

The repository contains our host, tests, tooling, documentation, a safe catalog screenshot and an account-data-free evidence summary. Original packages/frontend source, runtime/CDM binaries, private profiles, credentials, link codes, raw diagnostics, authorization headers and media/license bodies are excluded.

The retained REA IPK/archive-format rejection is an inventory-tool limitation. It is separate from the later partial JavaScript player analysis and successful runtime observations. No native ELF was observed in the package, so Ghidra was not the appropriate tool for this JavaScript loader.

Privacy and account choices remain on the original service screens. A temporary guest research trial selected the original Disagree consent option; the distributed host does not make consent or account choices automatically.

## Remaining validation

- Replay the portable source host and record installation/package results separately.
- Test a physical Steam Deck and original controller/menu behavior.
- Validate live channels, subtitle controls and account sign-in/persistence.
- Broaden title/DRM coverage through real playback results, without treating unit-test success as a stable release claim.

TV application-file protection and streaming-media DRM remain separate layers.
