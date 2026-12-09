// FAQs on /weddings/. Rendered as the visible accordion and as FAQPage JSON-LD, so the
// two can never disagree. Package wording comes from src/_shared/packages.json.
const promo = require("./promo.js");
const packages = require("./packages.js");

const naira = (n) => "₦" + Number(n).toLocaleString("en-NG");
const bySlug = Object.fromEntries(packages.map((p) => [p.slug, p]));
const { essential, classic, signature } = bySlug;
const addon = bySlug["album-addon"];

const costAnswer = (withPrices) => {
  const describe = (p) => `${p.name}${withPrices ? ` at ${naira(p.price)}` : ""} (${p.summary})`;
  return (
    `DPlanner Photography offers three wedding packages: ${describe(essential)}, ${describe(classic)}, and ${describe(signature)}. ` +
    (withPrices
      ? `The Album Collection can also be added to Essential or Classic for ${naira(addon.price)}. These promo prices apply to bookings secured by ${promo.endsText}.`
      : `The Album Collection can also be added to Essential or Classic. ${promo.endedMessage}`)
  );
};

const data = require("../_shared/pricing.js").fillDeep([
  // aPost: shown by the browser from midnight until the next rebuild drops the promo answer
  promo.active
    ? { q: "How much does wedding photography cost in Ibadan with DPlanner Photography?", a: costAnswer(true), aPost: costAnswer(false) }
    : { q: "How much does wedding photography cost in Ibadan with DPlanner Photography?", a: costAnswer(false) },
  {
    q: "What is the turnaround time for wedding photos and videos?",
    a: "Cinematic highlight films are delivered within 1 week after the wedding. Edited high-resolution wedding photos are delivered within 3–4 weeks. Studio portraits are delivered within 24 hours (with same-day express delivery available at +[[studio.expressPerPicture]] per picture)."
  },
  {
    q: "How do we secure our wedding date with DPlanner Photography?",
    a: "A 50% non-refundable deposit secures your wedding date on our calendar. Dates are held first come, first served once the deposit is paid and confirmed. The remaining balance is due before final delivery."
  },
  {
    q: "Do you cover traditional Yoruba weddings and white weddings?",
    a: "Yes. We specialize in both Yoruba traditional engagements (Alaga coordination, Aso-Oke, bridal entrance, proposal letter, gift presentation) and white wedding ceremonies and receptions across Ibadan, Lagos, and nationwide."
  },
  {
    q: "Which wedding venues do you cover in Ibadan?",
    a: "We cover weddings across all parts of Ibadan and Oyo State, from major event spaces like Jogor Centre (Ring Road), Manhattan Hall (Jericho), and The Civic Centre (Idi-Ape) to church auditoriums, hotel banquet halls, and family compounds."
  }
]);
// Assigned via a const so Node's CJS lexer doesn't treat this as a re-export of pricing.js.
module.exports = data;
