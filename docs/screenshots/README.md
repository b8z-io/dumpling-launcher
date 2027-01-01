# Screenshots

`home.png`, `ring.png`, `editor.png`, `picker.png` — referenced from the top-level
[README](../../README.md), which sizes them to 200px wide.

`ring.png`, `editor.png` and `picker.png` are real device captures; `home.png` is rendered (see
below). Both look the same on screen — the wallpaper is the same shader either way.

## Capture from the phone (`adb`)

With the launcher running, from the repo root:

```sh
adb exec-out screencap -p > docs/screenshots/home.png     # wallpaper
# open the ring, then:
adb exec-out screencap -p > docs/screenshots/ring.png
# open Edit ring, then:
adb exec-out screencap -p > docs/screenshots/editor.png
# open "+ Pick an installed app", then:
adb exec-out screencap -p > docs/screenshots/picker.png
```

Use `adb exec-out` (not `adb shell`) so the PNG bytes aren't mangled. If a file comes out as text
starting with `usage: screencap`, the redirect didn't take — re-run that one line exactly.

## Render from the page (no phone)

`tools/screenshots/render.mjs` drives `launcher/index.html` headlessly into each state and writes the
four PNGs, so they never go stale and the wallpaper renders with no GPU:

```sh
npm i playwright                     # once; uses the system Chrome, no browser download
node tools/screenshots/render.mjs
```

The picker grid there uses stand-in app tiles (coloured initials); a real device capture shows your
actual installed apps.

Either way: `git add docs/screenshots/*.png && git commit -m "docs: screenshots" && git push`.
