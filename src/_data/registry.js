// Registry wedding settings.
// The starting price is a PROPOSAL until the owner approves it. While priceApproved
// is false, the live build shows no price. To preview the proposed price locally:
//   SHOW_PROPOSED_PRICES=1 npx @11ty/eleventy --serve
const priceApproved = false;
const preview = process.env.SHOW_PROPOSED_PRICES === "1";

module.exports = {
  startingPrice: 50000,
  priceApproved,
  showPrice: priceApproved || preview,
  isProposal: !priceApproved,
  // Preview builds also show the empty photo grid so its layout can be reviewed.
  preview,
};
