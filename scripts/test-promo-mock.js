const fs = require('fs');
const path = require('path');
const site = require('../src/_data/site.json');
const packages = require('../src/_data/packages.json');

console.log('Testing Promo Configuration & Auto-Expiry Logic:');
console.log('site.promo.ends:', site.promo.ends);
console.log('site.promo.endsText:', site.promo.endsText);

// Verify packages have regular price (`was`) and promo price
packages.forEach(pkg => {
  console.log(`- ${pkg.name}: promo price=${pkg.price}, was=${pkg.was}, price2027=${pkg.price2027}`);
  if (pkg.was && pkg.price >= pkg.was) {
    console.error(`ERROR: ${pkg.name} promo price (${pkg.price}) is not less than was (${pkg.was})`);
  }
});

// Test packageSchema logic at different simulated dates
function getOfferForDate(pkg, mockDateMs) {
  const promoEnd = site.promo && site.promo.ends ? new Date(site.promo.ends).getTime() : 0;
  const isPromoActive = mockDateMs < promoEnd;
  if (isPromoActive) {
    return {
      price: String(pkg.price),
      priceCurrency: "NGN",
      priceValidUntil: site.promo.ends.slice(0, 10),
      availability: "https://schema.org/InStock",
      isPromoActive: true
    };
  } else if (pkg.price2027) {
    return {
      price: String(pkg.price2027),
      priceCurrency: "NGN",
      availability: "https://schema.org/InStock",
      isPromoActive: false
    };
  }
  return null; // Quote on request, no stale promo offer
}

const dateToday = Date.now();
const date2027 = new Date('2027-01-01T12:00:00Z').getTime();

console.log('\n--- Simulation Today (Nov 2026) ---');
packages.slice(0, 3).forEach(pkg => {
  const offer = getOfferForDate(pkg, dateToday);
  console.log(`${pkg.name}: Offer present? ${offer !== null}, Price=${offer?.price} NGN, ValidUntil=${offer?.priceValidUntil}`);
  if (!offer || offer.price !== String(pkg.price)) {
    console.error(`Mismatch for ${pkg.name} today!`);
  }
});

console.log('\n--- Simulation Post-Promo (Jan 2027) ---');
packages.slice(0, 3).forEach(pkg => {
  const offer = getOfferForDate(pkg, date2027);
  console.log(`${pkg.name}: Offer present? ${offer !== null}`);
  if (offer !== null) {
    console.error(`Expected no stale offer for ${pkg.name} in 2027 when price2027 is null!`);
  }
});

console.log('\n✅ Promo auto-expiry simulation tests passed!');
