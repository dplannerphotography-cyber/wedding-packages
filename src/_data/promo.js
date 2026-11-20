// Is the wedding promo still running at build time?
// The deploy workflow rebuilds daily (and at 00:15 WAT on 1 January 2027), so every
// build after the promo ends drops promo prices from the HTML, meta tags, JSON-LD and
// llms files. The browser-side switch in base.njk/site.js covers the minutes between
// midnight and that rebuild.
const site = require("./site.json");

const endsAt = new Date(site.promo.ends).getTime();

module.exports = {
  active: Date.now() <= endsAt,
  endsAt
};
