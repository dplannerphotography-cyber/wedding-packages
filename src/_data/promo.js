// Wedding promo state at build time. With "rolling": true in site.json (the default),
// a promo always runs: the current four-month window from src/_shared/promoWindow.js.
// With "rolling": false, the fixed dates in site.json apply and the promo ends at
// site.promo.ends (every later build then drops promo prices from the HTML).
const site = require("./site.json");
const { windowAt } = require("../_shared/promoWindow.js");

const cfg = site.promo;
const now = Date.now();

module.exports = cfg.rolling
  ? { rolling: true, active: true, endedMessage: cfg.endedMessage, ...windowAt(now, cfg.windowMonths || 4) }
  : {
      rolling: false,
      active: now <= new Date(cfg.ends).getTime(),
      endsAt: new Date(cfg.ends).getTime(),
      ends: cfg.ends,
      endsText: cfg.endsText,
      startsText: cfg.startsText,
      label: cfg.label,
      endedMessage: cfg.endedMessage
    };
