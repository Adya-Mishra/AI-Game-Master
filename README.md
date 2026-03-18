<div align="center">

# 🎮 AI Game Master

### An Infinite Procedural RPG Powered by AI

*LLM-driven Dungeon Master · Persistent NPC Memory · Real-time AI Art Generation · Autonomous Living World*

[![Python](https://img.shields.io/badge/Python-3.12-blue?logo=python&logoColor=white)](https://python.org)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js&logoColor=white)](https://nextjs.org)
[![FastAPI](https://img.shields.io/badge/FastAPI-0.100+-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](https://docker.com)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

</div>

---

## 📖 What Is This?

**AI Game Master** is a full-stack web application that acts as an AI-powered Dungeon Master for a dark fantasy RPG. Instead of pre-scripted quests and linear storylines, every aspect of the game is generated in real-time by large language models (LLMs):

- **The story** — A Dungeon Master AI narrates the world, reacts to your actions, and weaves an infinite, unique storyline that adapts to every decision you make.
- **The characters** — NPCs have persistent memory powered by a vector database. They remember your past conversations, build trust (or suspicion), guard secrets, and evolve over time.
- **The images** — Location maps, NPC portraits, and dynamic scene illustrations are generated in real-time using NVIDIA's Flux.1-schnell model, producing cinematic dark fantasy art that matches the narrative.
- **The world** — Even when you're not playing, autonomous background agents generate world events — political upheavals, NPC deaths, natural disasters — creating a world that feels genuinely alive.

Everything streams to the browser in real-time via Server-Sent Events. The narrative appears token-by-token like a live storyteller, while world state changes are applied seamlessly to the UI.

---

## ✨ Key Features

| Feature | Description |
|---------|-------------|
| 🧠 **Agentic DM** | Multi-turn LLM agent that maintains world consistency, generates consequences, and crafts cinematic narrative in real-time |
| 💬 **NPC Memory System** | ChromaDB vector store gives each NPC persistent semantic memory — they recall past interactions and change behavior based on trust |
| 🎨 **AI Image Generation** | NVIDIA NIM Flux.1-schnell generates location maps, NPC portraits, and dynamic per-turn scene illustrations |
| 🌍 **Autonomous World** | Celery background workers run world simulation — events happen independently of the player and are pushed live via SSE |
| ⚡ **Real-time Streaming** | Token-by-token narrative streaming via Server-Sent Events — text appears like a live narrator |
| 🗣️ **Text-to-Speech** | Built-in browser TTS narrates the DM's responses with a dramatic voice |
| 🐳 **One-command Deploy** | Full stack runs with a single `docker-compose up` — PostgreSQL, Redis, FastAPI, Celery, and Next.js |
| 🖥️ **Terminal Mode** | Play the full game in your terminal without the web UI — great for testing and development |

---

## 🏗️ Architecture

```
┌────────────────────────────────────────────────────────────────┐
│                        Browser (Next.js)                       │
│  ┌──────────┐  ┌──────────────┐  ┌──────────┐  ┌───────────┐  │
│  │Character │  │  Narrative   │  │  Player  │  │   World   │  │
│  │ Creation │  │   Panel      │  │  Panel   │  │   Panel   │  │
│  └──────────┘  │  (SSE stream)│  │(stats/inv)│ │(map/NPCs) │  │
│                └──────────────┘  └──────────┘  └───────────┘  │
└───────────────────────┬────────────────────────────────────────┘
                        │ SSE / REST
┌───────────────────────▼────────────────────────────────────────┐
│                   FastAPI Backend (Python)                      │
│                                                                │
│  ┌─────────────────┐  ┌──────────────┐  ┌──────────────────┐  │
│  │  DM Agent        │  │  NPC Agent   │  │  Asset Generator │  │
│  │  (LangChain +    │  │  (dialogue + │  │  (NVIDIA NIM     │  │
│  │   NVIDIA NIM)    │  │   memory)    │  │   Flux.1-schnell)│  │
│  └────────┬─────────┘  └──────┬───────┘  └────────┬─────────┘  │
│           │                   │                    │            │
│  ┌────────▼───────────────────▼────────────────────▼─────────┐ │
│  │              World State Manager                          │ │
│  │        (in-memory sessions + Redis cache)                 │ │
│  └────────┬──────────────────┬───────────────────────────────┘ │
└───────────┼──────────────────┼─────────────────────────────────┘
            │                  │
   ┌────────▼──────┐  ┌───────▼────────┐  ┌──────────────────┐
   │  PostgreSQL   │  │     Redis      │  │    ChromaDB      │
   │  (world state │  │  (sessions +   │  │  (NPC memories,  │
   │   persistence)│  │   pub/sub)     │  │   vector search) │
   └───────────────┘  └───────┬────────┘  └──────────────────┘
                              │
                     ┌────────▼────────┐
                     │  Celery Workers  │
                     │  (autonomous     │
                     │   world events)  │
                     └─────────────────┘
```

---

## 🛠️ Tech Stack

### AI & Machine Learning

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **LLM** | [Meta Llama 3.1 8B Instruct](https://build.nvidia.com/meta/llama-3_1-8b-instruct) via NVIDIA NIM | Powers the Dungeon Master agent, NPC dialogue, world generation, and autonomous events |
| **Image Generation** | [FLUX.1-schnell](https://build.nvidia.com/black-forest-labs/flux.1-schnell) via NVIDIA NIM | Generates location maps, NPC portraits, and dynamic scene illustrations |
| **Embeddings** | [all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2) (local) | Sentence embeddings for NPC memory semantic search — runs locally, no API key needed |
| **Vector Database** | [ChromaDB](https://www.trychroma.com/) | Stores and retrieves NPC memories using cosine similarity |
| **LLM Framework** | [LangChain](https://langchain.com/) | Manages prompt templates, message history, and streaming via `ChatOpenAI` |

### Backend

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Web Framework** | [FastAPI](https://fastapi.tiangolo.com/) | Async REST API + SSE streaming endpoints |
| **Database** | [PostgreSQL 16](https://postgresql.org/) + [SQLAlchemy](https://www.sqlalchemy.org/) (async) | Persistent world state — locations, NPCs, quests, events |
| **Cache & Pub/Sub** | [Redis 7](https://redis.io/) | Session caching and real-time event broadcasting |
| **Task Queue** | [Celery](https://docs.celeryq.dev/) + Redis | Autonomous world simulation running in background workers |
| **Migrations** | [Alembic](https://alembic.sqlalchemy.org/) | Database schema versioning |

### Frontend

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Framework** | [Next.js 14](https://nextjs.org/) (Pages Router) | Server-side rendering, routing |
| **UI** | [React](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/) | Type-safe component architecture |
| **Styling** | [Tailwind CSS](https://tailwindcss.com/) | Dark fantasy theme with custom design tokens |
| **Streaming** | Native `EventSource` API | SSE consumption for real-time narrative + world events |
| **TTS** | Web Speech API | Browser-native text-to-speech narration |

### Infrastructure

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Containerisation** | [Docker](https://docker.com/) + [Docker Compose](https://docs.docker.com/compose/) | One-command full-stack deployment |
| **AI API** | [NVIDIA NIM](https://build.nvidia.com/) (free tier) | Hosted inference for Llama 3.1 and Flux.1-schnell |

---

## 🚀 Getting Started

### Prerequisites

- **Docker** + **Docker Compose** (v2+)
- **NVIDIA API Key** — free at [build.nvidia.com](https://build.nvidia.com)

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/ai-game-master.git
cd ai-game-master
```

### 2. Configure Environment

```bash
cp backend/.env.example backend/.env
```

Open `backend/.env` and set your NVIDIA API key:

```env
NVIDIA_API_KEY=nvapi-your-key-here
```

### 3. Start Everything

```bash
cd infra
docker-compose up --build
```

This starts all 6 services:

| Service | Port | Description |
|---------|------|-------------|
| **Frontend** | [localhost:3000](http://localhost:3000) | Next.js game UI |
| **Backend** | [localhost:8000](http://localhost:8000) | FastAPI + API docs |
| **PostgreSQL** | 5432 | World state persistence |
| **Redis** | 6379 | Session cache + pub/sub |
| **Celery Worker** | — | Background world simulation |
| **Celery Beat** | — | Periodic event scheduler |

### 4. Play

Open [http://localhost:3000](http://localhost:3000), create a character, and start your adventure.

---

## 💻 Local Development (without Docker)

### Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt

# Start only Postgres + Redis via Docker
cd ../infra && docker-compose up postgres redis -d && cd ../backend

# Run database migrations
alembic upgrade head

# Start the API server
uvicorn main:app --reload
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Celery Workers (autonomous world events)

```bash
cd backend
celery -A tasks.world_events.celery_app worker --loglevel=info &
celery -A tasks.world_events.celery_app beat --loglevel=info &
```

### Terminal Game (no UI needed)

```bash
cd backend
python terminal_game.py
```

---

## ⚙️ How It Works

### 🧙 The Dungeon Master Agent

The core of the system is the **DM Agent** (`backend/agents/dm_agent.py`), which orchestrates the entire game:

1. **Player sends an action** (e.g., *"I draw my sword and approach the cave"*)
2. The agent builds a context-rich prompt containing current world state — location, NPCs present, active quests, inventory, and recent world events
3. **Llama 3.1** generates a narrative response streamed token-by-token to the browser
4. After the narrative, the LLM outputs a structured JSON block containing world state changes — location transitions, items gained, HP changes, NPC disposition shifts, and a scene image prompt
5. The backend parses this JSON, applies mutations to the session, and sends the world update to the frontend
6. A **scene image** is asynchronously generated from the prompt using Flux.1-schnell

### 🗣️ NPC Memory & Dialogue

Each NPC has a dedicated **vector memory store** (`backend/memory/npc_memory.py`) powered by ChromaDB:

- Every conversation with an NPC is summarised and stored as an embedding
- When the player speaks to an NPC again, the **top-K most relevant memories** are retrieved via semantic search
- These memories are injected into the NPC's system prompt, allowing natural references to past events
- NPCs have trust levels that evolve based on interactions — high trust reveals secrets, low trust triggers hostility

### 🎨 AI Image Generation Pipeline

The asset generator (`backend/assets/generator.py`) uses **NVIDIA NIM's Flux.1-schnell** model:

- **Location Maps** — Top-down tactical RPG maps on weathered parchment
- **NPC Portraits** — Cinematic dark fantasy character portraits
- **Scene Illustrations** — Dynamic per-turn background images matching the narrative

All images are cached by content hash to avoid redundant API calls. SVG placeholders are generated as fallbacks if the API is unavailable.

### 🌍 Autonomous World Simulation

Even when no player is active, **Celery background workers** simulate the world:

- A periodic beat scheduler fires world events every N seconds
- The LLM generates events like natural disasters, NPC deaths, political shifts, and economic changes
- Events are persisted to PostgreSQL and broadcast to connected clients via Redis pub/sub + SSE
- This creates a world that feels alive — things happen whether or not the player is watching

---

## 📡 API Reference

All endpoints are prefixed with `/api/v1`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/game/start` | Create a new game session with character details |
| `POST` | `/game/action/stream` | Send a player action and stream the DM narrative response (SSE) |
| `POST` | `/game/npc/talk` | Initiate dialogue with an NPC (SSE) |
| `GET` | `/game/state/{session_id}` | Retrieve the current world state |
| `DELETE` | `/game/{session_id}` | Delete a game session |
| `POST` | `/assets/generate-all/{session_id}` | Generate all maps + portraits for a session |
| `POST` | `/assets/map/{session_id}/{location_id}` | Generate a single location map |
| `POST` | `/assets/portrait/{session_id}/{npc_id}` | Generate a single NPC portrait |
| `GET` | `/events/world/{session_id}` | Subscribe to autonomous world events (SSE) |

Interactive API documentation is available at [localhost:8000/docs](http://localhost:8000/docs) in development mode.

---

## 📁 Project Structure

```
ai-game-master/
├── backend/
│   ├── main.py                      # FastAPI application entry point
│   ├── config.py                    # Pydantic settings (reads .env)
│   ├── database.py                  # Async SQLAlchemy engine + session
│   ├── dependencies.py              # Singleton dependency injection
│   ├── terminal_game.py             # Standalone terminal game loop
│   ├── requirements.txt             # Python dependencies
│   ├── Dockerfile                   # Backend container image
│   ├── .env.example                 # Environment variable template
│   ├── alembic/                     # Database migrations
│   │   └── versions/
│   │       └── 001_initial.py
│   ├── agents/
│   │   ├── dm_agent.py              # Dungeon Master LLM agent (streaming, JSON parsing)
│   │   ├── npc_agent.py             # NPC dialogue agent + memory retrieval
│   │   └── prompts.py               # All LLM prompt templates
│   ├── memory/
│   │   └── npc_memory.py            # ChromaDB vector store per NPC
│   ├── world/
│   │   ├── world_state.py           # Session state + Redis persistence
│   │   ├── world_graph.py           # PostgreSQL write-through sync
│   │   └── db_models.py             # SQLAlchemy ORM models
│   ├── models/
│   │   └── schemas.py               # All Pydantic schemas
│   ├── api/
│   │   ├── game.py                  # Game REST + SSE routes
│   │   ├── assets.py                # Asset generation routes
│   │   └── events.py                # Autonomous world events SSE
│   ├── assets/
│   │   └── generator.py             # NVIDIA NIM image generation pipeline
│   ├── tasks/
│   │   └── world_events.py          # Celery async tasks (world simulation)
│   └── static/assets/               # Generated images served via FastAPI
│       ├── maps/
│       ├── portraits/
│       └── scenes/
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── index.tsx            # Root page (Character Creation → Game)
│   │   │   ├── _app.tsx             # App wrapper
│   │   │   └── _document.tsx        # HTML document
│   │   ├── components/
│   │   │   ├── GameScreen.tsx       # Main 3-column game layout
│   │   │   ├── NarrativePanel.tsx   # Streaming narrative with TTS
│   │   │   ├── PlayerPanel.tsx      # Left sidebar: stats + inventory
│   │   │   ├── WorldPanel.tsx       # Right sidebar: map + NPCs + quests
│   │   │   ├── WorldEventsPanel.tsx # Live autonomous world events feed
│   │   │   ├── NPCModal.tsx         # NPC dialogue modal with portrait
│   │   │   ├── ActionInput.tsx      # Player action input bar
│   │   │   ├── CharacterCreation.tsx# Character creation form
│   │   │   └── MapHero.tsx          # Location map display component
│   │   ├── hooks/
│   │   │   ├── useGameState.ts      # Central game state + SSE streaming
│   │   │   ├── useWorldEvents.ts    # World events SSE hook
│   │   │   └── useTTS.ts            # Text-to-speech hook
│   │   ├── lib/
│   │   │   └── api.ts               # Typed API client
│   │   └── styles/
│   │       └── globals.css          # Dark fantasy theme
│   ├── tailwind.config.js
│   ├── next.config.js
│   └── package.json
└── infra/
    └── docker-compose.yml           # Full stack: 6 services
```

---

## 🤝 Contributing

Contributions are welcome! Here's how:

1. **Fork** this repository
2. **Create a feature branch:** `git checkout -b feature/my-feature`
3. **Commit your changes:** `git commit -m 'Add my feature'`
4. **Push to the branch:** `git push origin feature/my-feature`
5. **Open a Pull Request**

Please ensure your code follows the existing style and includes appropriate documentation.

---

## 📝 License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.

---

<div align="center">

*Built by [Adya Mishra](https://github.com/your-username) — AI/ML Engineer*

**If you found this useful, consider giving it a ⭐**

</div>
