# NEXUS AI — free AI backend

This Cloudflare Worker connects the GitHub Pages interface to Cloudflare Workers AI. It uses a Cloudflare AI binding, so no OpenAI API key or paid model account is needed.

## Model

- Model: `@cf/google/gemma-4-26b-a4b-it`
- Provider: Cloudflare Workers AI
- Cloudflare lists reasoning, function calling, vision, and a 256,000-token context window for this model
- Response limit: 2,048 tokens per request
- Request limit: 5 messages per minute per visitor IP

## Cost and limits

Cloudflare Workers AI includes 10,000 Neurons per day on the Workers Free plan. The allowance is shared across Workers AI usage in the account and resets daily at 00:00 UTC. On the Free plan, inference stops when the allowance is exhausted. This repository does not enable a paid plan, add prepaid credits, or fall back to a paid provider.

Keep the account on the Free plan. Do not upgrade or add a payment method for this project. If the dashboard asks for payment details or an upgrade, stop and ask an adult account owner to check the plan.

## Deploy

An adult account owner should manage the Cloudflare account and confirm the Free plan is selected.

From the repository root:

    npx wrangler@latest login
    npx wrangler@latest deploy --config worker/wrangler.jsonc

The AI binding is declared in worker/wrangler.jsonc. No OPENAI_API_KEY or other provider secret is needed.

After deployment, Cloudflare prints the Worker URL, similar to:

    https://nexus-ai-api.<your-cloudflare-subdomain>.workers.dev

## Connect GitHub Pages

In GitHub, open Settings → Secrets and variables → Actions → Variables and create:

- Name: `VITE_NEXUS_API_URL`
- Value: the deployed Worker URL, without a trailing slash

The GitHub Actions workflow injects this URL at build time. The chat endpoint is the Worker URL plus `/chat`.

## Important limitations

- The Worker only accepts browser requests from `https://gitmando2013.github.io`.
- This is a shared free allowance, not unlimited hosting. Requests stop at the daily cap rather than switching automatically to a paid provider.
- The current chat can only return text. Web search, file access, GitHub changes, code execution, and APK/IPA building are not connected yet.
- Before opening the service to other people, add sign-in, per-user quotas, monitoring, and a privacy notice.
