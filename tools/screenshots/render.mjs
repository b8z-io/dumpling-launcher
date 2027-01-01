// Render the README screenshots straight from launcher/index.html with a headless browser, so they
// never go stale and don't need the phone. Drives the real page into each state via a few hooks the
// page exposes only when instrumented here, and stubs the phone bridge so the app-picker has a grid.
//
//   npm i playwright            # once; uses the system Chrome, no browser download needed
//   node tools/screenshots/render.mjs
//
// Writes home.png, ring.png, editor.png, picker.png into docs/screenshots/.
import { chromium } from "playwright";
import { readFileSync, writeFileSync, unlinkSync, mkdirSync } from "fs";
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";

const here = dirname(fileURLToPath(import.meta.url));
const repo = resolve(here, "../..");
const CHROME = process.env.CHROME || "/usr/bin/google-chrome-stable";

// a stand-in installed-app list for the picker grid: coloured tiles with an initial
const FAKE = [
  ["Jelly", "org.lineageos.jelly", "#e8543f"], ["Aperture", "org.lineageos.aperture", "#2f9e6f"],
  ["Calendar", "org.lineageos.etar", "#3b7ddd"], ["Camera", "com.android.camera", "#555b66"],
  ["Contacts", "com.android.contacts", "#6a5acd"], ["Files", "com.android.documentsui", "#d9a41e"],
  ["Gallery", "org.lineageos.glimpse", "#c0417a"], ["Messaging", "com.android.messaging", "#2bb5a0"],
  ["Music", "org.lineageos.twelve", "#e8733f"], ["Phone", "com.android.dialer", "#3aa655"],
  ["Recorder", "org.lineageos.recorder", "#8a6d3b"], ["Settings", "com.android.settings", "#607d8b"],
];
const tile = (ch, col) => "data:image/svg+xml;base64," + Buffer.from(
  `<svg xmlns='http://www.w3.org/2000/svg' width='96' height='96'><rect width='96' height='96' rx='22' fill='${col}'/>` +
  `<text x='48' y='62' font-family='sans-serif' font-size='48' font-weight='700' fill='white' text-anchor='middle'>${ch}</text></svg>`
).toString("base64");
const APPS = JSON.stringify(FAKE.map(([name, pkg, col]) => ({ name, package: pkg, icon: tile(name[0], col) })));

// instrument a copy of the page: expose the internal state functions so we can pose each screen
const page_src = readFileSync(resolve(repo, "launcher/index.html"), "utf8");
const hook = "\nwindow.__shot = { showOrb, openMenu, renderEditor, renderPicker, openApp };\n";
const i = page_src.lastIndexOf("</script>");
const tmp = resolve(repo, "launcher/.shot.tmp.html");      // in launcher/ so jellyfish-loop.mp4 resolves
writeFileSync(tmp, page_src.slice(0, i) + hook + page_src.slice(i));

mkdirSync(resolve(repo, "docs/screenshots"), { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME,
  args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist", "--no-sandbox"],
});
const ctx = await browser.newContext({ viewport: { width: 412, height: 915 }, deviceScaleFactor: 2 });
const page = await ctx.newPage();
await page.addInitScript((apps) => { window.dumplingShell = { postMessage() {}, listApps() { return apps; } }; }, APPS);
await page.goto("file://" + tmp + "#android", { waitUntil: "load" });
await page.waitForTimeout(2500);

const [cx, cy] = [206, 457];
const shot = (n) => page.screenshot({ path: resolve(repo, `docs/screenshots/${n}.png`) });

await shot("home");
await page.evaluate(([x, y]) => { window.__shot.showOrb(x, y); window.__shot.openMenu(); }, [cx, cy]);
await page.waitForTimeout(700); await shot("ring");
await page.evaluate(([x, y]) => window.__shot.openApp({ builtin: "editor", name: "Edit ring", icon: "edit" }, { x, y }), [cx, cy]);
await page.waitForTimeout(500); await shot("editor");
await page.evaluate(() => window.__shot.renderPicker());
await page.waitForTimeout(500); await shot("picker");

await browser.close();
unlinkSync(tmp);
console.log("wrote docs/screenshots/{home,ring,editor,picker}.png");
