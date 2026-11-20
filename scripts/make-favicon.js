// Generates the site icons from the DPlanner wordmark style (Cinzel, gold on wine):
//   src/favicon.ico (16, 32, 48 px), src/assets/icons/favicon-32.png and
//   src/assets/icons/apple-touch-icon.png (180 px).
// Run with `npm run favicon`. Needs Google Chrome or Edge installed.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.join(__dirname, "..");
const iconDir = path.join(root, "src/assets/icons");
const browsers = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
].filter(Boolean);
const browser = browsers.find((p) => fs.existsSync(p));
if (!browser) throw new Error("Chrome or Edge not found. Set CHROME_PATH to the browser executable.");

const WINE = "#4A121A";
const GOLD = "#F2DE9C";

// Small sizes: a single "D" monogram so it stays legible in a browser tab.
// Large sizes: "DP" with the gold rule from the wordmark.
function iconHtml(size) {
  const small = size <= 64;
  const radius = small ? Math.round(size * 0.18) : 0; // iOS rounds the corners itself
  const inner = small
    ? `<div class="m" style="font-size:${Math.round(size * 0.78)}px">D</div>`
    : `<div class="m" style="font-size:${Math.round(size * 0.42)}px;letter-spacing:${Math.round(size * 0.01)}px">DP</div>
       <div class="rule" style="width:${Math.round(size * 0.46)}px;height:${Math.max(2, Math.round(size * 0.022))}px;margin-top:${Math.round(size * 0.04)}px"></div>`;
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@800&display=block" rel="stylesheet">
<style>
  * { margin: 0; box-sizing: border-box; }
  html, body { width: ${size}px; height: ${size}px; overflow: hidden; background: transparent; }
  .tile { width: ${size}px; height: ${size}px; border-radius: ${radius}px;
    background: radial-gradient(circle at 30% 25%, #6E1628 0%, ${WINE} 70%);
    display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .m { font-family: "Cinzel", Georgia, serif; font-weight: 800; color: ${GOLD}; line-height: 1; transform: translateY(${small ? "4%" : "2%"}); }
  .rule { background: linear-gradient(90deg, #F2DE9C, #D4AF37, #C5A059); border-radius: 2px; }
</style></head><body><div class="tile">${inner}</div></body></html>`;
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "dp-icon-"));
function render(size) {
  const html = path.join(tmp, `icon-${size}.html`);
  const png = path.join(tmp, `icon-${size}.png`);
  fs.writeFileSync(html, iconHtml(size));
  execFileSync(browser, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--default-background-color=00000000",
    "--user-data-dir=" + path.join(tmp, "profile-" + size),
    `--window-size=${size},${size}`, "--virtual-time-budget=6000",
    "--screenshot=" + png,
    "file:///" + html.replace(/\\/g, "/")
  ], { stdio: "ignore" });
  return fs.readFileSync(png);
}

// ICO containing PNG images (supported by all current browsers)
function ico(pngs) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(pngs.length, 4);
  const entries = [];
  let offset = 6 + 16 * pngs.length;
  for (const { size, data } of pngs) {
    const e = Buffer.alloc(16);
    e.writeUInt8(size >= 256 ? 0 : size, 0);
    e.writeUInt8(size >= 256 ? 0 : size, 1);
    e.writeUInt8(0, 2);
    e.writeUInt8(0, 3);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    entries.push(e);
  }
  return Buffer.concat([header, ...entries, ...pngs.map((p) => p.data)]);
}

fs.mkdirSync(iconDir, { recursive: true });
const favicon = ico([16, 32, 48].map((size) => ({ size, data: render(size) })));
fs.writeFileSync(path.join(root, "src/favicon.ico"), favicon);
console.log("wrote src/favicon.ico");
fs.writeFileSync(path.join(iconDir, "favicon-32.png"), render(32));
console.log("wrote src/assets/icons/favicon-32.png");
fs.writeFileSync(path.join(iconDir, "apple-touch-icon.png"), render(180));
console.log("wrote src/assets/icons/apple-touch-icon.png");
fs.rmSync(tmp, { recursive: true, force: true });
