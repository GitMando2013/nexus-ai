# NEXUS AI secure model API

This Cloudflare Worker is the server-side bridge between the GitHub Pages interface and the OpenAI Responses API.

## Model

- Model: gpt-6.2-astra
- Reasoning: pro mode with max effort
- API: Responses API
- Response storage: disabled with store: false
- Output limit: 2,048 tokens per request
- Request limit: 5 requests per minute per visitor IP (Cloudflare rate limiting is approximate and per Cloudflare location)

The model and reasoning settings are configured for quality, not low cost. Check current API pricing and set an adult-managed project budget before enabling real usage.

## Deploy

Use an adult-managed Cloudflare account for hosting, API credentials, and billing.

From the repository root in a terminal:

    npx wrangler@latest login
    npx wrangler@latest deploy --config worker/wrangler.jsonc
    npx wrangler@latest secret put OPENAI_API_KEY --config worker/wrangler.jsonc

Wrangler will print the Worker URL, similar to:

    https://nexus-ai-api.<your-cloudflare-subdomain>.workers.dev

The OpenAI API key must be entered only into the secret prompt for wrangler secret put or into the Cloudflare Worker dashboard under Settings → Variables and Secrets → Add → Secret. Name it exactly OPENAI_API_KEY. Never put it in GitHub files, browser code, chat messages, or screenshots.

## Connect the website

In GitHub, open Settings → Secrets and variables → Actions → Variables and create:

- Name: VITE_NEXUS_API_URL
- Value: the deployed Worker URL, without a trailing slash

The GitHub Pages workflow reads this variable. The frontend sends requests to the Worker URL plus /chat.

## Important

- The Worker only accepts browser requests from https://gitmando2013.github.io.
- The API key is server-side only.
- A basic IP rate limit is enabled. It is not a substitute for user sign-in or production abuse protection.
- Before making the service available to other people, add authenticated users, usage quotas, monitoring and a clear privacy notice.
- The Worker returns text responses only. Web search, file access, GitHub changes, code execution and APK/IPA builds are not connected yet; these need separate scoped tools and approval checks.
