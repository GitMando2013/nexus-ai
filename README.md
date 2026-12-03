# NEXUS AI

NEXUS AI is an early-stage AI workspace. The frontend is a React + TypeScript app published with GitHub Pages. Model requests go through a separate Cloudflare Worker so the provider key stays on the server.

## Current status

- Responsive dark workspace interface
- Chat connection code for GPT-6.2 Astra through the OpenAI Responses API
- Server-side API key handling
- Basic per-IP rate limiting
- Chat history is kept only in the current page session
- Website generation tools, GitHub write actions, code execution and APK/IPA builds are not connected yet

## Secure backend

The Worker source and setup guide are in worker/. Follow worker/README.md to deploy it using an adult-managed Cloudflare account and add the OPENAI_API_KEY as a Worker secret.

Never put the API key in browser code, GitHub files, issues, chat messages or screenshots. Set and monitor a project budget before enabling API usage.

## Connect the frontend

After the Worker is deployed, add a GitHub Actions repository variable:

- Name: VITE_NEXUS_API_URL
- Value: the Worker URL without a trailing slash

The GitHub Pages workflow injects this value into the frontend build. The chat endpoint is the Worker URL plus /chat.

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm.

    npm install
    npm run dev

## Build

    npm run build

GitHub Pages hosts only the static frontend. The Worker is a separate backend. Real file access, browsing, GitHub changes, code execution and mobile builds require separate scoped tools, isolated execution, permissions and approval steps.
