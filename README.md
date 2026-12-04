# HackMate — Gamified Cybersecurity Learning

HackMate is an academic prototype exploring scenario-based cybersecurity education. Learners work through fictional blue-team and red-team missions, make decisions, receive feedback, and track mission completion. **No real attacks are executed.** Only use the project for education and authorized, simulated environments.

## Live demo

[Open HackMate](https://hackmate-delta-coral.vercel.app) — choose **Initialize System**, then **Enter demo**. No HackMate account or API key is required. The hosted version uses browser-local progress and ungraded practice; live Gemini grading and cloud authentication are not enabled.

## What it demonstrates

- React + TypeScript interface with scenario selection, interactive question formats and mission feedback.
- Multiple-choice, multi-select, ordering and written responses.
- Simulated integrity/resource indicators and a progress dashboard.
- Optional Gemini-powered grading and contextual explanations through a local server-side proxy.
- Optional Supabase authentication and progress storage; no credentials are required for local practice.

This is a student project, not a production cybersecurity platform. Completion data is not a validated measure of expertise. The AI assessment has not been independently validated.

## Run locally

Prerequisite: Node.js 22+ and npm. An internet connection is needed to install dependencies and load the external styling/fonts used in the original UI.

```bash
npm ci
npm run dev
```

Open the loopback address printed by Vite (normally http://127.0.0.1:3000), choose **Initialize System**, and select **Enter demo**. The default local practice mode requires no account or API key. It saves completion progress in browser storage, labels answers as ungraded and makes no live AI requests to Gemini.

```bash
npm run build
npm run preview
```

## Optional services (local development only)

Copy `.env.example` to `.env.local` and fill only the settings you plan to use. Never commit `.env.local`.

- **Gemini:** set `GEMINI_API_KEY`. The Vite server reads the key on the server, not in the browser bundle. Written responses and question text are sent to Gemini only when enabled. Do not enter personal data, real credentials or confidential information. The local proxy is not a production deployment architecture.
- **Supabase:** create a new project with `supabase/schema.sql`, enable email/password authentication and set `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (public anon key only). Supabase Auth manages passwords; profile rows contain only a user ID and codename. Signed-in users can see codenames and completion progress for the optional leaderboard. Use fictional codenames.

Do not reuse the original prototype database: the earlier implementation duplicated raw passwords in its public profile table. If it was used with real accounts, restrict access promptly, rotate exposed credentials, reset affected passwords and arrange proper deletion of stored passwords with the database owner. The new schema is for a fresh database and does not migrate or change an existing service.

## Repository layout

```
App.tsx                 Routing, authentication, and game sessions
components/             Missions, gameplay, dashboard, profile and rankings
context/                Authentication state
data/scenarios.ts       Fictional educational scenarios
lib/supabase.ts         Optional cloud client and local demo progress
services/               Client requests and server-side Gemini integration
supabase/schema.sql     Optional fresh database schema and access policies
```

## Limitations and future work

- AI-generated assessment can be inconsistent; local practice mode does not grade.
- Progress is a completion percentage, not a verified competency score.
- Client-generated progress is not suitable for high-stakes leaderboards.
- A public deployment would need authenticated/rate-limited server endpoints, stronger input validation, dependency/security review and testing of database access rules.
- Original cloud configuration and generated dependency folders are omitted. No historical project data is included.

## Project context

Academic project prototype. This portfolio copy preserves the original application structure and documents cleanup/security changes; it does not claim that any team member independently implemented every component.
