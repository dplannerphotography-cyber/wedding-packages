// DPlanner Photography — site script. No dependencies.
(function () {
  "use strict";

  /* ---------- Promotional campaigns ----------
     Browser copy of campaignAt() in src/_shared/campaigns.js (scripts/test-campaigns.js
     checks that the two agree on every day). Rules come from src/_shared/promotions.json
     via window.DP_PROMO. If a page was built during an earlier campaign, its campaign
     name and dates are brought up to date here. Prices never change with a campaign. */
  var promoCfg = window.DP_PROMO || null;
  var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  function pad2(n) { return (n < 10 ? "0" : "") + n; }
  function ymdText(ymd) {
    var p = ymd.split("-");
    return Number(p[2]) + " " + MONTHS[Number(p[1]) - 1] + " " + p[0];
  }
  function campaignAt(ms, cfg) {
    var lagos = new Date(ms + 3600000);
    var y = lagos.getUTCFullYear(), m = lagos.getUTCMonth() + 1;
    var today = y + "-" + pad2(m) + "-" + pad2(lagos.getUTCDate());
    var c = null, starts, ends, label, i;
    if (today < cfg.firstCycleStarts) {
      for (i = 0; i < cfg.beforeFirstCycle.length; i++) {
        var p = cfg.beforeFirstCycle[i];
        if (today >= p.starts && today <= p.ends) { c = p; break; }
      }
      if (!c) return null;
      starts = c.starts; ends = c.ends; label = c.label;
    } else {
      for (i = 0; i < cfg.campaigns.length; i++) {
        if (m >= cfg.campaigns[i].startMonth && m <= cfg.campaigns[i].endMonth) { c = cfg.campaigns[i]; break; }
      }
      if (!c) return null;
      starts = y + "-" + pad2(c.startMonth) + "-01";
      ends = y + "-" + pad2(c.endMonth) + "-" + pad2(new Date(Date.UTC(y, c.endMonth, 0)).getUTCDate());
      label = c.name + " " + y;
    }
    return {
      id: c.id,
      label: label,
      showCountdown: c.showCountdown === true,
      endsAt: new Date(ends + "T23:59:59+01:00").getTime(),
      startsText: ymdText(starts),
      endsText: ymdText(ends)
    };
  }
  /* end of campaignAt (scripts/test-campaigns.js reads the code above this line) */
  var currentCampaign = null;
  function syncPromoWindow() {
    if (!promoCfg) return;
    var c = campaignAt(Date.now(), promoCfg);
    currentCampaign = c;
    if (!c || c.label === promoCfg.renderedLabel) return;
    promoCfg.renderedLabel = c.label;
    document.querySelectorAll("[data-promo-endstext]").forEach(function (el) { el.textContent = c.endsText; });
    document.querySelectorAll("[data-promo-startstext]").forEach(function (el) { el.textContent = c.startsText; });
    document.querySelectorAll("[data-promo-label]").forEach(function (el) {
      el.textContent = el.getAttribute("data-promo-label") === "upper" ? c.label.toUpperCase() : c.label;
    });
  }
  if (promoCfg) promoCfg.renderedLabel = promoCfg.builtLabel;

  document.addEventListener("DOMContentLoaded", function () {
    syncPromoWindow();
    setupMobileNav();
    setupCountdowns();
    setupShareButtons();
    setupPackageHighlight();
    setupDeferredMaps();
    setupAnalytics();
    setupTabs();
    setupBookBar();
    setupStrips();
  });

  /* ---------- Price switcher tabs (ARIA tabs; without JS every panel shows) ---------- */
  function setupTabs() {
    document.querySelectorAll("[data-tabs]").forEach(function (root) {
      var tabs = Array.prototype.slice.call(root.querySelectorAll('[role="tab"]'));
      if (!tabs.length) return;
      function select(tab, focus) {
        tabs.forEach(function (t) {
          var on = t === tab;
          t.setAttribute("aria-selected", on ? "true" : "false");
          t.tabIndex = on ? 0 : -1;
          var panel = document.getElementById(t.getAttribute("aria-controls"));
          if (panel) panel.hidden = !on;
        });
        if (focus) tab.focus();
      }
      tabs.forEach(function (tab, i) {
        tab.addEventListener("click", function () { select(tab, false); });
        tab.addEventListener("keydown", function (e) {
          var next = null;
          if (e.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
          else if (e.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
          else if (e.key === "Home") next = tabs[0];
          else if (e.key === "End") next = tabs[tabs.length - 1];
          if (next) { e.preventDefault(); select(next, true); }
        });
      });
      select(tabs.filter(function (t) { return t.getAttribute("aria-selected") === "true"; })[0] || tabs[0], false);
    });
  }

  /* ---------- Mobile book bar: appears once the hero's booking button has scrolled away,
     hides while the enquiry form, the footer or the on-screen keyboard is in view ---------- */
  function setupBookBar() {
    var bar = document.getElementById("hx-bookbar");
    if (!bar || !("IntersectionObserver" in window)) {
      if (bar) setVisible(true);
      return;
    }
    var trigger = document.querySelector("[data-bookbar-trigger]");
    var blockers = document.querySelectorAll("[data-bookbar-hide], .hx-footer");
    var heroGone = !trigger, blocked = {}, typing = false;

    function setVisible(on) {
      bar.classList.toggle("is-visible", on);
      bar.setAttribute("aria-hidden", on ? "false" : "true");
      bar.querySelectorAll("a").forEach(function (a) { a.tabIndex = on ? 0 : -1; });
    }
    function update() {
      var anyBlocked = Object.keys(blocked).some(function (k) { return blocked[k]; });
      setVisible(heroGone && !anyBlocked && !typing);
    }
    if (trigger) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { heroGone = !en.isIntersecting && en.boundingClientRect.top < 0; });
        update();
      }).observe(trigger);
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { blocked[en.target.__bbId] = en.isIntersecting; });
      update();
    });
    Array.prototype.forEach.call(blockers, function (el, i) { el.__bbId = "b" + i; io.observe(el); });
    document.addEventListener("focusin", function (e) {
      if (e.target.matches && e.target.matches("input, select, textarea")) { typing = true; update(); }
    });
    document.addEventListener("focusout", function (e) {
      if (e.target.matches && e.target.matches("input, select, textarea")) { typing = false; update(); }
    });
    update();
  }

  /* ---------- Selected-work filmstrip: previous/next buttons (swipe and scroll work without JS) ---------- */
  function setupStrips() {
    document.querySelectorAll("[data-strip]").forEach(function (strip) {
      var section = strip.closest("section");
      var nav = section && section.querySelector("[data-strip-nav]");
      if (!nav) return;
      var prev = nav.querySelector("[data-strip-prev]"), next = nav.querySelector("[data-strip-next]");
      var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      function step(dir) { strip.scrollBy({ left: dir * strip.clientWidth * 0.8, behavior: reduce ? "auto" : "smooth" }); }
      function update() {
        prev.disabled = strip.scrollLeft <= 2;
        next.disabled = strip.scrollLeft + strip.clientWidth >= strip.scrollWidth - 2;
      }
      prev.addEventListener("click", function () { step(-1); });
      next.addEventListener("click", function () { step(1); });
      strip.addEventListener("scroll", update, { passive: true });
      window.addEventListener("resize", update);
      nav.hidden = false;
      update();
    });
  }

  /* ---------- Google Maps embed: load only when scrolled near (all screen sizes) ---------- */
  function setupDeferredMaps() {
    var frames = document.querySelectorAll("iframe[data-src]");
    if (!frames.length) return;
    function load(frame) {
      if (frame.getAttribute("src")) return;
      frame.setAttribute("src", frame.getAttribute("data-src"));
    }
    if (!("IntersectionObserver" in window)) {
      frames.forEach(load);
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          load(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { rootMargin: "300px 0px" });
    frames.forEach(function (frame) { io.observe(frame); });
  }

  /* ---------- Mobile menu ---------- */
  function setupMobileNav() {
    var toggle = document.getElementById("nav-toggle");
    var links = document.getElementById("nav-links");
    if (!toggle || !links) return;

    function setOpen(open) {
      links.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }

    toggle.addEventListener("click", function () {
      setOpen(!links.classList.contains("open"));
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && links.classList.contains("open")) {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ---------- Campaign countdown ----------
     Shown only for a campaign whose "showCountdown" is true in promotions.json. Turn that
     on only when the offer really ends at the deadline (docs/PROMOTIONS.md). At the
     deadline the page moves to the next campaign; prices do not change. */
  function setupCountdowns() {
    var boxes = document.querySelectorAll("[data-countdown]");
    if (!boxes.length || !promoCfg) return;

    function tick() {
      syncPromoWindow();
      var c = currentCampaign;
      if (!c || !c.showCountdown) {
        boxes.forEach(function (box) { box.hidden = true; });
        return;
      }
      var left = c.endsAt - Date.now();
      if (left < 0) left = 0;
      var parts = {
        days: Math.floor(left / 86400000),
        hours: Math.floor((left % 86400000) / 3600000),
        minutes: Math.floor((left % 3600000) / 60000),
        seconds: Math.floor((left % 60000) / 1000)
      };
      boxes.forEach(function (box) {
        Object.keys(parts).forEach(function (key) {
          var el = box.querySelector('[data-cd="' + key + '"]');
          if (el) el.textContent = String(parts[key]).padStart(2, "0");
        });
        box.hidden = false;
      });
    }

    tick();
    setInterval(tick, 1000);
  }

  /* ---------- Analytics events (no-op unless the GA4 tag loaded) ---------- */
  function track(name, params) {
    if (typeof window.gtag === "function") window.gtag("event", name, params || {});
  }
  window.dpTrack = track;

  function packageFromText(text) {
    var t = text || "";
    if (/creative portrait/i.test(t)) return "Creative Portrait";
    if (/studio session/i.test(t)) return "Studio Session";
    if (/night shoot/i.test(t)) return "Night Shoot";
    if (/dplanner events/i.test(t)) return "Event";
    if (/birthday/i.test(t)) return "Birthday";
    var reg = t.match(/registry (essential|express|classic|luxury)/i);
    if (reg) return "Registry " + reg[1].charAt(0).toUpperCase() + reg[1].slice(1).toLowerCase();
    if (/registry|court[- ]wedding|civil wedding/i.test(t)) return "Registry Wedding";
    if (/wedding|essential|classic|signature|album/i.test(t)) return "Wedding";
    return "General";
  }

  function setupAnalytics() {
    document.addEventListener("click", function (e) {
      var el = e.target.closest && e.target.closest("a, button");
      if (!el) return;
      var href = el.getAttribute("href") || "";
      var page = location.pathname;

      if (/^https?:\/\/(wa\.me|api\.whatsapp\.com)\//i.test(href)) {
        var msg = "";
        try { msg = new URL(href).searchParams.get("text") || ""; } catch (err) { msg = ""; }
        track("whatsapp_book_click", { package_name: packageFromText(msg), source_page: el.getAttribute("data-source-page") || page });
        return;
      }

      if (/\/assets\/(studio-prices[^/]*\.(jpg|png)|dplanner-wedding-promo\.pdf)$/i.test(href.split("?")[0])) {
        track("rate_card_download", { asset_name: el.getAttribute("download") || href.split("/").pop(), source_page: page });
        return;
      }

      if (el.classList.contains("share-btn")) {
        var shareUrl = el.getAttribute("data-share-url") || "";
        var title = el.getAttribute("data-share-title") || "";
        var name = /#./.test(shareUrl) || /^\/weddings\/[^/]+\/$/.test(shareUrl)
          ? title.split(/ \(| – | - /)[0]
          : (shareUrl === "/weddings/" ? "All Wedding Packages" : "All Studio Prices");
        track("share_price_click", { package_name: name, source_page: page });
        return;
      }

      var dest = null;
      if (/google\.[a-z.]+\/maps\/dir/i.test(href)) dest = "google_directions";
      else if (/google\.[a-z.]+\/maps\/place|g\.page\/|maps\.app\.goo\.gl/i.test(href)) dest = "google_profile";
      else if (/instagram\.com/i.test(href)) dest = "instagram";
      else if (/facebook\.com/i.test(href)) dest = "facebook";
      else if (/tiktok\.com/i.test(href)) dest = "tiktok";
      else if (/(^|\/\/)(www\.)?(x|twitter)\.com/i.test(href)) dest = "x";
      if (dest) track("location_or_social_click", { destination: dest, source_page: page });
    }, true);
  }

  /* ---------- Share / copy link ---------- */
  var toastTimer = null;
  function toast(message) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.hidden = true; }, 2600);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    // Fallback for older browsers and non-HTTPS previews
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(area);
      ok ? resolve() : reject(new Error("copy failed"));
    });
  }

  function setupShareButtons() {
    document.querySelectorAll(".share-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var url = new URL(btn.getAttribute("data-share-url"), location.origin).href;
        var data = {
          title: btn.getAttribute("data-share-title") || document.title,
          text: btn.getAttribute("data-share-text") || "",
          url: url
        };
        var isTouch = window.matchMedia("(pointer: coarse)").matches;

        if (navigator.share && isTouch) {
          navigator.share(data).catch(function () { /* user closed the share sheet */ });
          return;
        }
        copyText(url).then(
          function () { toast("Link copied: " + url.replace(/^https?:\/\//, "")); },
          function () { toast("Copy this link: " + url); }
        );
      });
    });
  }

  /* ---------- Highlight the package a link points to ---------- */
  function setupPackageHighlight() {
    var anchors = ["essential", "classic", "signature", "addon", "creative", "studio-session", "night-shoot"];
    var aliases = { "session": "studio-session", "standard": "studio-session" };

    function highlight() {
      var rawId = location.hash.replace("#", "");
      var id = aliases[rawId] || rawId;
      if (anchors.indexOf(id) === -1) return;
      var card = document.getElementById(id);
      if (!card) return;
      card.scrollIntoView({ behavior: "instant", block: "start" });
      // Scroll once more after fonts and images have settled, in case the layout moved
      setTimeout(function () {
        if (location.hash === "#" + rawId) card.scrollIntoView({ behavior: "instant", block: "start" });
      }, 1200);
      card.classList.remove("is-highlighted");
      void card.offsetWidth; // restart the animation
      card.classList.add("is-highlighted");
      setTimeout(function () { card.classList.remove("is-highlighted"); }, 3200);
    }

    window.addEventListener("hashchange", highlight);
    // Wait a moment so fonts and images settle before scrolling
    if (location.hash) setTimeout(highlight, 350);
  }
})();
