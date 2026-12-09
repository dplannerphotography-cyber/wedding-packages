// Wedding packages, from src/_shared/packages.json (edit wording there).
// Prices come from src/_shared/prices.json; [[...]] tokens in the wording are filled from it.
// Campaigns (src/_shared/promotions.json) never change these prices. When usual prices
// are switched off there ("showUsualPrice": false), "(was …)" and promo wording are
// removed from titles, share text and FAQs; the prices themselves stay.
const pricing = require("../_shared/pricing.js");
const promo = require("./promo.js");
const priceKey = { essential: "essential", classic: "classic", signature: "signature", "album-addon": "albumAddon" };

const withoutUsual = (str) =>
  str
    .replace(/ \(was \[\[[a-zA-Z0-9.]+\]\]\)/g, "")
    .replace(/During our current promo it is /g, "It is ")
    .replace(/ at our current promo price/g, "");
const mapStrings = (v, fn) =>
  typeof v === "string" ? fn(v)
    : Array.isArray(v) ? v.map((x) => mapStrings(x, fn))
    : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, mapStrings(x, fn)]))
    : v;

const data = require("../_shared/packages.json").map((pkg) => {
  const p = pricing.prices.weddings[priceKey[pkg.slug]];
  if (!p) throw new Error("No price for wedding package " + pkg.slug + " in src/_shared/prices.json");
  const wording = promo.showUsualPrice ? pkg : mapStrings(pkg, withoutUsual);
  return pricing.fillDeep({ ...wording, price: p.price, was: p.usual });
});

module.exports = data;
