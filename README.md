# Waink

A mobile-first car recognition and approximate valuation web app with an original scanner interface, original audio cues, and an installable home-screen icon.

## Install on iPhone

1. Open [Waink](https://waink-car-scanner.seanpullins.chatgpt.site) in Safari.
2. Sign in if prompted, tap Share, and choose Add to Home Screen. Turn on Open as Web App if shown.
3. Launch Waink from your home screen. The online AI scanner requires internet access and your authorized sign-in.

## Build and test

Requires Node.js 22+.

```sh
node scripts/build-worker.mjs
node scripts/test-worker.mjs
```

The build embeds the static frontend into a Cloudflare-compatible Worker at `dist/server/index.js`. The tests use mocked AI Gateway responses and do not consume credits.

## Hosting

The live app is deliberately owner-private on ChatGPT Sites. GitHub is for source control; GitHub Pages alone cannot run the server-side endpoints or encrypted credentials storage. To deploy on another platform, implement trusted authentication, provision the D1 migration and a server-only encryption key, and configure the relevant production secrets. Never expose an API key in a browser bundle, Git commit, or public deployment. The existing API key is stored encrypted on the private server and is not included here.

## Recognition and valuation

Photo scans use Vercel AI Gateway with GPT-4o mini. The result is an estimate, and where available may include live pricing references. Vehicle details cannot be guaranteed from a photo. No vehicle access, security, or tracker details are collected or returned.
