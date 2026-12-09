// Eleventy build for dplanner.com.ng. Source in src/, output in _site/.
module.exports = function (eleventyConfig) {
  eleventyConfig.addPassthroughCopy({ "src/assets": "assets" });
  eleventyConfig.addPassthroughCopy({ "src/photography/assets": "photography/assets" });
  eleventyConfig.addPassthroughCopy({ "src/CNAME": "CNAME" });
  eleventyConfig.addPassthroughCopy({ "src/favicon.ico": "favicon.ico" });
  eleventyConfig.addPassthroughCopy({ "src/robots.txt": "robots.txt" });
  eleventyConfig.addPassthroughCopy({ "src/c4d372e5192842bb90f75a6104eb6a58.txt": "c4d372e5192842bb90f75a6104eb6a58.txt" });
  eleventyConfig.addPassthroughCopy({ "src/google2288fffd4948a57b.html": "google2288fffd4948a57b.html" });

  // ₦180,000
  eleventyConfig.addFilter("naira", (n) => "₦" + Number(n).toLocaleString("en-NG"));

  // WhatsApp link with a pre-filled message
  eleventyConfig.addFilter("wa", function (message) {
    const number = this.ctx.site.whatsapp;
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
  });

  eleventyConfig.addFilter("absUrl", function (path) {
    return this.ctx.site.url + path;
  });

  // JSON-LD: output as a safe string for a <script type="application/ld+json">
  eleventyConfig.addFilter("jsonld", (obj) => JSON.stringify(obj, null, 2).replace(/</g, "\\u003c"));

  const studioPackages = require("./src/_data/studio_packages.js");
  const promo = require("./src/_data/promo.js");

  // After the promo ends, strip promo-only markup from every page at build time, so no
  // promo or "was" price survives in the HTML (not just hidden by CSS), mark <html> as
  // promo-ended so post-promo text shows without JavaScript, and point WhatsApp links at
  // their promo-free messages.
  // Prices: every [[studio.session]]-style token in any output (pages, front matter, blog
  // posts, llms.txt, feeds) becomes the approved price from src/_shared/prices.json.
  // An unknown token stops the build, so a typo can never publish a wrong price.
  const pricing = require("./src/_shared/pricing.js");
  // Fill [[price.path]] tokens inside a template, e.g. before truncating an excerpt.
  eleventyConfig.addFilter("fillPrices", (str) => (typeof str === "string" ? pricing.fill(str) : str));
  eleventyConfig.addTransform("fillPrices", function (content) {
    if (typeof content !== "string" || content.indexOf("[[") === -1) return content;
    return pricing.fill(content);
  });

  eleventyConfig.addTransform("promoEnded", function (content) {
    if (promo.active || !(this.page.outputPath || "").endsWith(".html")) return content;
    let html = content.replace(/<html lang="en">/, '<html lang="en" class="promo-ended">');
    html = html.replace(/href="[^"]*"(\s+)data-wa-post="([^"]*)"/g, 'href="$2"');
    const open = /<([a-z][a-z0-9]*)\b[^>]*\bclass="[^"]*\bpromo-only\b[^"]*"[^>]*>/i;
    let m;
    while ((m = open.exec(html))) {
      const tag = m[1].toLowerCase();
      const tagRe = new RegExp("<(/?)" + tag + "\\b[^>]*>", "gi");
      tagRe.lastIndex = m.index + m[0].length;
      let depth = 1, t, end = -1;
      while (depth && (t = tagRe.exec(html))) {
        if (t[1]) depth--; else if (!t[0].endsWith("/>")) depth++;
        if (!depth) end = tagRe.lastIndex;
      }
      if (end < 0) throw new Error("Unclosed promo-only <" + tag + "> in " + this.page.inputPath);
      html = html.slice(0, m.index) + html.slice(end);
    }
    return html;
  });

  // Inline promo text in content: {% promo %}…{% endpromo %} shows only while the promo runs,
  // {% postpromo %}…{% endpostpromo %} only after it. Both switch in the browser at midnight
  // (promo-only / post-promo classes) and are resolved at build time on the next rebuild.
  eleventyConfig.addPairedShortcode("promo", (content) => (promo.active ? `<span class="promo-only">${content}</span>` : ""));
  eleventyConfig.addPairedShortcode("postpromo", (content) => (promo.active ? `<span class="post-promo">${content}</span>` : content));

  // Wedding share images print promo prices; after the promo, use the price-free versions
  // that `npm run og` writes next to them (e.g. essential-standard.png).
  eleventyConfig.addFilter("ogForPromo", (imgPath) =>
    promo.active ? imgPath : imgPath.replace(/\/assets\/og\/(weddings|essential|classic|signature|album-addon)\.png$/, "/assets/og/$1-standard.png")
  );

  eleventyConfig.addFilter("businessSchema", (site) => {
    const isPromoActive = promo.active;
    const offers = studioPackages.map((pkg) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: pkg.fullName || pkg.name,
        description: pkg.schemaDescription
      },
      price: String(pkg.price),
      priceCurrency: "NGN",
      availability: "https://schema.org/InStock",
      url: `${site.url}/studio-prices/#${pkg.anchor}`
    }));

    if (isPromoActive) {
      offers.push({
        "@type": "Offer",
        itemOffered: {
          "@type": "Service",
          name: "Wedding Photography & Film Coverage",
          description: "Full-day photography and cinematic film coverage for traditional and white weddings."
        },
        price: String(require("./src/_shared/prices.json").weddings.essential.price),
        priceCurrency: "NGN",
        priceValidUntil: promo.ends.slice(0, 10),
        availability: "https://schema.org/InStock",
        url: `${site.url}/weddings/`
      });
    }

    return {
      "@context": "https://schema.org",
      "@type": ["LocalBusiness", "ProfessionalService", "Photographer"],
      "@id": site.url + "/#business",
      name: site.name,
      url: site.url + "/",
      image: site.url + "/assets/og/home.png",
      telephone: site.phoneE164,
      email: site.email,
      priceRange: "₦₦",
      address: {
        "@type": "PostalAddress",
        streetAddress: `${site.address.street}, ${site.address.landmark}`,
        addressLocality: site.address.city,
        addressRegion: site.address.region,
        addressCountry: site.address.country
      },
      geo: {
        "@type": "GeoCoordinates",
        latitude: 7.4019,
        longitude: 3.9056
      },
      areaServed: site.areaServed.map((name) => ({ "@type": "City", name })),
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: site.rating.value,
        reviewCount: site.rating.count
      },
      openingHoursSpecification: [
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
          opens: "09:00",
          closes: "19:00"
        },
        {
          "@type": "OpeningHoursSpecification",
          dayOfWeek: ["Sunday"],
          opens: "15:00",
          closes: "19:00"
        }
      ],
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Photography Services",
        itemListElement: offers
      },
      sameAs: [site.social.instagram, site.social.tiktok, site.social.facebook, site.social.x, site.googleUrl]
    };
  });

  eleventyConfig.addFilter("packageSchema", (pkg, site) => {
    const isPromoActive = promo.active;
    const schema = {
      "@context": "https://schema.org",
      "@type": "Service",
      name: pkg.fullName,
      serviceType: "Wedding photography",
      description: pkg.description,
      url: `${site.url}/weddings/${pkg.slug}/`,
      provider: { "@id": site.url + "/#business" },
      areaServed: site.areaServed.map((name) => ({ "@type": "City", name }))
    };

    if (isPromoActive) {
      schema.offers = {
        "@type": "Offer",
        price: String(pkg.price),
        priceCurrency: "NGN",
        priceValidUntil: promo.ends.slice(0, 10),
        availability: "https://schema.org/InStock",
        url: `${site.url}/weddings/${pkg.slug}/`
      };
    } else if (pkg.price2027) {
      schema.offers = {
        "@type": "Offer",
        price: String(pkg.price2027),
        priceCurrency: "NGN",
        availability: "https://schema.org/InStock",
        url: `${site.url}/weddings/${pkg.slug}/`
      };
    }
    return schema;
  });

  eleventyConfig.addFilter("studioPackageSchema", (pkg, site) => ({
    "@context": "https://schema.org",
    "@type": "Service",
    name: pkg.fullName || pkg.name,
    serviceType: "Portrait photography",
    description: pkg.schemaDescription || pkg.description,
    url: `${site.url}/studio-prices/#${pkg.anchor}`,
    provider: { "@id": site.url + "/#business" },
    areaServed: site.areaServed.map((name) => ({ "@type": "City", name })),
    offers: {
      "@type": "Offer",
      price: String(pkg.price),
      priceCurrency: "NGN",
      availability: "https://schema.org/InStock",
      url: `${site.url}/studio-prices/#${pkg.anchor}`
    }
  }));

  // Only answered questions go into FAQPage markup; TODO items are left out.
  eleventyConfig.addFilter("faqSchema", (faqs) => ({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs
      .filter((f) => f.a)
      .map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a }
      }))
  }));

  eleventyConfig.addFilter("breadcrumbSchema", (items, site) => ({
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: item.name,
      item: site.url + item.url
    }))
  }));

  // Date filters
  eleventyConfig.addFilter("dateReadable", (dateObj) => {
    if (!dateObj) return "";
    const d = new Date(dateObj);
    const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    return `${d.getUTCDate()} ${months[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
  });

  eleventyConfig.addFilter("dateIso", (dateObj) => {
    if (!dateObj) return "";
    return new Date(dateObj).toISOString().slice(0, 10);
  });

  eleventyConfig.addFilter("dateRfc822", (dateObj) => {
    if (!dateObj || dateObj === "now") return new Date().toUTCString();
    return new Date(dateObj).toUTCString();
  });

  // Reading time estimate
  eleventyConfig.addFilter("readingTime", (content) => {
    if (!content) return "1 min read";
    const words = content.replace(/<[^>]*>/g, "").split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(1, Math.ceil(words / 200));
    return `${minutes} min read`;
  });

  // BlogPosting JSON-LD Schema
  eleventyConfig.addFilter("blogPostingSchema", (postData, site, pageUrl) => ({
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: postData.title,
    description: postData.description,
    // Featured (hero) image first, then the social share image.
    image: [postData.heroImage, postData.ogImage || "/assets/og/home.png"]
      .filter(Boolean)
      .map((img) => (img.startsWith("http") ? img : site.url + img)),
    datePublished: postData.date ? new Date(postData.date).toISOString().slice(0, 10) : undefined,
    dateModified: postData.dateModified
      ? new Date(postData.dateModified).toISOString().slice(0, 10)
      : postData.date ? new Date(postData.date).toISOString().slice(0, 10) : undefined,
    // A named person when the post sets one; otherwise the studio itself.
    author: postData.author && postData.author !== site.name
      ? { "@type": "Person", name: postData.author, worksFor: { "@type": "Organization", name: site.name, url: site.url + "/" } }
      : { "@type": "Organization", name: site.name, url: site.url + "/" },
    publisher: {
      "@type": "Organization",
      name: site.name,
      url: site.url + "/",
      logo: {
        "@type": "ImageObject",
        url: site.url + "/assets/og/home.png"
      }
    },
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": site.url + pageUrl
    }
  }));

  // Blog posts collection (sorted newest first, excluding drafts)
  eleventyConfig.addCollection("posts", (collectionApi) => {
    return collectionApi
      .getFilteredByGlob("src/blog/posts/*.md")
      .filter((item) => !item.data.draft)
      .sort((a, b) => {
        return (b.date || 0) - (a.date || 0);
      });
  });

  return {
    dir: { input: "src", output: "_site", includes: "_includes", data: "_data" },
    templateFormats: ["njk", "md"],
    htmlTemplateEngine: "njk",
    markdownTemplateEngine: "njk"
  };
};
