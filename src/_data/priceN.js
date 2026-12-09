// {{ priceN.studio.session }} → 20000. Source: src/_shared/prices.json
const data = require("../_shared/pricing.js").prices;
// Assigned via a const so Node's CJS lexer doesn't treat this as a re-export of pricing.js.
module.exports = data;
