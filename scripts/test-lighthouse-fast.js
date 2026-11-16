const { spawn } = require('child_process');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const SITE_DIR = path.join(__dirname, '..', '_site');
const PORT = 8096;
const CDP_PORT = 9223;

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
      console.log(`Server listening on ${PORT}`);
      resolve(server);
    });
  });
}

async function main() {
  const server = await startServer();

  // Launch headless Chrome
  const chromeDataDir = path.join(process.env.TEMP, 'lh-chrome-' + Date.now());
  const chrome = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--headless=new',
    `--remote-debugging-port=${CDP_PORT}`,
    '--disable-gpu',
    '--no-sandbox',
    `--user-data-dir=${chromeDataDir}`,
    'about:blank'
  ]);

  // Wait for Chrome CDP port to open
  await new Promise(r => setTimeout(r, 1500));

  const pages = [
    { name: 'home', path: '/' },
    { name: 'weddings', path: '/weddings/' },
    { name: 'photography', path: '/photography/' }
  ];

  const results = {};

  for (const p of pages) {
    const outJson = path.join(__dirname, `lh-${p.name}-baseline.json`);
    const cmd = `npx lighthouse "http://127.0.0.1:${PORT}${p.path}" --port=${CDP_PORT} --output=json --output-path="${outJson}" --only-categories=performance,accessibility,best-practices,seo --form-factor=mobile --screenEmulation.mobile=true --throttling-method=provided`;
    console.log(`Auditing ${p.path}...`);
    try {
      execSync(cmd, { stdio: 'pipe', timeout: 60000 });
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

  console.log('\n=== BASELINE RESULTS ===');
  console.log(JSON.stringify(results, null, 2));

  chrome.kill();
  server.close();
  try {
    fs.rmSync(chromeDataDir, { recursive: true, force: true });
  } catch(e){}
}

main().catch(console.error);
