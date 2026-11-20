// Wedding packages, from src/_shared/packages.json (edit prices and wording there).
// Once the promo has ended, each package's `post` fields replace the promo wording,
// so titles, descriptions, share text and FAQs no longer quote promo prices.
const promo = require("./promo.js");
const raw = require("../_shared/packages.json");

module.exports = raw.map((pkg) => {
  const { post = {}, ...base } = pkg;
  const { faqs: faqOverrides = {}, ...fields } = post;
  if (promo.active) {
    // Keep the post-promo answer alongside, so the page can switch in the browser at midnight
    return { ...base, faqs: base.faqs.map((f, i) => (faqOverrides[i] ? { ...f, aPost: faqOverrides[i] } : f)) };
  }
  return {
    ...base,
    ...fields,
    faqs: base.faqs.map((f, i) => (faqOverrides[i] ? { ...f, a: faqOverrides[i] } : f))
  };
});
