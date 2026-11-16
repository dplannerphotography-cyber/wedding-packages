const http = require('http');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const SITE_DIR = path.join(__dirname, '..', '_site');
const PORT = 8095;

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
      console.log(`Audit server running at http://127.0.0.1:${PORT}/`);
      resolve(server);
    });
  });
}

async function main() {
  const server = await startServer();
  const pages = [
    { name: 'home', path: '/' },
    { name: 'weddings', path: '/weddings/' },
    { name: 'photography', path: '/photography/' }
  ];

  const results = {};
  const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

  for (const p of pages) {
    const outputPath = path.join(__dirname, `lighthouse-${p.name}.json`);
    const cmd = `npx lighthouse "http://127.0.0.1:${PORT}${p.path}" --chrome-flags="--headless" --output=json --output-path="${outputPath}" --only-categories=performance,accessibility,best-practices,seo --form-factor=mobile --quiet`;
    console.log(`Running Lighthouse for ${p.path}...`);
    try {
      execSync(cmd, { env: { ...process.env, CHROME_PATH: chromePath }, stdio: 'inherit' });
      const report = JSON.parse(fs.readFileSync(outputPath, 'utf8'));
      results[p.name] = {
        performance: Math.round(report.categories.performance.score * 100),
        accessibility: Math.round(report.categories.accessibility.score * 100),
        bestPractices: Math.round(report.categories['best-practices'].score * 100),
        seo: Math.round(report.categories.seo.score * 100)
      };
      console.log(`Scores for ${p.path}:`, results[p.name]);
    } catch (err) {
      console.error(`Error running lighthouse for ${p.path}:`, err.message);
    }
  }

  console.log('\n=== FINAL LIGHTHOUSE BASELINE SCORES ===');
  console.log(JSON.stringify(results, null, 2));

  server.close();
}

main();
