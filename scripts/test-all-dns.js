// Test DNS resolution using various resolvers including African / Nigerian if available
const { Resolver } = require('dns').promises;

// Let's test well known DNS resolvers
const testResolvers = [
  { name: 'Google', ip: '8.8.8.8' },
  { name: 'Cloudflare', ip: '1.1.1.1' },
  { name: 'Quad9', ip: '9.9.9.9' },
  { name: 'OpenDNS', ip: '208.67.222.222' },
  { name: 'AdGuard', ip: '94.140.14.14' },
  { name: 'CleanBrowsing', ip: '185.228.168.9' },
  { name: 'Level3', ip: '4.2.2.2' },
  { name: 'Comodo', ip: '8.26.56.26' }
];

async function run() {
  for (const r of testResolvers) {
    try {
      const resolver = new Resolver();
      resolver.setServers([r.ip]);
      const a = await resolver.resolve4('dplanner.com.ng');
      console.log(`${r.name} (${r.ip}) A:`, a);
    } catch (e) {
      console.log(`${r.name} (${r.ip}) Error:`, e.code);
    }
  }
}

run();
