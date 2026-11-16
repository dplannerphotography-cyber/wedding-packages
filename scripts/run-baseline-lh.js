const http = require('http');
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');
const util = require('util');
const execPromise = util.promisify(exec);

const SITE_DIR = path.join(__dirname, '..', '_site');
const PORT = 8815;

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8'
};

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      let reqPath = req.url.split('?')[0];
      if (reqPath.endsWith('/')) reqPath += 'index.html';
      const filePath = path.join(SITE_DIR, reqPath);

      fs.readFile(filePath, (err, data) => {
        if (err) {
          res.writeHead(404, { 'Content-Type': 'text/plain' });
          res.end('404 Not Found: ' + reqPath);
          return;
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { 'Content-Type': mimeTypes[ext] || 'application/octet-stream' });
        res.end(data);
      });
    });

    server.listen(PORT, '127.0.0.1', () => {
      console.log(`Server listening at http://127.0.0.1:${PORT}`);
      resolve(server);
    });
  });
}

async function main() {
  const isPost = process.argv.includes('--post');
  const prefix = isPost ? 'lh-post' : 'lh-baseline';

  const server = await startServer();
  const pages = [
    { name: 'home', path: '/' },
    { name: 'weddings', path: '/weddings/' },
    { name: 'photography', path: '/photography/' }
  ];

  const results = {};

  for (const p of pages) {
    const outJson = path.join(__dirname, `${prefix}-${p.name}.json`);
    const cmd = `npx lighthouse "http://127.0.0.1:${PORT}${p.path}" --chrome-flags="--headless=new --no-sandbox" --output=json --output-path="${outJson}" --only-categories=performance,accessibility,best-practices,seo --form-factor=mobile --screenEmulation.mobile=true --quiet`;
    console.log(`[${prefix}] Auditing ${p.path}...`);
    try {
      await execPromise(cmd, { maxBuffer: 10 * 1024 * 1024 });
      const report = JSON.parse(fs.readFileSync(outJson, 'utf8'));
      results[p.name] = {
        performance: Math.round(report.categories.performance.score * 100),
        accessibility: Math.round(report.categories.accessibility.score * 100),
        bestPractices: Math.round(report.categories['best-practices'].score * 100),
        seo: Math.round(report.categories.seo.score * 100)
      };
      console.log(`Results for ${p.name}:`, results[p.name]);
    } catch (e) {
      console.error(`Failed ${p.name}:`, e.message);
    }
  }

  const summaryPath = path.join(__dirname, `${prefix}-summary.json`);
  fs.writeFileSync(summaryPath, JSON.stringify(results, null, 2), 'utf8');
  console.log(`\n=== ${prefix.toUpperCase()} SUMMARY ===`);
  console.log(JSON.stringify(results, null, 2));

  server.close();
  process.exit(0);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
