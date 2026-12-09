#!/usr/bin/env node
// Tests the promotional campaign rules (src/_shared/promotions.json + campaigns.js) and
// checks that the browser copy in src/assets/js/site.js gives identical answers.
// Run: node scripts/test-campaigns.js
const fs = require("fs");
const path = require("path");
const assert = require("assert");
const cfg = require("../src/_shared/promotions.json");
const { campaignAt, validate } = require("../src/_shared/campaigns.js");
const promoClient = (() => {
  // Same shape as promo.client in src/_data/promo.js
  return {
    firstCycleStarts: cfg.firstCycleStarts,
    campaigns: cfg.campaigns.map(({ id, name, startMonth, endMonth, showCountdown }) => ({ id, name, startMonth, endMonth, showCountdown: showCountdown === true })),
    beforeFirstCycle: (cfg.beforeFirstCycle || []).map(({ id, label, starts, ends, showCountdown }) => ({ id, label, starts, ends, showCountdown: showCountdown === true }))
  };
})();

// Browser copy: the code in site.js from "var MONTHS" up to the end-of-campaignAt marker
const siteJs = fs.readFileSync(path.join(__dirname, "../src/assets/js/site.js"), "utf8");
const from = siteJs.indexOf("  var MONTHS = [");
const to = siteJs.indexOf("  /* end of campaignAt");
assert(from > 0 && to > from, "could not find campaignAt in site.js");
const browserCampaignAt = new Function(siteJs.slice(from, to) + "\nreturn campaignAt;")();

let failures = 0;
const check = (name, fn) => {
  try { fn(); console.log("  ok   " + name); }
  catch (e) { failures++; console.log("  FAIL " + name + "\n       " + e.message); }
};
const at = (iso) => new Date(iso).getTime();

validate(cfg);
console.log("Campaign rules");

const transitions = [
  ["2026-12-31T23:59:59+01:00", "September – December 2026 promo", "1 September 2026", "31 December 2026"],
  ["2027-01-01T00:00:00+01:00", "New Year Celebration Promo 2027", "1 January 2027", "30 April 2027"],
  ["2027-04-30T23:59:59+01:00", "New Year Celebration Promo 2027", "1 January 2027", "30 April 2027"],
  ["2027-05-01T00:00:00+01:00", "Mid-Year Celebration Promo 2027", "1 May 2027", "31 August 2027"],
  ["2027-08-31T23:59:59+01:00", "Mid-Year Celebration Promo 2027", "1 May 2027", "31 August 2027"],
  ["2027-09-01T00:00:00+01:00", "End-of-Year Celebration Promo 2027", "1 September 2027", "31 December 2027"],
  ["2027-12-31T23:59:59+01:00", "End-of-Year Celebration Promo 2027", "1 September 2027", "31 December 2027"],
  ["2028-01-01T00:00:00+01:00", "New Year Celebration Promo 2028", "1 January 2028", "30 April 2028"],
  ["2028-02-29T12:00:00+01:00", "New Year Celebration Promo 2028", "1 January 2028", "30 April 2028"],
  // Midnight in Lagos is 23:00 UTC the day before
  ["2027-04-30T23:00:00Z", "Mid-Year Celebration Promo 2027", "1 May 2027", "31 August 2027"],
  ["2027-04-30T22:59:59Z", "New Year Celebration Promo 2027", "1 January 2027", "30 April 2027"]
];
for (const [iso, label, startsText, endsText] of transitions) {
  check(`${iso} → ${label}`, () => {
    const c = campaignAt(at(iso), cfg);
    assert.strictEqual(c.label, label);
    assert.strictEqual(c.startsText, startsText);
    assert.strictEqual(c.endsText, endsText);
    assert(at(iso) <= c.endsAt, "moment is after the campaign's own end");
  });
}

check("countdown deadline is the last second of the campaign (Lagos)", () => {
  assert.strictEqual(campaignAt(at("2027-02-10T10:00:00+01:00"), cfg).endsAt, at("2027-04-30T23:59:59+01:00"));
  assert.strictEqual(campaignAt(at("2028-02-29T10:00:00+01:00"), cfg).endsAt, at("2028-04-30T23:59:59+01:00"));
});

check("every day from 1 Sep 2026 to 31 Dec 2035 has exactly one campaign, with no gaps", () => {
  let prev = null;
  for (let t = at("2026-09-01T00:00:00+01:00"); t <= at("2035-12-31T23:59:59+01:00"); t += 86400000) {
    const c = campaignAt(t, cfg);
    assert(c, "no campaign on " + new Date(t).toISOString());
    if (prev && prev.label !== c.label) {
      assert.strictEqual(c.starts.slice(0, 10), new Date(prev.endsAt + 1000 + 3600000).toISOString().slice(0, 10),
        `gap or overlap between ${prev.label} and ${c.label}`);
    }
    prev = c;
  }
});

check("browser copy (site.js) agrees with the build copy, hourly 2026–2030 and at every boundary", () => {
  const moments = [];
  for (let t = at("2026-08-31T00:00:00+01:00"); t <= at("2030-12-31T23:00:00+01:00"); t += 3600000) moments.push(t);
  for (const [iso] of transitions) moments.push(at(iso), at(iso) - 1000, at(iso) + 1000);
  for (const t of moments) {
    const a = campaignAt(t, cfg);
    const b = browserCampaignAt(t, promoClient);
    if (!a || !b) { assert.strictEqual(Boolean(a), Boolean(b), "one copy has no campaign at " + t); continue; }
    for (const k of ["id", "label", "showCountdown", "endsAt", "startsText", "endsText"]) {
      assert.strictEqual(b[k], a[k], `${k} differs at ${new Date(t).toISOString()}`);
    }
  }
});

check("before the first period there is no campaign (prices still show; only promo wording hides)", () => {
  assert.strictEqual(campaignAt(at("2026-08-31T12:00:00+01:00"), cfg), null);
});

check("a gap between campaigns stops the build", () => {
  const bad = JSON.parse(JSON.stringify(cfg));
  bad.campaigns[1].endMonth = 7;
  assert.throws(() => validate(bad), /gap/);
});
check("overlapping campaigns stop the build", () => {
  const bad = JSON.parse(JSON.stringify(cfg));
  bad.campaigns[1].startMonth = 4;
  assert.throws(() => validate(bad), /overlap/);
});
check("a gap before the first yearly cycle stops the build", () => {
  const bad = JSON.parse(JSON.stringify(cfg));
  bad.beforeFirstCycle[0].ends = "2026-12-30";
  assert.throws(() => validate(bad), /gap/);
});
check("a bonus limited to an unknown campaign stops the build", () => {
  const bad = JSON.parse(JSON.stringify(cfg));
  bad.divisions.registry.bonuses[0].onlyDuring = ["spring"];
  assert.throws(() => validate(bad), /unknown campaign/);
});

check("campaign overrides apply per division without touching the defaults", () => {
  const custom = JSON.parse(JSON.stringify(cfg));
  custom.campaigns[1].divisions = { studio: { showPromo: true, offer: "Test offer" } };
  const mid = campaignAt(at("2027-06-01T12:00:00+01:00"), custom);
  const jan = campaignAt(at("2027-01-15T12:00:00+01:00"), custom);
  assert.strictEqual(mid.divisions.studio.showPromo, true);
  assert.strictEqual(mid.divisions.studio.offer, "Test offer");
  assert.strictEqual(jan.divisions.studio.showPromo, cfg.divisions.studio.showPromo);
  assert.strictEqual(mid.divisions.weddings.showPromo, cfg.divisions.weddings.showPromo);
});

check("campaigns carry no prices (prices live only in prices.json)", () => {
  const text = JSON.stringify(cfg);
  assert(!/₦\s?\d|"price"|"usual"/.test(text), "promotions.json mentions a price");
});

if (failures) {
  console.log(`\n${failures} campaign test(s) failed.`);
  process.exit(1);
}
console.log("\nAll campaign tests passed.");
