# NEXUS AI

NEXUS AI is an early-stage AI workspace. The frontend is a React + TypeScript app published with GitHub Pages. Model requests go through a separate Cloudflare Worker using Cloudflare Workers AI.

## Current status

- Responsive dark workspace interface
- Chat connection for Google Gemma 4 26B A4B through Cloudflare Workers AI
- No OpenAI API key or paid model account required
- Daily free inference allowance; requests stop when the limit is reached
- Basic per-IP rate limit
- Chat history stays in the current page session
- Website generation tools, GitHub write actions, code execution, and APK/IPA builds are not connected yet

## Free AI backend

The Worker source and setup guide are in `worker/`. See [worker/README.md](worker/README.md).

Cloudflare Workers AI provides a shared free daily allowance of 10,000 Neurons on the Workers Free plan. Inference stops when the free allowance is exhausted; this project has no paid fallback.

## Connect the frontend

After the Worker is deployed, add a GitHub Actions repository variable:

- Name: `VITE_NEXUS_API_URL`
- Value: the deployed Worker URL without a trailing slash

The GitHub Pages workflow injects this value into the frontend build. The chat endpoint is the Worker URL plus `/chat`.

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm.

    npm install
    npm run dev

## Build

    npm run build

GitHub Pages hosts the static frontend. The Worker is the separate backend. File access, browsing, GitHub changes, code execution, and mobile builds need separate scoped tools, isolated execution, permissions, and approval steps.
