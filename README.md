# 🏃 DAG Training Planner — Frontend

> A Next.js + ReactFlow interface that visualises your running training plan as an **interactive Directed Acyclic Graph**.  
> See exactly why each workout is scheduled. Mark sessions complete or missed. Watch the graph replan itself.

![DAG Training Planner](./public/preview.png)

---

## What This Is

Training plan apps show you a flat calendar. This shows you the **dependency graph** behind your plan — the same structure a running coach reasons about, made visual and interactive.

```
What Runna shows you:           What this shows you:
┌────────────────────┐          EasyRun ──HARD──→ TempoRun
│  Mon  Tue  Wed ... │    →           (fresh legs required)
│  Rest Easy Tempo   │          LongRun ──HARD──→ Rest
└────────────────────┘                (recovery required)
    (flat list)                 TempoW5 ──→ TempoW6 ──→ TempoW7
                                    (progressive overload chain)
```

Miss a workout and the graph instantly shows you which future sessions are affected — cascading through the hard constraint chain automatically.

---

## Features

- **Interactive DAG** — pan, zoom, click any node for details
- **Live replanning** — mark a workout missed, watch downstream sessions dim
- **Dependency visibility** — click a node to see what it requires and what it unlocks
- **Phase-aware sidebar** — BASE / BUILD / PEAK / TAPER with TRIMP load bars
- **Constraint legend** — red animated edges = HARD constraints, dashed = SOFT
- **Week highlighting** — click a week to focus the graph on that week
- **Status tracking** — pending / complete / missed / skipped / locked nodes

---

## Tech Stack

| Layer     | Technology                          |
| --------- | ----------------------------------- |
| Framework | Next.js 14 (App Router)             |
| Graph     | ReactFlow (`@xyflow/react`)         |
| Styling   | Tailwind CSS                        |
| Icons     | Lucide React                        |
| API       | FastAPI backend on `localhost:8000` |
| Language  | TypeScript                          |

---

## Quick Start

```bash
# Prerequisites: Node.js 18+, FastAPI backend running on port 8000

# Install dependencies
cd frontend
npm install

# Run development server
npm run dev
```

Open `http://localhost:3000`

> The FastAPI backend must be running on port 8000.  
> See the [backend README](../README_backend.md) for setup instructions.

---

## Project Structure

```
frontend/
├── app/
│   ├── layout.tsx        App shell, metadata
│   ├── page.tsx          Main page — state management, layout
│   └── globals.css       Global styles + ReactFlow overrides
├── components/
│   ├── DAGCanvas.tsx     ReactFlow graph — nodes, edges, minimap
│   ├── WorkoutNode.tsx   Custom node component (colour, status, handles)
│   ├── AthleteForm.tsx   Onboarding form — generates plan via API
│   ├── WeekSidebar.tsx   Left panel — week list with TRIMP load bars
│   └── NodeDetailPanel.tsx Right panel — workout details + actions
└── lib/
    └── api.ts            All FastAPI calls — typed with TypeScript interfaces
```

---

## How It Works

### 1. Generate a Plan

Fill in the form (name, experience level, race distance, weeks to race). The frontend calls `POST /plans/generate` on the FastAPI backend, which returns a full DAG as JSON.

### 2. ReactFlow Renders the Graph

The API response includes `nodes` and `edges` pre-formatted for ReactFlow:

- Each node has `position_x` / `position_y` — a calendar grid layout (weeks = x-axis, days = y-axis)
- Each edge has `animated: true` for HARD constraints, `animated: false` for SOFT
- Edge colours: red = HARD (must satisfy), grey dashed = SOFT (should satisfy)

### 3. Mark Workouts

Click any node → detail panel appears on the right showing:

- Duration and TRIMP load
- Coach notes
- Prerequisites (what must happen first)
- What this session unlocks
- Mark Complete / Mark Missed buttons

### 4. Replanning

On **Mark Missed**:

1. Frontend calls `POST /plans/{id}/miss/{node_id}`
2. Backend BFS-traverses HARD edges from the missed node
3. All transitively dependent sessions → SKIPPED
4. Updated plan returned — ReactFlow re-renders with new statuses
5. Orange banner shows which sessions were affected and why

---

## Node Colour Reference

| Colour         | Workout Type |
| -------------- | ------------ |
| 🟢 Green       | Easy Run     |
| 🔵 Blue        | Long Run     |
| 🟠 Orange      | Tempo Run    |
| 🔴 Red         | Interval Run |
| 🟤 Deep Orange | Hill Run     |
| ⚪ Grey        | Rest Day     |
| 🩵 Cyan        | Cross Train  |
| 🟣 Purple      | Strength     |
| 🟡 Gold        | Race 🏁      |

---

## Status Indicators

| Status      | Visual                                |
| ----------- | ------------------------------------- |
| Pending     | Normal node                           |
| Complete ✅ | Green ring                            |
| Missed ❌   | Red ring + dimmed                     |
| Skipped ⏭  | Grey ring + faded                     |
| Locked 🔒   | Yellow ring (race day, cannot modify) |

---

## Edge Types

| Edge Style   | Constraint Type | Meaning                                        |
| ------------ | --------------- | ---------------------------------------------- |
| Red animated | HARD            | Must be satisfied — replanner acts if violated |
| Grey dashed  | SOFT            | Should be satisfied — quality score impact     |

---

## API Integration

All API calls are in `lib/api.ts`. Change `API_BASE` to point to your deployed backend:

All responses are fully typed with TypeScript interfaces matching the Pydantic models on the backend.

---

## Deployment

### Frontend — Vercel (recommended)

```bash
# From the frontend directory
npx vercel

# Or connect your GitHub repo to vercel.com
# Set environment variable:
NEXT_PUBLIC_API_BASE=BACKEND_URL
```

Update `lib/api.ts` to use the env variable:

```typescript
const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:8000";
```

---

## Screenshots

### Plan Generation Form

![DAG Generation Form](image.png)

### DAG View

![DAG View](image-1.png)

![Node Detail Panel](image-2.png)

![Node Detail Panel](image-5.png)

### Replanning in Action

![Replanning Action](image-3.png)

---

## Requirements

```
Node.js 18+
npm 9+

@xyflow/react
next
react
tailwindcss
lucide-react
typescript
```

---

## Project Context

The frontend makes abstract DSA concepts tangible — a runner can see exactly why their Wednesday tempo run depends on Tuesday's easy run (fresh legs constraint), and why missing it cascades to next week's session (progressive overload chain).

**Live demo:** [Yet to be uploaded]  
[Backend repo](https://github.com/Veeresh-R-G/API_DAG-Based-Workout-trainer)
