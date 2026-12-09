// Court & registry wedding service (/registry-weddings/).
//
// Prices: approved by the owner on 8 Dec 2026; the numbers live in src/_shared/prices.json.
//
// Package inclusions and delivery times: confirmed by the owner on 8 Dec 2026.
// (If they are ever set back to unconfirmed, the live build shows name and price only;
// SHOW_DRAFTS=1 previews drafts locally.)
//
// Photos and testimonials: only authentic DPlanner registry work and genuine client
// words, with the couple's permission. Sections stay hidden while the lists are empty.
const preview = process.env.SHOW_DRAFTS === "1";
const rp = require("../_shared/prices.json").registry; // prices live in src/_shared/prices.json
const inclusionsConfirmed = true;

// Free 16 × 20 frame bonus: switched on/off, and limited to packages, in
// src/_shared/promotions.json (divisions.registry.bonuses, id "frame-16x20").
const promoState = require("./promo.js");
const reg = promoState.divisions.registry;
const frame = (reg.bonuses || []).find((b) => b.id === "frame-16x20");
const frameOn = Boolean(
  reg.showPromo && frame && frame.active &&
  (!frame.onlyDuring || (promoState.campaign && frame.onlyDuring.includes(promoState.campaign.id)))
);

const data = {
  startingPrice: Math.min(rp.essential, rp.express, rp.classic, rp.luxury),
  priceApproved: true,
  showPrice: true,
  isProposal: false,
  inclusionsConfirmed,
  showInclusions: inclusionsConfirmed || preview,
  preview,

  packages: [
    {
      slug: "registry-essential",
      name: "Registry Essential",
      price: rp.essential,
      duration: "90 minutes",
      edited: 40,
      tagline: "Your ceremony and your first portraits as a married couple.",
      features: [
        "90 minutes of coverage",
        "40 edited pictures",
        "Ceremony coverage",
        "Couple and family portraits"
      ],
      delivery: "Digital delivery within 72 hours"
    },
    {
      slug: "registry-express",
      name: "Registry Express",
      price: rp.express,
      duration: "2 hours",
      edited: 60,
      featured: true,
      badge: "Featured package",
      tagline: "More pictures, every usable shot, and 10 favourites within 24 hours.",
      features: [
        "2 hours of coverage",
        "60 edited pictures",
        "All usable JPEG pictures",
        "Ceremony and certificate signing coverage",
        "Couple and family portraits",
        "10 priority pictures within 24 hours"
      ],
      delivery: "Complete delivery within 72 hours"
    },
    {
      slug: "registry-classic",
      name: "Registry Classic",
      price: rp.classic,
      duration: "3 hours",
      edited: 80,
      tagline: "More time, with outdoor couple portraits after the ceremony.",
      features: [
        "3 hours of coverage",
        "80 edited pictures",
        "All usable JPEG pictures",
        "Ceremony coverage",
        "Outdoor couple portraits"
      ],
      delivery: "Delivery within 72 hours"
    },
    {
      slug: "registry-luxury",
      name: "Registry Luxury",
      price: rp.luxury,
      duration: "4 hours",
      edited: 120,
      tagline: "Your registry day in pictures and a cinematic highlight video.",
      features: [
        "4 hours of coverage",
        "120 edited pictures",
        "All usable JPEG pictures",
        "One-minute cinematic highlight video",
        "Private online gallery"
      ],
      delivery: "Complete delivery within 5 days"
    }
  ],

  // Limited-time promotional bonus (owner-approved 8 Dec 2026). Not a permanent
  // package inclusion. On/off and which packages get it: src/_shared/promotions.json.
  // images: owner-supplied photos of real WEDDING frame samples only, and only where
  // the owner has confirmed the client's permission for public use.
  promo: {
    active: frameOn,
    label: "PROMO BONUS: FREE 16 × 20-INCH FRAME",
    short: "FREE 16 × 20-inch picture frame",
    headline: "Your Wedding Memories, Beautifully Framed — At No Extra Cost.",
    images: [
      {
        src: "/assets/images/registry/free-frame-sample-white-wedding.webp",
        width: 720, height: 902,
        alt: "A real DPlanner 16 × 20-inch frame sample: a bride and groom's white-wedding portrait printed and framed",
        caption: "Wedding frame sample"
      }
    ]
  },

  // Optional extras. Only the studio session has a published price; the rest are quoted.
  extras: [
    { name: "Studio session at our Yemetu studio", price: require("../_shared/pricing.js").formatted.studio.session, link: "/studio-prices/" },
    { name: "Extra coverage time", price: "Quoted on WhatsApp" },
    { name: "Additional edited pictures", price: "Quoted on WhatsApp" },
    { name: "Printed photos or a photo album", price: "Quoted on WhatsApp" }
  ],

  // Ibadan's 11 local government areas. Each has its own marriage registry rules.
  areas: [
    "Ibadan North", "Ibadan North-East", "Ibadan North-West", "Ibadan South-East",
    "Ibadan South-West", "Akinyele", "Egbeda", "Ido", "Lagelu", "Oluyole", "Ona Ara"
  ],

  // Genuine client words only: { quote, name, month, source }.
  testimonials: []
};

// Packages that get the frame bonus (from promotions.json appliesTo)
for (const pkg of data.packages) pkg.promoFrame = Boolean(frame && frame.appliesTo.includes(pkg.slug));
for (const slug of frame ? frame.appliesTo : []) {
  if (!data.packages.some((p) => p.slug === slug)) throw new Error('promotions.json: frame bonus names unknown registry package "' + slug + '"');
}

module.exports = data;
