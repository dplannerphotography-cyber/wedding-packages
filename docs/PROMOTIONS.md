# Prices and promotional campaigns

How the site's prices and promotions work, and how to change them. Two files control
everything:

| File | Controls |
|---|---|
| `src/_shared/prices.json` | Every price on the site. The only place a price is typed. |
| `src/_shared/promotions.json` | Campaign names, dates, countdowns, bonuses, and which divisions show a promotion. |

The two are independent. **Starting or ending a campaign never changes a price.** Prices
stay exactly as they are until the owner approves new ones and they are changed in
`prices.json`.

Never type a ₦ amount anywhere else. `npm test` fails if one appears in the templates or
data, and the deploy stops.

## The yearly campaign cycle

Three campaigns run back to back, every year, on Lagos time (WAT):

| Campaign | Runs |
|---|---|
| New Year Celebration Promo | 1 January – 30 April |
| Mid-Year Celebration Promo | 1 May – 31 August |
| End-of-Year Celebration Promo | 1 September – 31 December |

The site shows the year after the name, for example "New Year Celebration Promo 2027".
The first yearly cycle starts on 1 January 2027. Before that, the "September – December 2026
promo" runs (the `beforeFirstCycle` entry).

Nobody needs to do anything at a changeover:

- At midnight in Lagos, every open or newly opened page switches to the new campaign's
  name and dates in the visitor's browser (`src/assets/js/site.js`).
- At 00:15 WAT the daily rebuild (`.github/workflows/deploy.yml`) writes the new campaign
  into the HTML itself, for search engines and visitors without JavaScript.

The build stops if campaigns overlap or leave a gap, so a mistake in `promotions.json`
cannot reach the live site.

## How to change things

After any change, run `npm test` and `npm run build`, check the pages, then commit and
push to `main` (pushing publishes the site).

### Change a price (owner approval required)

Edit the number in `src/_shared/prices.json`. It updates every page, card, table, FAQ,
structured data, `llms.txt`, and the price quoted in WhatsApp booking messages.

- Wedding packages have `price` (what the customer pays) and `usual` (the "was" price).
- `usual` must be a price the package genuinely had. Don't raise it to make a saving look
  bigger.
- After changing studio prices, run `npm run rate-card` to redraw the downloadable studio
  price list. After changing wedding prices, run `npm run og` to redraw the share images.

### Rename a campaign or change its headline

In `promotions.json`, under `campaigns`, change `name` (the year is added automatically).
`headline` is optional extra wording; leave it `null` for none.

### Change campaign dates

Change `startMonth` and `endMonth` (1 = January, 12 = December). The months of all
campaigns together must cover the year exactly once. Campaigns always start on the first
day of their start month and end on the last day of their end month.

### Show a countdown

Set `"showCountdown": true` on a campaign. **Only do this when something genuinely ends at
the campaign deadline**, for example a bonus limited to that campaign (`onlyDuring`, below)
or an approved price rise from the next campaign. A countdown is the site telling customers
they will lose something at the deadline; if prices and bonuses continue into the next
campaign, that is untrue. The default is `false` for every campaign.

### Turn a division's promotion on or off

Under `divisions`, each of `weddings`, `registry`, `studio` and `events` has:

| Setting | Effect |
|---|---|
| `showPromo` | `true` shows this division's campaign wording, offer and bonuses. `false` hides them. Prices always stay. |
| `showUsualPrice` | Weddings: `true` shows the "was" price and the saving. `false` hides them, along with "(was …)" in share text and FAQs. |
| `offer` | Optional sentence describing the division's offer, shown beside the campaign name. Only owner-approved offers. |
| `bonuses` | Extras such as a free frame, extra photos or a studio session (below). |

To change a division for one campaign only, add it under that campaign's `divisions`, for
example:

```json
{ "id": "mid-year", "name": "Mid-Year Celebration Promo", "startMonth": 5, "endMonth": 8,
  "divisions": { "studio": { "showPromo": true, "offer": "…approved wording…" } } }
```

Anything not mentioned there keeps its default from the main `divisions` block.

### Add, change or end a bonus

Each bonus looks like this:

```json
{ "id": "frame-16x20", "label": "Free 16 × 20-inch picture frame",
  "appliesTo": ["registry-express", "registry-luxury"], "active": true,
  "onlyDuring": null, "hasOwnSection": true }
```

- `active`: `false` ends the bonus everywhere.
- `appliesTo`: which packages get it (by package slug).
- `onlyDuring`: `null` for every campaign, or a list of campaign ids (for example
  `["new-year"]`) to limit it.
- `hasOwnSection`: `true` when the page already presents the bonus in its own section, as
  the registry page does for the frame. Other bonuses are listed in a short line beside the
  division's campaign name.

The **free 16 × 20 frame** applies only to Registry Express and Registry Luxury. Its
wording and photo are in `src/_data/registry.js`; whether it runs, and for which packages,
is set here.

### Wedding promo brochure

The PDF at `/assets/dplanner-wedding-promo.pdf` says "Bookings close 31 December 2026". Its
footer link is hidden (`"brochure": false` on the 2026 period) because prices continue into
2027, so the deadline would mislead. The file stays online, so links already shared still
work. To link a new brochure from the footer, add `"brochure": true` to that campaign and
replace the PDF.

## Honesty rules

- No invented "was" prices, savings, scarcity or deadlines.
- Countdowns only for real deadlines (see above).
- No unapproved discounts or bonuses.
- Never raise a price without the owner's approval.

## Checks

- `npm test` runs `scripts/test-campaigns.js` and `scripts/check-prices.js`. The campaign
  test covers each changeover (31 Dec → 1 Jan, 30 Apr → 1 May, 31 Aug → 1 Sep), the leap
  day, every day to 2035 for gaps and overlaps, and that the browser copy of the campaign
  rules in `site.js` agrees with the build copy (`src/_shared/campaigns.js`). If you change
  one copy, change the other.
- The deploy workflow runs `npm test` before building and checks the built pages for
  unfilled prices.
- GitHub pauses scheduled workflows in a repository with no activity for 60 days. If
  that happens, campaign names and dates still switch in visitors' browsers, but the HTML
  (and what search engines see) waits for the next push or a manual run (Actions > Build
  and deploy site > Run workflow).
