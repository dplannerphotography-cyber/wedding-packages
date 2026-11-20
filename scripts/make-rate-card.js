// Renders the official Studio Rates card from scripts/rate-card/*.njk and the studio data:
//   src/assets/studio-prices.png      1080x1350  (download + on-page preview)
//   src/assets/studio-prices.jpg      1080x1350  (smaller download, WhatsApp/Instagram)
//   src/assets/studio-prices@2x.png   2160x2700  (print)
//   src/assets/og/studio-prices.png   1200x630   (share preview for /studio-prices/)
// The year on the card is the year this script runs (override with RATE_CARD_YEAR).
// Run with `npm run rate-card`. Needs Google Chrome or Edge installed.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");
const nunjucks = require("nunjucks");

const root = path.join(__dirname, "..");
const site = require(path.join(root, "src/_data/site.json"));
const packages = require(path.join(root, "src/_data/studio_packages.json"));
const tplDir = path.join(__dirname, "rate-card");
const fontDir = path.join(tplDir, "fonts");
const assetsDir = path.join(root, "src/assets");

const browsers = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/usr/bin/google-chrome-stable",
  "/usr/bin/chromium-browser",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
].filter(Boolean);
const browser = browsers.find((p) => fs.existsSync(p));
if (!browser) throw new Error("Chrome or Edge not found. Set CHROME_PATH to the browser executable.");

const naira = (n) => "₦" + Number(n).toLocaleString("en-NG");
const escapeHtml = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Embedded fonts (Cormorant Garamond and Plus Jakarta Sans, SIL Open Font License).
// ₦ (U+20A6) lives in the latin-ext files.
const LATIN = "U+0000-00FF, U+0131, U+0152-0153, U+02BB-02BC, U+02C6, U+02DA, U+02DC, U+0304, U+0308, U+0329, U+2000-206F, U+20AC, U+2122, U+2191, U+2193, U+2212, U+2215, U+FEFF, U+FFFD";
const LATIN_EXT = "U+0100-02BA, U+02BD-02C5, U+02C7-02CC, U+02CE-02D7, U+02DD-02FF, U+0304, U+0308, U+0329, U+1D00-1DBF, U+1E00-1E9F, U+1EF2-1EFF, U+2020, U+20A0-20AB, U+20AD-20C0, U+2113, U+2C60-2C7F, U+A720-A7FF";
function face(family, style, weight, file, range) {
  const b64 = fs.readFileSync(path.join(fontDir, file)).toString("base64");
  return `@font-face{font-family:'${family}';font-style:${style};font-weight:${weight};font-display:block;src:url(data:font/woff2;base64,${b64}) format('woff2');unicode-range:${range};}`;
}
const fontFaces = [
  face("Cormorant Garamond", "normal", "300 700", "cormorant-garamond-normal-latin.woff2", LATIN),
  face("Cormorant Garamond", "normal", "300 700", "cormorant-garamond-normal-latin-ext.woff2", LATIN_EXT),
  face("Cormorant Garamond", "italic", "300 700", "cormorant-garamond-italic-latin.woff2", LATIN),
  face("Cormorant Garamond", "italic", "300 700", "cormorant-garamond-italic-latin-ext.woff2", LATIN_EXT),
  face("Plus Jakarta Sans", "normal", "200 800", "plus-jakarta-sans-latin.woff2", LATIN),
  face("Plus Jakarta Sans", "normal", "200 800", "plus-jakarta-sans-latin-ext.woff2", LATIN_EXT)
].join("\n");

const env = new nunjucks.Environment(new nunjucks.FileSystemLoader(tplDir), { autoescape: true });
env.addFilter("naira", naira);
// "{token}" -> package value (₦-formatted for prices and fees), "**x**" -> <b>x</b>
env.addFilter("chip", (text, pkg) => {
  const filled = text.replace(/\{(\w+)\}/g, (_, key) => {
    if (pkg[key] === undefined) throw new Error(`Rate card chip "${text}" needs "${key}" on ${pkg.slug}`);
    return /Price|Fee/.test(key) ? naira(pkg[key]) : pkg[key];
  });
  return escapeHtml(filled).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
});

const year = Number(process.env.RATE_CARD_YEAR) || new Date().getFullYear();
const context = { site, packages, year, fontFaces, siteHost: site.url.replace(/^https?:\/\//, "") };

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "dp-rate-card-"));
const fileUrl = (p) => "file:///" + p.replace(/\\/g, "/");
let profile = 0;
function chrome(args, opts) {
  return execFileSync(browser, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars", "--allow-file-access-from-files",
    "--user-data-dir=" + path.join(tmp, "profile-" + profile++),
    "--virtual-time-budget=15000",
    // GitHub Actions Ubuntu runners block Chrome's sandbox
    ...(process.env.CI ? ["--no-sandbox"] : []),
    ...args
  ], { maxBuffer: 128 * 1024 * 1024, ...opts });
}
function pngSize(file) {
  const b = fs.readFileSync(file);
  return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

// Facts that must appear on the rendered card
function expectedFacts() {
  const facts = [site.phoneDisplay, site.addressLine, site.studioDeposit, `${site.rating.value} from ${site.rating.count} Google reviews`, `RATE CARD  ·  ${year}`];
  for (const p of packages) facts.push(p.name, naira(p.price), p.priceUnit);
  return facts;
}

function render(name, template, width, height, outputs) {
  const html = path.join(tmp, name + ".html");
  fs.writeFileSync(html, env.render(template, context));

  // 1. Fonts must be fully loaded, and the card must carry the expected facts.
  const dom = chrome(["--window-size=" + width + "," + height, "--dump-dom", fileUrl(html)], { encoding: "utf8" });
  const state = (dom.match(/data-fonts="([^"]*)"/) || [])[1];
  if (state !== "ready") throw new Error(`${name}: web fonts not loaded before capture (data-fonts=${state})`);
  const text = dom.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, "").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/\s+/g, " ");
  const factList = template === "rate-card.njk" ? expectedFacts() : [site.phoneDisplay, ...packages.flatMap((p) => [p.name, naira(p.price)])];
  const missing = factList.map((f) => f.replace(/\s+/g, " ")).filter((f) => !text.includes(f));
  if (missing.length) throw new Error(`${name}: missing on card: ${missing.join(" | ")}`);

  // 2. Capture at each scale
  for (const { scale, file } of outputs) {
    const shot = path.join(tmp, `${name}@${scale}.png`);
    chrome(["--window-size=" + width + "," + height, "--force-device-scale-factor=" + scale, "--screenshot=" + shot, fileUrl(html)], { stdio: "ignore" });
    const [w, h] = pngSize(shot);
    if (w !== width * scale || h !== height * scale) throw new Error(`${name}: got ${w}x${h}, expected ${width * scale}x${height * scale}`);
    fs.copyFileSync(shot, file);
    console.log(`wrote ${path.relative(root, file)} (${w}x${h})`);
  }
}

function toJpg(png, jpg, quality) {
  const page = path.join(tmp, "to-jpg.html");
  fs.writeFileSync(page, `<!DOCTYPE html><html><body><img id="i" src="${fileUrl(png)}"><script>
    const img = document.getElementById("i");
    img.onload = () => { const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
      c.getContext("2d").drawImage(img, 0, 0); document.body.setAttribute("data-jpg", c.toDataURL("image/jpeg", ${quality})); };
  </script></body></html>`);
  const dom = chrome(["--dump-dom", fileUrl(page)], { encoding: "utf8" });
  const b64 = (dom.match(/data-jpg="data:image\/jpeg;base64,([^"]+)"/) || [])[1];
  if (!b64) throw new Error("JPG conversion failed for " + png);
  fs.writeFileSync(jpg, Buffer.from(b64, "base64"));
  console.log(`wrote ${path.relative(root, jpg)}`);
}

try {
  render("rate-card", "rate-card.njk", 1080, 1350, [
    { scale: 1, file: path.join(assetsDir, "studio-prices.png") },
    { scale: 2, file: path.join(assetsDir, "studio-prices@2x.png") }
  ]);
  toJpg(path.join(assetsDir, "studio-prices.png"), path.join(assetsDir, "studio-prices.jpg"), 0.92);
  render("rate-card-og", "rate-card-og.njk", 1200, 630, [
    { scale: 1, file: path.join(assetsDir, "og/studio-prices.png") }
  ]);
  console.log(`Rate card year: ${year}`);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}
