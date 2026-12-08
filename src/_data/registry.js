// Court & registry wedding service (/registry-weddings/).
//
// Prices: approved by the owner on 8 Dec 2026 (starting price ₦50,000 and the
// four package prices below).
//
// Package inclusions and delivery times are DRAFTS until the owner confirms them.
// While inclusionsConfirmed is false, the live build shows each package's name and
// price only ("Message us for what's included"). To review the drafts locally:
//   SHOW_DRAFTS=1 npx @11ty/eleventy --serve
//
// Photos and testimonials: only authentic DPlanner registry work and genuine client
// words, with the couple's permission. Sections stay hidden while the lists are empty.
const preview = process.env.SHOW_DRAFTS === "1";
const inclusionsConfirmed = false;

module.exports = {
  startingPrice: 50000,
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
      price: 50000,
      tagline: "The signing and your first portraits as a married couple.",
      features: [
        "Registry ceremony coverage, including the signing where photos are allowed",
        "Couple and family portraits at the registry",
        "Edited high-resolution photos",
        "Digital delivery (Google Drive)"
      ],
      delivery: "Edited photos within 7 days"
    },
    {
      slug: "registry-express",
      name: "Registry Express",
      price: 65000,
      featured: true,
      badge: "Featured package",
      tagline: "Everything in Essential, with your photos back fast.",
      features: [
        "Everything in Registry Essential",
        "Sneak-peek photos on the wedding day",
        "Priority editing"
      ],
      delivery: "Full gallery within 72 hours"
    },
    {
      slug: "registry-classic",
      name: "Registry Classic",
      price: 80000,
      tagline: "More time for portraits after the ceremony.",
      features: [
        "Everything in Registry Express",
        "Extended couple portrait session after the ceremony",
        "Portraits at an outdoor location in Ibadan"
      ],
      delivery: "Full gallery within 72 hours"
    },
    {
      slug: "registry-luxury",
      name: "Registry Luxury",
      price: 120000,
      tagline: "Your registry day, fully told in photos and film.",
      features: [
        "Everything in Registry Classic",
        "Getting-ready photos before the ceremony",
        "Short highlight video of the day"
      ],
      delivery: "Photos within 72 hours, video within 7 days"
    }
  ],

  // Ibadan's 11 local government areas. Each has its own marriage registry rules.
  areas: [
    "Ibadan North", "Ibadan North-East", "Ibadan North-West", "Ibadan South-East",
    "Ibadan South-West", "Akinyele", "Egbeda", "Ido", "Lagelu", "Oluyole", "Ona Ara"
  ],

  // Genuine client words only: { quote, name, month, source }.
  testimonials: []
};
