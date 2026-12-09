// Rolling wedding promo: one promo per four-month window, back to back, all year
// (January–April, May–August, September–December, Lagos time). Prices stay as set in
// src/_shared/packages.json until the owner changes them there.
//
// The site rebuilds daily at 00:15 WAT, so a new window's dates appear on its first day.
// site.js applies the same calculation in the browser, so dates stay right even if a
// rebuild is late. Set "rolling": false in site.json to return to a single fixed end date.
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const LAGOS_OFFSET_MS = 60 * 60 * 1000; // WAT is UTC+1 all year (no daylight saving)

function windowAt(nowMs, lengthMonths = 4) {
  const lagos = new Date(nowMs + LAGOS_OFFSET_MS);
  const y = lagos.getUTCFullYear();
  const startMonth = Math.floor(lagos.getUTCMonth() / lengthMonths) * lengthMonths;
  const endMonth = startMonth + lengthMonths - 1;
  const lastDay = new Date(Date.UTC(y, endMonth + 1, 0)).getUTCDate();
  const pad = (n) => String(n).padStart(2, "0");
  const ends = `${y}-${pad(endMonth + 1)}-${pad(lastDay)}T23:59:59+01:00`;
  return {
    starts: `${y}-${pad(startMonth + 1)}-01T00:00:00+01:00`,
    ends,
    endsAt: new Date(ends).getTime(),
    startsText: `1 ${MONTHS[startMonth]} ${y}`,
    endsText: `${lastDay} ${MONTHS[endMonth]} ${y}`,
    label: `${MONTHS[startMonth]} – ${MONTHS[endMonth]} ${y} promo`
  };
}

module.exports = { windowAt, MONTHS };
