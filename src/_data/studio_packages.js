// Studio packages: wording in src/_shared/studio_packages.json, prices from
// src/_shared/prices.json (filled into [[...]] tokens).
const pricing = require("../_shared/pricing.js");
const s = pricing.prices.studio;
const numbers = {
  creative: { price: s.creative, expressFeePerPicture: s.expressPerPicture },
  "studio-session": { price: s.session },
  "night-shoot": { price: s.nightShoot, extraPicturePrice: s.nightExtraPicture }
};

module.exports = require("../_shared/studio_packages.json").map((pkg) => {
  if (!numbers[pkg.slug]) throw new Error("No price for studio package " + pkg.slug);
  return pricing.fillDeep({ ...pkg, ...numbers[pkg.slug] });
});
