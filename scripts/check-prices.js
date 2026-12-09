// Price guard (run before every build: `npm run check-prices`).
// 1. Prices are written only in src/_shared/prices.json. Any other "₦" amount in the
//    source must be a [[token]] (see docs/PROMOTIONS.md) or an allowed non-DPlanner figure.
// 2. The built site must contain no unfilled [[token]].
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");

// Figures that are not DPlanner prices (market ranges in a guide; a draft template)
const ALLOWED = [
  /Typical range: ₦/,
  /budgeting \*\*₦250,000 to ₦450,000\*\*/,
  /Essential ₦180k \/ Classic ₦250k \/ Signature Album ₦450k/
];
const SKIP_DIRS = new Set(["node_modules", "_site", ".git", "originals"]);
const TEXT = /\.(njk|md|json|js|html|txt)$/;

function walk(dir, out = []) {
  for (const name of fs.readdirSync(dir)) {
    if (SKIP_DIRS.has(name)) continue;
    const p = path.join(dir, name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, out);
    else if (TEXT.test(name)) out.push(p);
  }
  return out;
}

const problems = [];
const exempt = new Set([path.join(root, "src/_shared/prices.json"), path.join(root, "src/_shared/pricing.js"), path.join(root, "src/_data/price.js")]);
for (const file of walk(path.join(root, "src"))) {
  if (exempt.has(file) || file.includes(path.join("src", "assets"))) continue;
  fs.readFileSync(file, "utf8").split(/\r?\n/).forEach((line, i) => {
    if (!/₦\s?\d/.test(line) || ALLOWED.some((re) => re.test(line))) return;
    if (/^\s*\/\//.test(line)) return; // code comments
    problems.push(`${path.relative(root, file)}:${i + 1}: typed price; use a [[token]] from src/_shared/prices.json`);
  });
}

const site = path.join(root, "_site");
if (fs.existsSync(site)) {
  for (const file of walk(site)) {
    const text = fs.readFileSync(file, "utf8");
    const m = text.match(/\[\[[a-zA-Z0-9.]+\]\]|%5B%5B[a-zA-Z0-9.]+%5D%5D/);
    if (m) problems.push(`${path.relative(root, file)}: unfilled price token ${m[0]}`);
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log("Prices OK: one source (src/_shared/prices.json), no typed or unfilled prices.");
