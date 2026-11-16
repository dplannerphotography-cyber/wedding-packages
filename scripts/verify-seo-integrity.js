const fs = require('fs');
const path = require('path');

const SITE_DIR = path.join(__dirname, '..', '_site');

function walk(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach(file => {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat && stat.isDirectory()) {
      results = results.concat(walk(fullPath));
    } else {
      results.push(fullPath);
    }
  });
  return results;
}

const files = walk(SITE_DIR);
const htmlFiles = files.filter(f => f.endsWith('.html'));

console.log(`Found ${htmlFiles.length} HTML files.`);

let errors = [];

// 1. Check Canonical URLs and trailing slashes
htmlFiles.forEach(file => {
  const relPath = path.relative(SITE_DIR, file).replace(/\\/g, '/');
  if (relPath.startsWith('google') && relPath.endsWith('.html')) return; // GSC verification file
  const content = fs.readFileSync(file, 'utf8');

  // Check canonical
  const canonicalMatch = content.match(/<link\s+rel=["']canonical["']\s+href=["']([^"']+)["']/i);
  if (!canonicalMatch) {
    errors.push(`Missing canonical tag in ${relPath}`);
  } else {
    const href = canonicalMatch[1];
    if (!href.startsWith('https://dplanner.com.ng/')) {
      errors.push(`Non-apex or non-HTTPS canonical in ${relPath}: ${href}`);
    }
    if (!href.endsWith('/')) {
      errors.push(`Canonical missing trailing slash in ${relPath}: ${href}`);
    }
  }

  // Check for broken internal links
  const hrefMatches = [...content.matchAll(/href=["'](\/[^"'#?]*)/g)];
  hrefMatches.forEach(m => {
    const href = m[1];
    if (href.startsWith('//')) return; // protocol relative
    // Resolve internal target
    let targetPath = path.join(SITE_DIR, href);
    let targetExists = false;
    if (fs.existsSync(targetPath)) {
      if (fs.statSync(targetPath).isDirectory()) {
        targetExists = fs.existsSync(path.join(targetPath, 'index.html'));
      } else {
        targetExists = true;
      }
    } else if (fs.existsSync(targetPath + '.html')) {
      targetExists = true;
    } else if (fs.existsSync(path.join(SITE_DIR, href, 'index.html'))) {
      targetExists = true;
    }

    if (!targetExists) {
      errors.push(`Broken internal link in ${relPath}: "${href}"`);
    }
  });

  // Check for stale 2,000 studio pricing
  if (content.includes('2,000') || content.includes('2000/pic')) {
    errors.push(`Stale ₦2,000 reference found in ${relPath}`);
  }

  // Check schema JSON-LD validity
  const schemaMatches = [...content.matchAll(/<script\s+type=["']application\/ld\+json["']>([\s\S]*?)<\/script>/gi)];
  schemaMatches.forEach((sm, idx) => {
    try {
      JSON.parse(sm[1]);
    } catch (e) {
      errors.push(`Invalid JSON-LD script #${idx + 1} in ${relPath}: ${e.message}`);
    }
  });
});

// Check sitemap.xml
const sitemapPath = path.join(SITE_DIR, 'sitemap.xml');
if (!fs.existsSync(sitemapPath)) {
  errors.push('sitemap.xml does not exist!');
} else {
  const sitemapContent = fs.readFileSync(sitemapPath, 'utf8');
  const locs = [...sitemapContent.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  console.log(`sitemap.xml has ${locs.length} URLs.`);
  locs.forEach(url => {
    if (!url.startsWith('https://dplanner.com.ng/')) {
      errors.push(`Sitemap URL not apex HTTPS: ${url}`);
    }
    if (!url.endsWith('/')) {
      errors.push(`Sitemap URL missing trailing slash: ${url}`);
    }
  });
}

// Check robots.txt
const robotsPath = path.join(SITE_DIR, 'robots.txt');
if (!fs.existsSync(robotsPath)) {
  errors.push('robots.txt does not exist!');
} else {
  const robotsContent = fs.readFileSync(robotsPath, 'utf8');
  if (!robotsContent.includes('Sitemap: https://dplanner.com.ng/sitemap.xml')) {
    errors.push('robots.txt missing Sitemap reference');
  }
}

if (errors.length === 0) {
  console.log('✅ ALL INTEGRITY CHECKS PASSED: Canonicals, trailing slashes, internal links, schemas, sitemap, and robots.txt!');
} else {
  console.error('❌ Found issues:');
  errors.forEach(e => console.error('  - ' + e));
}
