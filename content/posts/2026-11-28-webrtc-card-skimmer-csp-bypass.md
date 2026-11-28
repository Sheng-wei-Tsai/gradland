---
title: "Card Skimmers Are Now Using WebRTC to Bypass Your CSP"
date: "2026-11-28"
excerpt: "A new skimmer found on Samsonite and Revolve's checkout pages uses WebRTC data channels to exfiltrate card data, completely bypassing connect-src CSP rules. Here's how it works and what to do about it."
tags: ["Security", "WebRTC", "CSP", "Next.js"]
coverEmoji: "💳"
auto_generated: true
source_url: "https://www.infohawk.com/news/2026-11-27-black-friday-webrtc-skimmer"
---

Black Friday 2026, and infosec researchers find card-skimming scripts on the checkout pages of Samsonite, Revolve, Lascana, and two others. Standard stuff — until you look at *how* the data is getting out.

This one uses WebRTC. That matters because WebRTC data channels are invisible to `connect-src` Content Security Policy rules, the main line of defence most checkout pages rely on to prevent exfiltration.

## How the attack works

The entry point is boring: a tampered third-party script. In one case, the attacker modified a marketing pixel (Quorum) at the vendor's end. In another, they hid a payload inside a Seers consent-banner config — a privacy policy URL field held an image whose `onerror` handler bootstrapped the skimmer. CDN files were tampered in a third variant.

Once the loader is on the page, it fetches the real skimmer (`Insds.js` or `gtage.js`) from an S3 bucket named after the retailer. Smart — `brand-static.s3.amazonaws.com` looks totally plausible in a network tab.

Then it sets up a WebRTC peer connection:

1. It hits `/_cf/ice` and `POST /_cf/rel` on a `northbridgeads[.]com` host to get relay details and exchange a WebRTC offer.
2. The attacker's answer only lists Cloudflare TURN relay addresses — hiding the real endpoint behind Cloudflare's infrastructure, blending it with normal WebRTC traffic.
3. The skimmer's actual code arrives in chunks over the data channel, verified against a SHA-256 digest, then `eval`'d.

Once the data channel is open, card data goes back through it. No HTTP request. No fetch. Nothing in your network tab unless you're watching WebRTC specifically. Your `connect-src` CSP rule never fires.

The skimmer only runs on touch/small screens and on the checkout URL — it's specifically avoiding desktop researcher environments.

## Why `connect-src` doesn't save you here

CSP's `connect-src` directive controls `fetch`, `XMLHttpRequest`, WebSockets, and `EventSource`. WebRTC peer connections fall under `connect-src` *only for the signaling requests* — the ICE and offer/answer handshake. Once the data channel is established, traffic flows through relay infrastructure entirely outside CSP's reach.

So a tight CSP policy stops the *signaling* step, which is where your one meaningful defence lives. Block `northbridgeads[.]com` in `connect-src` and this specific attack fails. But if you use a catch-all like `connect-src *` or don't restrict WebRTC relay hosts, the data leaves and you won't see it.

The other thing that makes this hard to catch: the data is exfiltrated before the payment API call. Cards are captured even when orders are declined or the buyer abandons the checkout entirely.

## What to actually do about this

**Lock down `connect-src` on checkout pages specifically.**

Not `*`, not `https:`. List the hosts. For a Next.js app using Stripe:

```ts
// next.config.ts — tighter CSP for payment routes
{
  source: '/checkout/:path*',
  headers: [
    {
      key: 'Content-Security-Policy',
      value: [
        "connect-src 'self' https://api.stripe.com https://m.stripe.com",
        "script-src 'self' https://js.stripe.com",
      ].join('; '),
    },
  ],
}
```

A tighter policy on `/checkout` is worth the maintenance overhead. Payment pages have no business loading your general marketing stack.

**Audit every third-party script on checkout.**

Open DevTools → Network → filter by JS → check every domain that isn't yours or Stripe's. If you don't know what it is, it shouldn't be on your checkout page. For consent banners (Seers, Cookiebot, OneTrust), check that every URL field in the config contains only a URL — this attack used an `onerror` handler in a privacy policy link field.

**Use hosted card fields.**

If you're on Stripe Elements, card data never touches your page — it lives in an iframe from `js.stripe.com`. If you've built custom card input fields for any reason, switch to a hosted fields provider. It's not just PCI compliance box-ticking; it's the difference between "attacker can't see card data on your page" and "attacker might."

**Add a report-only CSP to production.**

```ts
{ key: 'Content-Security-Policy-Report-Only', value: '...your-policy...; report-uri /api/csp-report' }
```

Log violations to your database, review weekly. You'll catch violations before tightening the policy, and you'll see any attacker probing your headers in real time.

## What I'd build with this

**A checkout CSP auditor:** A Playwright script that crawls your checkout flow, captures all network requests including WebRTC signaling, and diffs them against a committed baseline. Run it in CI before every deploy — any new ICE request or unexpected script origin blocks the pipeline.

**Third-party script sandboxing middleware:** Next.js middleware that strips non-allowlisted third-party scripts from responses on `/checkout` routes. The marketing team can't accidentally add a pixel to checkout without an explicit config change — it's enforced at the edge, not by convention.

**Weekly shadow CSP digest:** A `report-uri` endpoint that logs CSP violations to Supabase, with a scheduled function that emails a weekly summary. You'll see the shape of what's probing your policy before you decide to tighten it.

---

This attack ran on five real retailer sites through legitimate third-party vendors they presumably vetted. The entry point isn't a 0-day — it's a tampered pixel and a misconfigured consent banner. The novelty is using WebRTC to exfiltrate data in a way most CSP setups don't block.

If you're shipping any kind of checkout flow, the `connect-src` audit is 20 minutes of work. Worth it today.
