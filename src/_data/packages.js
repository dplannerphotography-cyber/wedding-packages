// Wedding packages, from src/_shared/packages.json (edit prices and wording there).
// Once the promo has ended, each package's `post` fields replace the promo wording,
// so titles, descriptions, share text and FAQs no longer quote promo prices.
const promo = require("./promo.js");
const raw = require("../_shared/packages.json");

module.exports = raw.map((pkg) => {
  const { post = {}, ...base } = pkg;
  if (promo.active) return base;
  const { faqs: faqOverrides = {}, ...fields } = post;
  return {
    ...base,
    ...fields,
    faqs: base.faqs.map((f, i) => (faqOverrides[i] ? { ...f, a: faqOverrides[i] } : f))
  };
});
