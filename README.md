# Khata Agent — A Voice-Assisted AI Ledger for Kiryana Shops

```
 _  ___   _    _  _____  _         _    ____ _____ _   _ _____
| |/ / | | |  / \|_   _|/ \       / \  / ___| ____| \ | |_   _|
| ' /| |_| | / _ \ | | / _ \     / _ \| |  _|  _| |  \| | | |
| . \|  _  |/ ___ \| |/ ___ \   / ___ \ |_| | |___| |\  | | |
|_|\_\_| |_/_/   \_\_/_/   \_\_/   \_\____|_____|_| \_| |_|
```

> **"Bol do, likh diya — bas confirm kar lo."**
>
> *A voice-first Roman Urdu udhaar & roznamcha ledger for Pakistani kiryana shopkeepers. The shopkeeper speaks, the AI Munshi listens, and nothing is written until the shopkeeper says "Theek hai".*

[![Frontend](https://img.shields.io/badge/FRONTEND-Next.js_+_TypeScript-000000?style=for-the-badge)](https://github.com/MIbraheemDaudpoto/khata-agent)
[![Backend](https://img.shields.io/badge/BACKEND-FastAPI_+_Google_ADK-009688?style=for-the-badge)](https://github.com/MIbraheemDaudpoto/khata-agent)
[![Agents](https://img.shields.io/badge/AGENTS-ADK_+_A2A-7C3AED?style=for-the-badge)](https://github.com/MIbraheemDaudpoto/khata-agent)
[![AI](https://img.shields.io/badge/AI-Gemini_API-FF6F00?style=for-the-badge)](https://github.com/MIbraheemDaudpoto/khata-agent)
[![Database](https://img.shields.io/badge/DATABASE-Local_JSON_+_Firestore-FFA000?style=for-the-badge)](https://github.com/MIbraheemDaudpoto/khata-agent)
[![TTS](https://img.shields.io/badge/TTS-Urdu_Voice_Replies-0F6B4E?style=for-the-badge)](https://github.com/MIbraheemDaudpoto/khata-agent)

[How to Run Locally](#how-to-run-locally) • [Architecture](#adk--a2a-architecture) • [Key Features](#key-features)

## The Problem

Millions of Pakistani kiryana and neighborhood stores still track credit (*udhaar*), recoveries (*wasooli*), and daily shop expenses (*roznamcha*) in paper registers (*khata*). Paper registers are slow during rush hours, vulnerable to calculation errors and forgotten entries, lack overdue aging visibility, and make sending polite payment reminders awkward.

**Khata Agent** replaces the paper register with a Roman Urdu / Urdu voice-and-parcha AI Munshi that stages every financial write for explicit shopkeeper confirmation before touching the ledger.

## Tech Stack

- **Frontend:** Next.js (App Router, React, TypeScript, Tailwind CSS)
- **Backend API & Orchestrator:** FastAPI + Google ADK (`root_agent`), runs locally
- **Multi-Agent Delegation:** Agent2Agent (A2A) Protocol (`recovery_agent` exposed via `to_a2a`)
- **AI & Speech:** Google Gemini API (free tier) for reasoning and voice understanding; Urdu spoken replies via Google Cloud Text-to-Speech when configured, with a browser speech fallback otherwise
- **Database:** Local JSON store by default (no cloud account needed); Cloud Firestore optional, with per-shop isolation via `X-Shop-Id`

## Key Features

- **Real-Time AI Munshi Workspace (SSE Streaming):** `POST /api/agent/stream` streams live `status`, `tool_call`, `tool_result` (with `ms` latency), `a2a_event`, `action_card`, and `final` events into a split-screen workspace with a live execution timeline.
- **Voice Commands, Parcha Vision & Urdu Voice Replies:** Hold-to-Talk microphone (`MediaRecorder` audio capture), Roman Urdu / Urdu / English text input, handwritten parcha/bill photo scanning, and Urdu spoken replies.
- **Interactive Inline Action Cards & Confirmation Gate:** Every `udhaar`, `payment`, and `expense` write is staged server-side as a time-limited, single-use proposal. Disambiguation choices and confirmation cards render inline in the chat — nothing writes to the ledger until the shopkeeper taps **`Theek hai`** (with extra warnings when exceeding a customer's credit limit).
- **Full CRUD Synced in Real Time:** Create, edit, and delete customers, transactions, and expenses via voice/text tools or inline UI controls, with delete confirmation and CSV export.
- **Per-Customer Khata History & Monthly Statements:** Tapping any customer opens their reconciled ledger and `Mahina ka Hisaab` monthly statement with WhatsApp/clipboard sharing.
- **A2A Recovery Agent & Daily Closing (`Aaj ka Hisaab`):** Live A2A delegation for `0–30d` / `31–60d` / `60+d` overdue aging buckets, polite Roman Urdu WhatsApp reminder drafts, and daily roznamcha summaries.
- **Downloadable Receipt PNG:** Every confirmed entry produces a receipt that can be downloaded as a PNG image.
- **Dukaan Backup:** Every shop gets a backup code. Copy the code once, and the whole khata can be restored on any browser or phone by pasting it — a lost phone or cleared browser no longer loses the shop's ledger. Restoring checks the code against a read-only `GET /api/shop/exists` endpoint first, so a mistyped code never wipes or replaces the current shop.

## Interface

- **Dukaan Counter Hero:** full-width hero with today's Wasooli / Kharch / Net, Kul Baqaya, customers and overdue totals, and an urgent-first list of customers who need attention.
- **Warm Bazaar theme:** cream and amber palette, high-contrast text, built for a shop counter, not a dashboard.
- **Honest loading states:** skeleton loaders and loading lines that say what the agent is actually doing, with a timer — no fake zeroes, no fake "done".
- **Draft wording:** before confirmation the app says the entry is *not yet saved*. It never claims the money is written before the shopkeeper confirms.
- **Delete confirmation:** deleting an entry names the entry, amount and date, and asks first.
- **Clean traces:** the Agent & A2A Trace shows only the current turn's steps.

## ADK + A2A Architecture

1. **`backend/recovery_agent/agent.py`** (A2A Server, port `8001`) — `list_overdue`, `draft_whatsapp_reminder`, `daily_closing_summary` exposed via `to_a2a`.
2. **`backend/root_agent/agent.py`** (Root ADK Agent) — customer lookup/CRUD, disambiguation, proposal staging, transaction editing/voiding, and A2A delegation to `recovery_agent` via `RemoteA2aAgent`.
3. **`backend/root_agent/server.py`** (FastAPI, port `8000`) — `/api/agent/stream` (SSE), `/api/agent`, `/api/agent/confirm`, `/api/agent/discard`, `/api/customers` (GET/POST/PATCH/DELETE), `/api/customers/{id}/transactions`, `/api/transactions` (GET/PATCH/DELETE), `/api/expenses` (GET/DELETE), `/api/overdue`, `/api/closing-summary`, `/api/chat-history`, `/api/reminder`, `/api/shop/exists`, `/api/health`.
4. **`frontend/`** (Next.js, port `3000`) — Split-screen desktop / tabbed mobile AI Munshi Workspace with live execution timeline, inline action cards, Roznamcha feed, and `Agent & A2A Trace` inspector.

## How to Run Locally

The whole project runs on your own machine — no cloud account, no billing. You only need a free Gemini API key from [Google AI Studio](https://aistudio.google.com) (no card required). Without cloud credentials the backend automatically uses a local JSON store (`backend/data/firestore_local.json`).

### 1. Backend Setup
```bash
python -m venv backend/.venv
backend/.venv/bin/pip install -r backend/requirements.txt

cp backend/.env.example backend/.env
# Edit backend/.env and set GEMINI_API_KEY=<your free AI Studio key>

# Optional: seed demo data for local testing
backend/.venv/bin/python -m backend.firestore_seed

# Terminal 1: Start A2A Recovery Agent (port 8001)
backend/.venv/bin/uvicorn backend.recovery_agent.agent:a2a_app --host 0.0.0.0 --port 8001

# Terminal 2: Start Root Agent FastAPI Server (port 8000)
backend/.venv/bin/uvicorn backend.root_agent.server:app --host 0.0.0.0 --port 8000
```

Check it is up: open `http://localhost:8000/api/health` — `status` should be `ok`, `firestoreMode` should say `local_json`, `geminiKeyConfigured` should be `true`, and `recoveryA2AOnline` should be `true`.

### 2. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env.local
# .env.local contains: NEXT_PUBLIC_API_URL=http://localhost:8000

npm run dev
```
Open `http://localhost:3000`.

## Deploy Free (Vercel + Render)

The project can also be deployed for free: frontend on **Vercel**, both backend
services on **Render** free tier. A `render.yaml` blueprint is included.

1. Push this project to GitHub.
2. **Render** → New → Blueprint → select the repo. Render creates
   `khata-recovery-agent` and `khata-root-agent` from `render.yaml`.
   Enter your `GEMINI_API_KEY` (free AI Studio key) for both services.
3. After the recovery service is live, copy its URL
   (e.g. `https://khata-recovery-agent.onrender.com`) into the root service's
   `RECOVERY_AGENT_URL` env var and redeploy the root service.
4. **Vercel** → Import the repo → Root Directory: `frontend` → add env var
   `NEXT_PUBLIC_API_URL=https://khata-root-agent.onrender.com`
   (use the actual URL Render gave the root service) → Deploy.

Free-tier notes: services sleep after inactivity, so the first request can
take about a minute (open the links a couple of minutes before a demo to warm
them up). The local JSON store lives on ephemeral disk, so demo data resets
on restart and re-seeds automatically. Voice replies use the browser's
built-in speech unless Cloud TTS credentials are configured.

## Demo Data

The demo shop ("Bismillah Kiryana Store") uses made-up test data, not a real shopkeeper's khata.

## Developer

- **Muhammad Ibraheem** (BSIT-2024-057) — GC University Hyderabad
- **Course:** Software Project Management (SPM) course project
