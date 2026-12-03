# NEXUS AI — interface prototype

A dark, responsive React + TypeScript interface for an all-in-one AI workspace.

> **Current status:** this is an interface prototype only. It does not connect to an AI model, save accounts, execute code, or build APK/IPA files. The chat deliberately returns a local preview notice instead of pretending that an AI service is connected.

## Run it locally

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build the site

```bash
npm run build
npm run preview
```

## Publish the prototype with GitHub Pages

1. Create a GitHub repository named `nexus-ai`.
2. Upload the contents of this folder to the repository (the `.github` folder is important).
3. Open **Settings → Pages** and set the source to **GitHub Actions**.
4. Push to the `main` branch. The workflow in `.github/workflows/deploy.yml` builds and publishes the demo.
5. Open the Pages URL shown under **Settings → Pages**.

GitHub Pages is for this static prototype only. The real AI platform needs a separate secure backend and suitable hosting; do not put API keys in frontend code.

## Project structure

```text
nexus-ai/
├── .github/workflows/deploy.yml
├── docs/ARCHITECTURE.md
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   └── style.css
├── index.html
├── package.json
├── tsconfig*.json
└── vite.config.ts
```

## Safety and security rules for the future backend

- Keep model API keys on the server, never in browser JavaScript or committed files.
- Run AI-generated code in isolated, temporary build environments.
- Give tools only the permissions they need.
- Require user approval before publishing, deleting, spending money, or changing external accounts.
- Keep logs, limits and a way to stop a running job.
