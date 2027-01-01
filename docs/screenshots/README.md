# Screenshots

The images in this folder are captured from the phone itself with `adb`, so they show the real
WebGL wallpaper and the actual ring. With the launcher running on the phone (and adb connected, USB
or wireless), from the repo root:

```sh
# 1. home — just the living wallpaper
adb exec-out screencap -p > docs/screenshots/home.png

# 2. ring — tap the wallpaper, hold the orb so the app ring is open, then:
adb exec-out screencap -p > docs/screenshots/ring.png

# 3. editor — open "Edit ring" from the ring, then:
adb exec-out screencap -p > docs/screenshots/editor.png

# 4. picker — tap "+ Pick an installed app", then:
adb exec-out screencap -p > docs/screenshots/picker.png
```

Then commit them:

```sh
git add docs/screenshots/*.png && git commit -m "docs: screenshots" && git push
```

Referenced from the top-level [README](../../README.md). Keep them roughly phone-portrait; the README
sizes them to 200px wide.
