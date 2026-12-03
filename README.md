# NEXUS AI

NEXUS AI is an early-stage AI workspace. The frontend is a React + TypeScript app published with GitHub Pages. Model requests go through a separate Cloudflare Worker using Cloudflare Workers AI.

## What works now

- Responsive workspace interface
- Create, open and delete project cards
- Website brief planner with a visual concept preview
- Mobile app brief planner with a sample screen preview
- Knowledge notes with search and delete
- Local browser storage for projects, notes, selected project and Worker URL
- Workspace JSON backup download
- Settings page with a Worker health-check button
- Chat connection for Google Gemma 4 26B A4B through Cloudflare Workers AI, once the Worker is reachable

## Important limitations

The Projects, Studio planners and Knowledge library currently save data only in the current browser on the current device. They do not sync between devices or users.

Website Studio currently saves a brief and shows a visual concept preview; it does not generate real website source files or deploy a site. App Studio currently saves an app plan and sample screen; it does not compile APK or IPA files. File uploads, web research, GitHub write actions, code execution and project-aware AI tools are not connected yet. These need separate scoped tools, isolated execution, permissions and approval steps.

## Free AI backend

The Worker source and setup guide are in `worker/`. See [worker/README.md](worker/README.md).

Cloudflare Workers AI has a shared free daily allowance on the Workers Free plan. Inference stops when the free allowance is exhausted; this project has no paid fallback. Keep the account on the Free plan and do not enable paid services to continue this project.

## Connect the frontend

After the Worker is deployed and its URL is reachable, add a GitHub Actions repository variable:

- Name: `VITE_NEXUS_API_URL`
- Value: the deployed Worker URL without a trailing slash

The GitHub Pages workflow injects this value into the frontend build. The chat endpoint is the Worker URL plus `/chat`.

The Worker health-check button is available in Settings. A failed health check means the browser could not complete the request; check the Worker URL and DNS before diagnosing model inference.

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm.

    npm install
    npm run dev

## Build

    npm run build

GitHub Pages hosts the static frontend. The Worker is the separate backend. Real file access, browsing, GitHub changes, code execution, and mobile builds require separate services and safety controls.
