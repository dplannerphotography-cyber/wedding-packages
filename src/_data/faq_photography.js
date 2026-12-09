// Studio-page FAQs: wording in src/_shared/faq_photography.json, prices from src/_shared/prices.json
const data = require("../_shared/pricing.js").fillDeep(require("../_shared/faq_photography.json"));
// Assigned via a const so Node's CJS lexer doesn't treat this as a re-export of pricing.js.
module.exports = data;
