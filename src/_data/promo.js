// The promotional campaign running at build time, from src/_shared/promotions.json.
// Guide: docs/PROMOTIONS.md. The site rebuilds every day at 00:15 WAT, and site.js
// applies the same campaign rules in the browser, so a new campaign's name and dates
// appear on its first day without anyone deploying.
//
// Campaigns never change prices (src/_shared/prices.json). When a campaign is not
// shown, only the promotional framing (campaign name, dates, usual "was" prices)
// disappears; every price stays on the page.
const cfg = require("../_shared/promotions.json");
const { campaignAt, validate } = require("../_shared/campaigns.js");

validate(cfg);

const now = Date.now();
const campaign = campaignAt(now, cfg);
const divisions = campaign ? campaign.divisions : Object.fromEntries(Object.keys(cfg.divisions).map((k) => [k, { ...cfg.divisions[k], showPromo: false }]));
// Bonuses that apply right now: switched on, and (if limited) in this campaign
for (const d of Object.values(divisions)) {
  d.activeBonuses = d.showPromo
    ? (d.bonuses || []).filter((b) => b.active && (!b.onlyDuring || b.onlyDuring.includes(campaign.id)))
    : [];
  d.listedBonuses = d.activeBonuses.filter((b) => !b.hasOwnSection).map((b) => b.label);
}
const weddings = divisions.weddings;
const active = Boolean(campaign && weddings.showPromo);

module.exports = {
  campaign,
  divisions,
  // Wedding promo framing (campaign badge, dates, "was" prices) is on the page
  active,
  showUsualPrice: active && weddings.showUsualPrice === true,
  showCountdown: active && campaign.showCountdown,
  brochure: active && campaign.brochure,
  label: campaign ? campaign.label : "",
  headline: campaign ? campaign.headline : null,
  starts: campaign ? campaign.starts : "",
  ends: campaign ? campaign.ends : "",
  endsAt: campaign ? campaign.endsAt : 0,
  startsText: campaign ? campaign.startsText : "",
  endsText: campaign ? campaign.endsText : "",
  // What the browser needs to recompute the campaign (see site.js)
  client: {
    firstCycleStarts: cfg.firstCycleStarts,
    campaigns: cfg.campaigns.map(({ id, name, startMonth, endMonth, showCountdown }) => ({ id, name, startMonth, endMonth, showCountdown: showCountdown === true })),
    beforeFirstCycle: (cfg.beforeFirstCycle || []).map(({ id, label, starts, ends, showCountdown }) => ({ id, label, starts, ends, showCountdown: showCountdown === true })),
    builtLabel: campaign ? campaign.label : null
  }
};
