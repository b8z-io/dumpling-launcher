# Dumpling Launcher

A home screen for an old OnePlus 5T (codename **dumpling**): a living wallpaper of the orange jellyfish mesh from the ISE 2027 screensaver, with no buttons. Tap anywhere and an orb appears; press the orb and swipe towards an app to open it; swipe up from the bottom edge to come home.

First built on **postmarketOS** (Linux) in Oct–Nov 2026. It works there, but the phone's Linux support turned out too limited for it to be pleasant (no GPU, no on-screen keyboard, flaky modem/Wi‑Fi), so that version is **parked** (everything learned is in [NOTES.md](NOTES.md)).

The current version runs on **LineageOS** as an Android home app: [`android/`](android/README.md) wraps the same `launcher/index.html` in a WebView, with the wallpaper drawn live in WebGL on the GPU, [Telescope](https://github.com/LunarKittyy/Telescope) (phone as webcam) on the ring, and `android/deploy.sh` to build and install it from the Mac over USB. The ring is edited **on the phone** — an **Edit ring** screen with a native app-picker, saved to the device — and the APK can be built **in the cloud** with GitHub Actions, so no local Android toolchain is needed.

## Screenshots

<p>
  <img src="docs/screenshots/home.png" width="200" alt="Living wallpaper">
  <img src="docs/screenshots/ring.png" width="200" alt="The app ring">
  <img src="docs/screenshots/editor.png" width="200" alt="Edit ring">
  <img src="docs/screenshots/picker.png" width="200" alt="Native app-picker">
</p>

*Living wallpaper · the app ring · the on-phone ring editor · the native app-picker.* (How they're captured: [docs/screenshots/README.md](docs/screenshots/README.md).)

## What's here

| Path | What it is |
|---|---|
| `launcher/index.html` | The launcher page. Open it in any desktop browser to try it: on a desktop it shows the phone screen with notes beside it; with `#android` (LineageOS) or `#kiosk` (postmarketOS) it fills the screen, as on the phone. App list and settings are in the `CONFIG` block at the top of the script. |
| `android/` | The LineageOS home app (Java, one activity, two WebViews) and `deploy.sh`, which builds it, installs it over adb, makes it the home screen and installs Telescope. See [android/README.md](android/README.md). |
| `launcher/jellyfish-loop.mp4` | The wallpaper pre-rendered: a 30 s seamless loop, 540×1080, H.264. Used instead of the live shader when there's no GPU (the phone's kiosk mode always uses it). |
| `launcher/dumpling-shell.py` | The phone-side kiosk shell (Python, GTK 4, WebKitGTK 6): a full-screen window showing the page, a second web view for apps, swipe-up-to-go-home. |
| `render/` | Re-renders the video loop from the shader in `index.html`: `make-render-page.py`, then `render.js` (headless Chromium, ~10 min), then `encode.py` (crossfades the seam, encodes with ffmpeg). |
| `postmarketos/` | Building, installing and running it on postmarketOS. `rebuild.sh` builds a complete image with everything baked in (run inside Colima on the Mac); `dumpling-launcher.initd` is the boot service; the `install*.sh` scripts install onto a running phone; `phone-fix.sh` adds the Wi‑Fi watchdog and logging. |
| `postmarketos/diagnostics/` | The staged tests used to find what freezes the display: `swtest.sh` (all-software stack), `stage.sh` (plain page / software / GPU), `gtktest.sh` (bare GTK). |

## The gesture

1. **Tap** anywhere: an orb appears there, and a ripple runs through the wallpaper.
2. **Press the orb and drag** towards an app on the ring; let go to open it. A tap on the orb instead leaves the ring open to tap.
3. In an app, **swipe up from the bottom edge** to go home (on Android, Home and Back work too). Long-press menus are switched off.

Touch is handled from touch events as well as pointer events: WebKit on postmarketOS sends touch events and emulated clicks, never pointer events; Android's WebView sends both, and touch wins.

## Editing the ring on the phone

The app list lives on the device, not in the code — the array at the top of `index.html` is only the first-run seed. After that the ring is read from (and saved to) `localStorage`, edited in the launcher itself:

1. Tap the wallpaper, drag the orb to **Edit ring**.
2. **+ Pick an installed app** shows a grid of every launchable app on the phone, with its real name and icon (from the `dumplingShell.listApps()` bridge). Tap one to drop it on the ring.
3. Or add a **web app** by URL, reorder with ↑/↓, remove with ✕, or **Reset to defaults**.

Changes save instantly and survive reboots (the bundled page is served from the stable `appassets.androidplatform.net` origin). Picked apps keep their real icon on the ring; web apps and hand-added entries use a line glyph from the icon set.

## Building & installing

`android/deploy.sh` builds and installs from a **Mac** over adb (USB or wireless). With no local Android toolchain — e.g. on Linux — push to GitHub instead: the **Build APK** workflow (`.github/workflows/build.yml`) builds the debug APK on every push and attaches it as an artifact. Download it from the repo's **Actions** tab (or `gh run download -n dumpling-launcher-apk`), then:

```sh
adb install -r app-debug.apk
adb shell cmd package set-home-activity io.b8z.dumpling/.LauncherActivity
```

A fixed debug keystore (`android/keystore/debug.keystore`) is committed so every build — CI or local — shares one signature and updates in place without wiping the saved ring. Full detail in [android/README.md](android/README.md).
