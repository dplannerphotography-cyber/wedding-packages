// Generates the 1200x630 share images (WhatsApp / Facebook / X previews) into src/assets/og/
// plus the 1080x1350 phone-friendly downloadable Studio Price List card into src/assets/studio-prices.png.
// Run with `npm run og` after changing a package name or price. Needs Google Chrome or Edge installed.
const fs = require("fs");
const os = require("os");
const path = require("path");
const { execFileSync } = require("child_process");

const root = path.join(__dirname, "..");
const site = require(path.join(root, "src/_data/site.json"));
const packages = require(path.join(root, "src/_shared/packages.json"));
const studioPackages = require(path.join(root, "src/_data/studio_packages.json"));
const outDir = path.join(root, "src/assets/og");
const assetsDir = path.join(root, "src/assets");
const naira = (n) => "₦" + Number(n).toLocaleString("en-NG");

const browsers = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/usr/bin/google-chrome",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
].filter(Boolean);
const browser = browsers.find((p) => fs.existsSync(p));
if (!browser) throw new Error("Chrome or Edge not found. Set CHROME_PATH to the browser executable.");

// Real adult studio portrait from src/assets/portfolio/ (no children's photos)
const bgImgPath = path.join(root, "src/assets/portfolio/studio-portrait-white-shirt-burgundy-headwrap-ibadan.jpg");
const bgBase64 = "data:image/jpeg;base64," + fs.readFileSync(bgImgPath).toString("base64");

function card({ kicker, title, price, was, line, flag }) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800&family=Plus+Jakarta+Sans:wght@500;700;800&display=swap" rel="stylesheet">
<style>
  * { margin: 0; box-sizing: border-box; }
  body { width: 1200px; height: 630px; overflow: hidden; font-family: "Plus Jakarta Sans", sans-serif;
    background: #6e1628; color: #fff;
    display: flex; flex-direction: column; justify-content: space-between; padding: 56px 70px; }
  .top { display: flex; justify-content: space-between; align-items: flex-start; }
  .brand { font-family: "Cinzel", serif; font-weight: 800; font-size: 40px; letter-spacing: 2px; }
  .brand small { display: block; font-family: "Plus Jakarta Sans", sans-serif; font-size: 16px; letter-spacing: 6px; color: #f7df99; font-weight: 700; margin-top: 6px; }
  .flag { background: linear-gradient(135deg, #f7df99, #cba043); color: #1a1505; font-weight: 800; font-size: 22px; letter-spacing: 2px; padding: 10px 24px; border-radius: 40px; }
  .kicker { font-size: 24px; letter-spacing: 5px; color: #f7df99; font-weight: 700; text-transform: uppercase; }
  h1 { font-family: "Cinzel", serif; font-size: ${title.length > 22 ? 62 : 78}px; line-height: 1.08; margin: 12px 0 18px; }
  .price { display: flex; align-items: baseline; gap: 26px; }
  .price b { font-size: 92px; font-weight: 800; color: #f7df99; letter-spacing: -2px; }
  .price s { font-size: 40px; opacity: .75; }
  .line { font-size: 27px; font-weight: 500; opacity: .95; }
  .foot { display: flex; justify-content: space-between; align-items: center; font-size: 23px; font-weight: 700;
    border-top: 1px solid rgba(255,255,255,.25); padding-top: 22px; }
  .foot span:last-child { color: #f7df99; }
</style></head><body>
  <div class="top">
    <div class="brand">DPLANNER<small>PHOTOGRAPHY | IBADAN</small></div>
    ${flag ? `<div class="flag">${flag}</div>` : ""}
  </div>
  <div>
    <div class="kicker">${kicker}</div>
    <h1>${title}</h1>
    ${price ? `<div class="price"><b>${price}</b>${was ? `<s>${was}</s>` : ""}</div>` : ""}
    ${line ? `<div class="line">${line}</div>` : ""}
  </div>
  <div class="foot"><span>★ ${site.rating.value} from ${site.rating.count} Google reviews</span><span>dplanner.com.ng</span></div>
</body></html>`;
}

function studioOgCard() {
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
<style>
  * { margin: 0; box-sizing: border-box; }
  body {
    width: 1200px; height: 630px; overflow: hidden;
    font-family: "Plus Jakarta Sans", sans-serif;
    background: #1a0b10; color: #fff; position: relative;
    display: flex; flex-direction: column; justify-content: space-between;
    padding: 40px 54px 36px;
  }
  .bg-photo {
    position: absolute; top: 0; right: 0; width: 560px; height: 630px;
    background-image: url("${bgBase64}");
    background-size: cover; background-position: center 12%;
    opacity: 0.65; z-index: 0;
  }
  .bg-overlay {
    position: absolute; inset: 0;
    background: linear-gradient(90deg, #4b0e1b 0%, rgba(75,14,27,0.92) 50%, rgba(28,8,13,0.48) 100%);
    z-index: 1;
  }
  .content { position: relative; z-index: 2; display: flex; flex-direction: column; justify-content: space-between; height: 100%; }
  .top { display: flex; justify-content: space-between; align-items: center; }
  .brand { font-family: "Cinzel", serif; font-weight: 800; font-size: 34px; letter-spacing: 2px; }
  .brand small { display: block; font-family: "Plus Jakarta Sans", sans-serif; font-size: 14px; letter-spacing: 5px; color: #f7df99; font-weight: 700; margin-top: 4px; }
  .pill { background: linear-gradient(135deg, #f7df99, #cba043); color: #1a1505; font-weight: 800; font-size: 17px; letter-spacing: 1.5px; padding: 9px 22px; border-radius: 40px; text-transform: uppercase; }
  .heading h1 { font-family: "Cinzel", serif; font-size: 46px; font-weight: 800; color: #fff; letter-spacing: 0.5px; margin-bottom: 4px; }
  .heading p { font-size: 19px; color: #f7df99; font-weight: 600; }
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; margin: 14px 0; }
  .pkg {
    background: rgba(255,255,255,0.09);
    border: 1.5px solid rgba(247,223,153,0.35);
    border-radius: 16px; padding: 20px 20px 18px;
    backdrop-filter: blur(8px);
    display: flex; flex-direction: column; justify-content: space-between;
  }
  .pkg.featured {
    background: linear-gradient(145deg, rgba(247,223,153,0.22), rgba(110,22,40,0.88));
    border: 2px solid #f7df99;
  }
  .pkg-tag { font-size: 12px; font-weight: 800; letter-spacing: 1.5px; text-transform: uppercase; color: #f7df99; margin-bottom: 6px; }
  .pkg-name { font-family: "Cinzel", serif; font-size: 23px; font-weight: 800; color: #fff; margin-bottom: 8px; }
  .pkg-price { font-size: 38px; font-weight: 800; color: #f7df99; line-height: 1.05; }
  .pkg-unit { font-size: 14px; color: rgba(255,255,255,0.85); font-weight: 600; margin-bottom: 10px; }
  .pkg-desc { font-size: 14.5px; color: rgba(255,255,255,0.94); line-height: 1.4; font-weight: 500; }
  .foot {
    display: flex; justify-content: space-between; align-items: center;
    font-size: 18px; font-weight: 700;
    border-top: 1px solid rgba(255,255,255,0.22); padding-top: 14px;
  }
  .foot .gold { color: #f7df99; }
</style></head><body>
  <div class="bg-photo"></div>
  <div class="bg-overlay"></div>
  <div class="content">
    <div class="top">
      <div class="brand">DPLANNER<small>PHOTOGRAPHY | IBADAN</small></div>
      <div class="pill">50% Deposit Secures Session</div>
    </div>
    <div class="heading">
      <h1>Studio &amp; Portrait Prices</h1>
      <p>82 De ACE HALL, beside Turaya Food Canteen, Yemetu, Ibadan</p>
    </div>
    <div class="grid">
      <div class="pkg">
        <div>
          <div class="pkg-tag">In-Studio • 24h Delivery</div>
          <div class="pkg-name">Creative Portrait</div>
          <div class="pkg-price">₦3,000</div>
          <div class="pkg-unit">per edited picture</div>
        </div>
        <div class="pkg-desc">Controlled studio strobes &amp; backdrops • Same-day express: +₦500/picture</div>
      </div>
      <div class="pkg featured">
        <div>
          <div class="pkg-tag">Complete Studio Package • 24h Delivery</div>
          <div class="pkg-name">Studio Session</div>
          <div class="pkg-price">₦20,000</div>
          <div class="pkg-unit">per session</div>
        </div>
        <div class="pkg-desc">5 creatively edited photos • 1-min video • All unedited pictures • 2–3 outfits</div>
      </div>
      <div class="pkg">
        <div>
          <div class="pkg-tag">Outdoors from 7 PM • 48h Delivery</div>
          <div class="pkg-name">Night Shoot</div>
          <div class="pkg-price">₦20,000</div>
          <div class="pkg-unit">for 5 edited pictures</div>
        </div>
        <div class="pkg-desc">Outdoors / on location (not in studio) • Extra pictures: ₦4,000 each</div>
      </div>
    </div>
    <div class="foot">
      <span>WhatsApp: <span class="gold">${site.phoneDisplay}</span></span>
      <span class="gold">dplanner.com.ng/studio-prices</span>
    </div>
  </div>
</body></html>`;
}

function studioFlyerCard() {
  return `<!DOCTYPE html><html><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap" rel="stylesheet">
<style>
  * { margin: 0; box-sizing: border-box; }
  body {
    width: 1080px; height: 1350px; overflow: hidden;
    font-family: "Plus Jakarta Sans", sans-serif;
    background: #1a0b10; color: #fff; position: relative;
    padding: 54px 60px 48px;
  }
  .bg-photo {
    position: absolute; inset: 0;
    background-image: url("${bgBase64}");
    background-size: cover; background-position: center 12%;
    opacity: 0.48; z-index: 0;
  }
  .bg-overlay {
    position: absolute; inset: 0;
    background: linear-gradient(180deg, rgba(75,14,27,0.82) 0%, rgba(36,8,15,0.86) 55%, rgba(20,5,10,0.94) 100%);
    z-index: 1;
  }
  .content {
    position: relative; z-index: 2;
    display: flex; flex-direction: column; justify-content: space-between;
    height: 100%;
  }
  .header {
    display: flex; justify-content: space-between; align-items: center;
    border-bottom: 1.5px solid rgba(247,223,153,0.3);
    padding-bottom: 24px;
  }
  .brand { font-family: "Cinzel", serif; font-weight: 800; font-size: 42px; letter-spacing: 2.5px; }
  .brand small { display: block; font-family: "Plus Jakarta Sans", sans-serif; font-size: 16px; letter-spacing: 6px; color: #f7df99; font-weight: 700; margin-top: 6px; }
  .badge {
    background: linear-gradient(135deg, #f7df99, #cba043);
    color: #1a1505; font-weight: 800; font-size: 18px; letter-spacing: 1.5px;
    padding: 12px 26px; border-radius: 40px; text-transform: uppercase;
  }
  .title-block { text-align: center; margin: 18px 0 12px; }
  .title-block .kicker { font-size: 19px; letter-spacing: 5px; color: #f7df99; font-weight: 800; text-transform: uppercase; }
  .title-block h1 { font-family: "Cinzel", serif; font-size: 56px; font-weight: 800; margin: 6px 0 8px; letter-spacing: 1px; }
  .title-block p { font-size: 21px; color: rgba(255,255,255,0.9); font-weight: 500; }
  .stack { display: flex; flex-direction: column; gap: 22px; }
  .card {
    background: rgba(255,255,255,0.08);
    border: 1.5px solid rgba(247,223,153,0.38);
    border-radius: 22px;
    padding: 26px 32px;
    display: grid;
    grid-template-columns: 310px 1fr;
    gap: 28px;
    align-items: center;
    backdrop-filter: blur(10px);
  }
  .card.featured {
    background: linear-gradient(135deg, rgba(247,223,153,0.20), rgba(110,22,40,0.92));
    border: 2.5px solid #f7df99;
    box-shadow: 0 16px 40px rgba(0,0,0,0.35);
  }
  .card-left { border-right: 1px solid rgba(247,223,153,0.28); padding-right: 24px; }
  .card-tag {
    display: inline-block;
    font-size: 13px; font-weight: 800; letter-spacing: 1.5px;
    text-transform: uppercase; color: #f7df99;
    background: rgba(247,223,153,0.14);
    padding: 5px 12px; border-radius: 30px; margin-bottom: 10px;
  }
  .card-title { font-family: "Cinzel", serif; font-size: 30px; font-weight: 800; color: #fff; line-height: 1.15; margin-bottom: 10px; }
  .card-price { font-size: 52px; font-weight: 800; color: #f7df99; line-height: 1; letter-spacing: -1px; }
  .card-unit { font-size: 17px; color: rgba(255,255,255,0.88); font-weight: 600; margin-top: 6px; }
  .card-list { list-style: none; display: flex; flex-direction: column; gap: 10px; }
  .card-list li {
    font-size: 20px; color: #fff; font-weight: 500;
    display: flex; align-items: center; gap: 12px; line-height: 1.32;
  }
  .dot {
    width: 10px; height: 10px; border-radius: 50%;
    background: #f7df99; flex-shrink: 0;
  }
  .deposit-bar {
    text-align: center;
    background: rgba(247,223,153,0.14);
    border: 1px solid rgba(247,223,153,0.4);
    border-radius: 14px;
    padding: 14px 24px;
    font-size: 21px; font-weight: 700; color: #f7df99;
    letter-spacing: 0.5px;
  }
  .footer {
    border-top: 1.5px solid rgba(247,223,153,0.3);
    padding-top: 20px;
    display: flex; justify-content: space-between; align-items: center;
  }
  .footer-col { font-size: 21px; font-weight: 700; line-height: 1.45; }
  .footer-col .gold { color: #f7df99; font-size: 25px; font-weight: 800; }
  .footer-col small { display: block; font-size: 16px; color: rgba(255,255,255,0.82); font-weight: 500; }
</style></head><body>
  <div class="bg-photo"></div>
  <div class="bg-overlay"></div>
  <div class="content">
    <div class="header">
      <div class="brand">DPLANNER<small>PHOTOGRAPHY | IBADAN</small></div>
      <div class="badge">Official Price List</div>
    </div>

    <div class="title-block">
      <div class="kicker">Yemetu Studio &amp; Outdoor Sessions</div>
      <h1>Studio &amp; Portrait Prices</h1>
      <p>82 De ACE HALL, beside Turaya Food Canteen, Yemetu, Ibadan</p>
    </div>

    <div class="stack">
      <div class="card">
        <div class="card-left">
          <span class="card-tag">Per-Photo Pricing</span>
          <div class="card-title">Creative Portrait</div>
          <div class="card-price">₦3,000</div>
          <div class="card-unit">per edited picture</div>
        </div>
        <ul class="card-list">
          <li><span class="dot"></span><span>Delivered within <strong>24 hours</strong></span></li>
          <li><span class="dot"></span><span>Same-day express delivery: <strong>+₦500 per picture</strong></span></li>
          <li><span class="dot"></span><span>Controlled studio strobes &amp; backdrop choice</span></li>
          <li><span class="dot"></span><span>Natural skin retouching &amp; high-res digital files</span></li>
        </ul>
      </div>

      <div class="card featured">
        <div class="card-left">
          <span class="card-tag">Complete Package</span>
          <div class="card-title">Studio Session</div>
          <div class="card-price">₦20,000</div>
          <div class="card-unit">per session</div>
        </div>
        <ul class="card-list">
          <li><span class="dot"></span><span><strong>5 creatively edited photos</strong></span></li>
          <li><span class="dot"></span><span><strong>A 1-minute video</strong></span></li>
          <li><span class="dot"></span><span><strong>All unedited pictures</strong> included</span></li>
          <li><span class="dot"></span><span><strong>2–3 outfits per session</strong> • Delivered within <strong>24 hours</strong></span></li>
        </ul>
      </div>

      <div class="card">
        <div class="card-left">
          <span class="card-tag">Outdoors / On Location</span>
          <div class="card-title">Night Shoot</div>
          <div class="card-price">₦20,000</div>
          <div class="card-unit">for 5 edited pictures</div>
        </div>
        <ul class="card-list">
          <li><span class="dot"></span><span><strong>5 edited pictures</strong> • Outdoors / on location from <strong>7:00 PM</strong></span></li>
          <li><span class="dot"></span><span>Delivered within <strong>48 hours</strong></span></li>
          <li><span class="dot"></span><span>Extra edited pictures: <strong>₦4,000 each</strong></span></li>
          <li><span class="dot"></span><span>Location/transport fees, if any, confirmed on WhatsApp</span></li>
        </ul>
      </div>
    </div>

    <div class="deposit-bar">
      50% deposit secures your session • Balance due before final delivery
    </div>

    <div class="footer">
      <div class="footer-col">
        <div>Book on WhatsApp: <span class="gold">${site.phoneDisplay}</span></div>
        <small>Mon–Sat from 9:00 AM • 2nd &amp; last Sunday from 3:00 PM</small>
      </div>
      <div class="footer-col" style="text-align: right;">
        <div class="gold">dplanner.com.ng/studio-prices</div>
        <small>${site.social.handle} • ★ ${site.rating.value} (${site.rating.count} Google reviews)</small>
      </div>
    </div>
  </div>
</body></html>`;
}

const cards = {
  home: card({
    kicker: "Wedding, studio & event photography",
    title: "Wedding Photographer in Ibadan",
    line: "Studio in Yemetu, Ibadan. Shooting in Ibadan and Lagos."
  }),
  weddings: card({
    kicker: "Wedding packages · book by " + site.promo.endsText,
    title: "Wedding Photography & Film",
    price: "From " + naira(packages[0].price),
    line: "Essential · Classic · Signature Album"
  }),
  "studio-prices": studioOgCard()
};
// Price-free versions, used automatically once the promo has ended (see ogForPromo in eleventy.config.js)
cards["weddings-standard"] = card({
  kicker: "Wedding photography & film",
  title: "Wedding Photography & Film",
  line: "Essential · Classic · Signature Album · Ibadan & Lagos"
});
for (const pkg of packages) {
  cards[pkg.slug + "-standard"] = card({
    kicker: pkg.isAddon ? "Add to Essential or Classic" : "Wedding package",
    title: pkg.fullName,
    flag: pkg.popular ? "MOST POPULAR" : "",
    line: pkg.isAddon ? "Included in Signature Album" : site.deposit
  });
}
for (const pkg of packages) {
  cards[pkg.slug] = card({
    kicker: pkg.isAddon ? "Add to Essential or Classic" : "Wedding package · book by " + site.promo.endsText,
    title: pkg.fullName,
    price: naira(pkg.price),
    was: naira(pkg.was),
    flag: pkg.popular ? "MOST POPULAR" : "",
    line: pkg.isAddon ? "Included in Signature Album" : site.deposit.replace(/^50%/, "50%")
  });
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "dp-og-"));
fs.mkdirSync(outDir, { recursive: true });
for (const [name, html] of Object.entries(cards)) {
  const htmlFile = path.join(tmp, name + ".html");
  const pngFile = path.join(tmp, name + ".png");
  fs.writeFileSync(htmlFile, html);
  execFileSync(browser, [
    "--headless=new", "--disable-gpu", "--hide-scrollbars",
    "--user-data-dir=" + path.join(tmp, "profile"),
    "--window-size=1200,630", "--virtual-time-budget=6000",
    "--screenshot=" + pngFile,
    "file:///" + htmlFile.replace(/\\/g, "/")
  ], { stdio: "ignore" });
  fs.copyFileSync(pngFile, path.join(outDir, name + ".png"));
  console.log("wrote", path.relative(root, path.join(outDir, name + ".png")));
}

// Render 1080x1350 phone-friendly downloadable Studio Price List flyer
const flyerHtmlFile = path.join(tmp, "studio-prices-flyer.html");
const flyerPngFile = path.join(tmp, "studio-prices-flyer.png");
fs.writeFileSync(flyerHtmlFile, studioFlyerCard());
execFileSync(browser, [
  "--headless=new", "--disable-gpu", "--hide-scrollbars",
  "--user-data-dir=" + path.join(tmp, "profile-flyer"),
  "--window-size=1080,1350", "--virtual-time-budget=6000",
  "--screenshot=" + flyerPngFile,
  "file:///" + flyerHtmlFile.replace(/\\/g, "/")
], { stdio: "ignore" });
fs.copyFileSync(flyerPngFile, path.join(assetsDir, "studio-prices.png"));
console.log("wrote", path.relative(root, path.join(assetsDir, "studio-prices.png")));

// JPG copy of the price card (the download links point at the smaller JPG)
const jpgHtmlFile = path.join(tmp, "studio-prices-jpg.html");
fs.writeFileSync(jpgHtmlFile, `<!DOCTYPE html><html><body style="margin:0"><img id="i" src="file:///${flyerPngFile.replace(/\\/g, "/")}"><script>
  const img = document.getElementById("i");
  img.onload = () => { const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
    c.getContext("2d").drawImage(img, 0, 0); document.title = "done"; document.body.setAttribute("data-jpg", c.toDataURL("image/jpeg", 0.9)); };
</script></body></html>`);
const dumped = execFileSync(browser, [
  "--headless=new", "--disable-gpu", "--allow-file-access-from-files",
  "--user-data-dir=" + path.join(tmp, "profile-jpg"), "--virtual-time-budget=6000", "--dump-dom",
  "file:///" + jpgHtmlFile.replace(/\\/g, "/")
], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
const b64 = (dumped.match(/data-jpg="data:image\/jpeg;base64,([^"]+)"/) || [])[1];
if (!b64) throw new Error("JPG conversion of the price card failed");
fs.writeFileSync(path.join(assetsDir, "studio-prices.jpg"), Buffer.from(b64, "base64"));
console.log("wrote", path.relative(root, path.join(assetsDir, "studio-prices.jpg")));

fs.rmSync(tmp, { recursive: true, force: true });
