# WhoGoHost Full DNS Zone Backup (Exported: 11 November 2026)

**Domain**: `dplanner.com.ng`  
**Authoritative Nameserver**: `nsa.whogohost.com` (`46.101.51.238`) / `nsb.whogohost.com`  
**Export Date**: 11 November 2026, 14:34 UTC  
**Visual Backup Screenshot**: `whogohost_dns_records_full.png` (captured from `https://panel.whogohost.com/domains/dns/719241`)

This backup records all 17 active DNS records extracted directly from the WhoGoHost DNS Zone Editor and confirmed against authoritative nameservers prior to any Cloudflare nameserver migration.

---

## 1. Complete Active DNS Zone Records (WhoGoHost)

| Record Name | Type | TTL | RDATA / Target / Value | Category / Purpose |
| :--- | :--- | :--- | :--- | :--- |
| `@` (`dplanner.com.ng`) | **SOA** | 86400 | `nsa.whogohost.com whogohostalert.gmail.com 2026101500 3600 1800 1209600 86400` | Zone Authority |
| `@` (`dplanner.com.ng`) | **NS** | 86400 | `nsa.whogohost.com` | Nameserver 1 |
| `@` (`dplanner.com.ng`) | **NS** | 86400 | `nsb.whogohost.com` | Nameserver 2 |
| `@` (`dplanner.com.ng`) | **A** | 14400 | `185.199.108.153` | GitHub Pages IPv4 |
| `@` (`dplanner.com.ng`) | **A** | 14400 | `185.199.109.153` | GitHub Pages IPv4 |
| `@` (`dplanner.com.ng`) | **A** | 14400 | `185.199.110.153` | GitHub Pages IPv4 |
| `@` (`dplanner.com.ng`) | **A** | 14400 | `185.199.111.153` | GitHub Pages IPv4 |
| `www` | **CNAME** | 14400 | `dplannerphotography-cyber.github.io` | GitHub Pages Canonical |
| `@` (`dplanner.com.ng`) | **MX** | 14400 | `0 dplanner.com.ng` | Mail Server (Priority 0) |
| `mail` | **CNAME** | 14400 | `dplanner.com.ng` | Webmail / Mail Host |
| `ftp` | **CNAME** | 14400 | `dplanner.com.ng` | FTP Host |
| `@` (`dplanner.com.ng`) | **TXT** | 14400 | `v=spf1 +a +mx +include:relay.mailchannels.net +include:spf.antispamcloud.com ~all` | SPF Email Validation |
| `campusboost` | **TXT** | 14440 | `brevo-code:1509a95b1c750415379c2d06b69ac2b1` | Brevo Domain Verification |
| `brevo1._domainkey.campusboost` | **CNAME** | 14440 | `b1.campusboost-dplanner-com-ng.dkim.brevo.com` | Brevo DKIM Key 1 |
| `brevo2._domainkey.campusboost` | **CNAME** | 14440 | `b2.campusboost-dplanner-com-ng.dkim.brevo.com` | Brevo DKIM Key 2 |
| `_dmarc.campusboost` | **TXT** | 14440 | `v=DMARC1; p=none; rua=mailto:rua@dmarc.brevo.com` | Brevo DMARC Policy |
| `share` | **CNAME** | 14440 | `campusboost-share.pages.dev` | Cloudflare Pages Subdomain |

---

## 2. Cloudflare Migration Plan & Proxy Status

When configuring the Cloudflare DNS zone:

### A. Web Traffic (Proxied ☁️ Orange Cloud)
These route traffic through Cloudflare's Anycast edge network (resolving Glo and other Nigerian ISP IPv6/IPv4 routing):
* **A** `@` &rarr; `185.199.108.153` (Proxied)
* **A** `@` &rarr; `185.199.109.153` (Proxied)
* **A** `@` &rarr; `185.199.110.153` (Proxied)
* **A** `@` &rarr; `185.199.111.153` (Proxied)
* **AAAA** `@` &rarr; `2606:50c0:8000::153` (Proxied)
* **AAAA** `@` &rarr; `2606:50c0:8001::153` (Proxied)
* **AAAA** `@` &rarr; `2606:50c0:8002::153` (Proxied)
* **AAAA** `@` &rarr; `2606:50c0:8003::153` (Proxied)
* **CNAME** `www` &rarr; `dplannerphotography-cyber.github.io` (Proxied)

### B. Subdomains & Third-Party Services
* **CNAME** `share` &rarr; `campusboost-share.pages.dev` (Can be Proxied or DNS-only)

### C. Mail & Authentication (DNS-Only ☁️ Grey Cloud)
*Never proxy mail or DKIM/SPF/verification records:*
* **MX** `@` &rarr; `dplanner.com.ng` (Priority 0, DNS-only)
* **CNAME** `mail` &rarr; `dplanner.com.ng` (DNS-only)
* **CNAME** `ftp` &rarr; `dplanner.com.ng` (DNS-only)
* **TXT** `@` &rarr; `v=spf1 +a +mx +include:relay.mailchannels.net +include:spf.antispamcloud.com ~all` (DNS-only)
* **TXT** `campusboost` &rarr; `brevo-code:1509a95b1c750415379c2d06b69ac2b1` (DNS-only)
* **CNAME** `brevo1._domainkey.campusboost` &rarr; `b1.campusboost-dplanner-com-ng.dkim.brevo.com` (DNS-only)
* **CNAME** `brevo2._domainkey.campusboost` &rarr; `b2.campusboost-dplanner-com-ng.dkim.brevo.com` (DNS-only)
* **TXT** `_dmarc.campusboost` &rarr; `v=DMARC1; p=none; rua=mailto:rua@dmarc.brevo.com` (DNS-only)
