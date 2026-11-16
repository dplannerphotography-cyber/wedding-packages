const { Resolver } = require('dns').promises;
const fs = require('fs');
const path = require('path');

async function backupDns() {
  const sys = new Resolver();
  sys.setServers(['8.8.8.8']);
  const nsaIps = await sys.resolve4('nsa.whogohost.com');
  
  const resolver = new Resolver();
  resolver.setServers([nsaIps[0]]);

  const domain = 'dplanner.com.ng';
  const subdomains = [
    '',
    'www',
    'mail',
    'webmail',
    'cpanel',
    'cpcontacts',
    'cpcalendars',
    'webdisk',
    'autodiscover',
    'autoconfig',
    '_dmarc',
    'default._domainkey'
  ];

  const backup = {
    domain,
    timestamp: new Date().toISOString(),
    nameserver: `nsa.whogohost.com (${nsaIps[0]})`,
    records: []
  };

  // Apex records
  const queryTypes = ['A', 'AAAA', 'MX', 'TXT', 'NS', 'SOA'];
  for (const t of queryTypes) {
    try {
      let res;
      if (t === 'A') res = await resolver.resolve4(domain);
      else if (t === 'AAAA') res = await resolver.resolve6(domain);
      else if (t === 'MX') res = await resolver.resolveMx(domain);
      else if (t === 'TXT') res = await resolver.resolveTxt(domain);
      else if (t === 'NS') res = await resolver.resolveNs(domain);
      else if (t === 'SOA') res = await resolver.resolveSoa(domain);
      backup.records.push({ name: '@', type: t, data: res });
    } catch (e) {
      // not found or no data
    }
  }

  // Subdomain records
  for (const sub of subdomains) {
    if (!sub) continue;
    const fqdn = `${sub}.${domain}`;
    try {
      const a = await resolver.resolve4(fqdn);
      backup.records.push({ name: sub, type: 'A', data: a });
    } catch (e) {}
    try {
      const cname = await resolver.resolveCname(fqdn);
      backup.records.push({ name: sub, type: 'CNAME', data: cname });
    } catch (e) {}
    try {
      const txt = await resolver.resolveTxt(fqdn);
      backup.records.push({ name: sub, type: 'TXT', data: txt });
    } catch (e) {}
  }

  console.log(JSON.stringify(backup, null, 2));

  // Save to file
  const backupPath = path.join(process.cwd(), 'docs/whogohost-dns-backup.json');
  fs.writeFileSync(backupPath, JSON.stringify(backup, null, 2));
  console.log(`Saved backup to ${backupPath}`);
}

backupDns();
