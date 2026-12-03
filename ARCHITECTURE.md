# NEXUS AI — proposed architecture

## Product goal

Build a multi-purpose AI workspace that can converse, research, work with project files, generate websites and mobile apps, run tests, and use connected tools when explicitly permitted.

The target is a modular assistant, not an unrestricted agent. A task is available only when a suitable tool, service, account permission and safe execution path exist.

## System components

1. **Web client** — React + TypeScript. Chat, project selector, file tree, editor, preview, build centre, settings and activity log.
2. **API backend** — authentication, sessions, usage controls, model requests, streaming responses, tool permission checks and job status.
3. **AI orchestration** — model calls, planning, tool selection, tool-result handling, retries and final verification.
4. **Data layer** — accounts, conversations, project metadata, preferences, approved memories, skill versions and audit events.
5. **Project storage** — versioned source files and generated artifacts.
6. **Execution sandbox** — isolated, temporary environment for installing dependencies, running tests and building project previews. Never run untrusted generated code on the API server.
7. **Build service** — web builds plus Expo/EAS or another managed native build pipeline for Android and iOS.

## Suggested stack to validate

- Client: React, TypeScript, Vite, CSS modules or Tailwind.
- Source control: GitHub.
- Static demo: GitHub Pages.
- Production frontend and API: a suitable application hosting platform; evaluate Cloudflare Workers for API workloads.
- Data/auth: Supabase or an equivalent managed Postgres/auth service.
- AI: OpenAI Responses API with narrowly scoped tools and server-side credentials.
- Mobile apps: Expo / React Native with EAS Build for managed Android and iOS builds.
- Code execution: a separate sandbox/container provider with CPU, memory, time and network limits.

These are design choices to test, not services already connected or configured.

## Agent task cycle

1. Understand the request and active project.
2. Create a short plan and list the files/tools needed.
3. Ask for missing essential information or show the planned external actions.
4. Request approval for consequential actions (publishing, deleting, spending, account changes, external messages).
5. Execute one bounded step at a time using scoped tools.
6. Run tests/build checks in an isolated environment.
7. Inspect results and fix failures within limits.
8. Summarise what changed, what passed, and what still needs attention.

## Learning design

Do not let the agent silently rewrite its own model or safety rules. Improve usefulness through:

- explicit, user-approved preferences and memories;
- retrieval from the current project's files and notes;
- versioned skills with clear scopes and owners;
- feedback labels and a test set for evaluating changes;
- rollback when a skill or prompt update performs worse.

## Milestones

### M0 — Interface prototype
- [x] Responsive dark workspace UI
- [x] Sidebar navigation and section placeholders
- [x] Chat interaction clearly labelled as preview-only
- [x] GitHub Pages workflow for the static demo

### M1 — Real AI chat
- [ ] Select and configure a model provider
- [ ] Create a server-side API endpoint
- [ ] Store API credentials only in backend secrets
- [ ] Stream model responses to the UI
- [ ] Add authentication and usage limits

### M2 — Project workspace
- [ ] Create, rename and archive projects
- [ ] Upload and browse files
- [ ] Save project instructions and chat history
- [ ] Add version history and export

### M3 — Website builder
- [ ] Generate a plan and file tree
- [ ] Edit files through controlled tools
- [ ] Run preview builds in an isolated environment
- [ ] Run tests and show errors
- [ ] Publish only after user approval

### M4 — Mobile app builder
- [ ] Generate Expo project templates
- [ ] Build Android preview APKs
- [ ] Build iOS artifacts using managed signing
- [ ] Show build logs, status and download links
- [ ] Keep store submission as a separate, approval-required action

### M5 — Knowledge and skills
- [ ] Add project search and retrieval
- [ ] Save approved preferences
- [ ] Add versioned reusable skills
- [ ] Evaluate skill changes before release

### M6 — Reliable automation
- [ ] Add tool permission scopes
- [ ] Add per-task confirmation gates
- [ ] Add audit log, job cancellation and rate limits
- [ ] Add automated tests, monitoring and recovery

## Non-negotiable security requirements

- Never expose provider API keys in client-side code.
- Never execute generated code on the public web server.
- Keep untrusted projects isolated from each other.
- Default to no access for tools until a user connects and authorises them.
- Require confirmation for important external side effects.
- Provide clear logs and a stop/cancel mechanism.
