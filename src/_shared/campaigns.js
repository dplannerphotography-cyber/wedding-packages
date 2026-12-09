// Promotional campaigns: which one is running at a given moment (Lagos time).
// Configuration: src/_shared/promotions.json. Guide: docs/PROMOTIONS.md.
//
// From firstCycleStarts, the campaigns repeat every year without any code change.
// Before it, the fixed periods in beforeFirstCycle apply. Campaigns never change
// prices; prices live in src/_shared/prices.json.
//
// src/assets/js/site.js carries a browser copy of campaignAt() (kept identical by
// scripts/test-campaigns.js), so a page built in one campaign shows the next
// campaign's name and dates if a visitor opens it after the switch and before the
// daily rebuild.
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const LAGOS_OFFSET_MS = 60 * 60 * 1000; // WAT is UTC+1 all year (no daylight saving)
const pad = (n) => String(n).padStart(2, "0");
const lastDayOf = (y, month1) => new Date(Date.UTC(y, month1, 0)).getUTCDate();
const textOf = (ymd) => {
  const [y, m, d] = ymd.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
};
const nextDay = (ymd) => {
  const [y, m, d] = ymd.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
};

// Stops the build if campaigns overlap, leave a gap, or are malformed.
function validate(cfg) {
  const fail = (msg) => { throw new Error("src/_shared/promotions.json: " + msg); };
  const covered = new Array(13).fill(0);
  const ids = new Set();
  for (const c of cfg.campaigns) {
    if (!c.id || !c.name) fail("every campaign needs an id and a name");
    if (ids.has(c.id)) fail(`duplicate campaign id "${c.id}"`);
    ids.add(c.id);
    if (!(c.startMonth >= 1 && c.endMonth <= 12 && c.startMonth <= c.endMonth)) fail(`campaign "${c.id}" has invalid months`);
    for (let m = c.startMonth; m <= c.endMonth; m++) covered[m]++;
  }
  for (let m = 1; m <= 12; m++) {
    if (covered[m] === 0) fail(`no campaign covers ${MONTHS[m - 1]} (gap)`);
    if (covered[m] > 1) fail(`more than one campaign covers ${MONTHS[m - 1]} (overlap)`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cfg.firstCycleStarts)) fail("firstCycleStarts must be YYYY-MM-DD");
  const [, fm, fd] = cfg.firstCycleStarts.split("-").map(Number);
  if (fd !== 1 || !cfg.campaigns.some((c) => c.startMonth === fm)) fail("firstCycleStarts must be the first day of a campaign");
  const before = [...(cfg.beforeFirstCycle || [])].sort((a, b) => (a.starts < b.starts ? -1 : 1));
  before.forEach((p, i) => {
    if (!p.id || !p.label || !p.starts || !p.ends || p.starts > p.ends) fail(`beforeFirstCycle period "${p.id}" is malformed`);
    if (ids.has(p.id)) fail(`duplicate campaign id "${p.id}"`);
    ids.add(p.id);
    const next = i + 1 < before.length ? before[i + 1].starts : cfg.firstCycleStarts;
    if (nextDay(p.ends) < next) fail(`gap after "${p.id}" (ends ${p.ends}, next starts ${next})`);
    if (nextDay(p.ends) > next) fail(`"${p.id}" overlaps what follows it (ends ${p.ends}, next starts ${next})`);
  });
  for (const [name, d] of Object.entries(cfg.divisions)) {
    for (const b of d.bonuses || []) {
      if (!b.id || !b.label || !Array.isArray(b.appliesTo)) fail(`bonus in ${name} needs id, label and appliesTo`);
      if (b.onlyDuring && !b.onlyDuring.every((id) => ids.has(id))) fail(`bonus "${b.id}" names an unknown campaign in onlyDuring`);
    }
  }
}

// Division settings for one campaign: the defaults, with the campaign's overrides on top.
function divisionsFor(cfg, overrides = {}) {
  const out = {};
  for (const [name, base] of Object.entries(cfg.divisions)) {
    out[name] = { ...base, ...(overrides[name] || {}) };
  }
  return out;
}

// The campaign running at nowMs, or null if none (only possible before the first period).
function campaignAt(nowMs, cfg) {
  const lagos = new Date(nowMs + LAGOS_OFFSET_MS);
  const y = lagos.getUTCFullYear();
  const m = lagos.getUTCMonth() + 1;
  const today = `${y}-${pad(m)}-${pad(lagos.getUTCDate())}`;
  let c, starts, ends, label;
  if (today < cfg.firstCycleStarts) {
    c = (cfg.beforeFirstCycle || []).find((p) => today >= p.starts && today <= p.ends);
    if (!c) return null;
    starts = c.starts;
    ends = c.ends;
    label = c.label;
  } else {
    c = cfg.campaigns.find((x) => m >= x.startMonth && m <= x.endMonth);
    starts = `${y}-${pad(c.startMonth)}-01`;
    ends = `${y}-${pad(c.endMonth)}-${pad(lastDayOf(y, c.endMonth))}`;
    label = `${c.name} ${y}`;
  }
  return {
    id: c.id,
    label,
    headline: c.headline || null,
    showCountdown: c.showCountdown === true,
    brochure: c.brochure === true,
    starts: `${starts}T00:00:00+01:00`,
    ends: `${ends}T23:59:59+01:00`,
    endsAt: new Date(`${ends}T23:59:59+01:00`).getTime(),
    startsText: textOf(starts),
    endsText: textOf(ends),
    divisions: divisionsFor(cfg, c.divisions)
  };
}

module.exports = { campaignAt, validate, divisionsFor, MONTHS };
