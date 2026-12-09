// Reads src/_shared/prices.json (the only place prices are written) and fills price
// tokens in text. In JSON data and front matter, write a price as [[studio.session]]
// (shown as ₦20,000) or [[weddings.essential.usual]]. In templates, use
// {{ price.studio.session }} (formatted) or {{ priceN.studio.session }} (number).
const prices = require("./prices.json");

const naira = (n) => "₦" + Number(n).toLocaleString("en-NG");

function get(path) {
  const v = path.split(".").reduce((o, k) => (o == null ? undefined : o[k]), prices);
  if (typeof v !== "number") throw new Error(`Unknown price "${path}" (check src/_shared/prices.json)`);
  return v;
}

const fill = (s) => (typeof s === "string" ? s.replace(/\[\[([a-zA-Z0-9.]+)\]\]/g, (_, p) => naira(get(p))) : s);

function fillDeep(v) {
  if (Array.isArray(v)) return v.map(fillDeep);
  if (v && typeof v === "object") return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fillDeep(x)]));
  return fill(v);
}

function formatted(o = prices) {
  if (typeof o === "number") return naira(o);
  return Object.fromEntries(Object.entries(o).filter(([k]) => !k.startsWith("_")).map(([k, v]) => [k, formatted(v)]));
}

const numbers = JSON.parse(JSON.stringify(prices));
delete numbers._readme;

module.exports = { prices: numbers, get, fill, fillDeep, naira, formatted: formatted() };
