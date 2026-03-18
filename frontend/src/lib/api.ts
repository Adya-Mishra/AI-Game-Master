/**
 * lib/api.ts — Typed API client for the AI Game Master backend.
 * All fetch calls go through here. SSE streaming is handled separately in hooks.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

// ── Types (mirror backend Pydantic schemas) ───────────────────────────────────

export type PlayerClass = 'warrior' | 'mage' | 'rogue' | 'cleric' | 'ranger' | 'bard';
export type NPCDisposition = 'friendly' | 'neutral' | 'suspicious' | 'hostile' | 'fearful';
export type QuestStatus = 'available' | 'active' | 'completed' | 'failed';
export type GameEventType =
  | 'narrative'
  | 'world_update'
  | 'npc_reaction'
  | 'quest_update'
  | 'item_gained'
  | 'combat_start'
  | 'error'
  | 'done';

export interface PlayerStats {
  health: number;
  max_health: number;
  mana: number;
  max_mana: number;
  strength: number;
  intelligence: number;
  dexterity: number;
  charisma: number;
  level: number;
  experience: number;
}

export interface Player {
  id: string;
  name: string;
  player_class: PlayerClass;
  backstory: string;
  stats: PlayerStats;
  inventory: string[];
  gold: number;
  current_location_id: string;
}

export interface NPCPersonality {
  traits: string[];
  speech_style: string;
  motivation: string;
  secret: string;
  disposition_toward_strangers: NPCDisposition;
}

export interface NPC {
  id: string;
  name: string;
  role: string;
  appearance: string;
  location_id: string;
  personality: NPCPersonality;
  backstory: string;
  disposition_toward_player: NPCDisposition;
  trust_level: number;
  portrait_url: string | null;
}

export interface Location {
  id: string;
  name: string;
  description: string;
  biome: string;
  connected_locations: string[];
  npc_ids: string[];
  items_present: string[];
  is_dangerous: boolean;
  map_image_url: string | null;
}

export interface Quest {
  id: string;
  title: string;
  description: string;
  giver_npc_id: string | null;
  status: QuestStatus;
  objectives: string[];
  reward_gold: number;
  reward_items: string[];
}

export interface StartGameRequest {
  player: {
    name: string;
    player_class: PlayerClass;
    backstory: string;
  };
  world_seed?: string;
}

export interface StartGameResponse {
  session_id: string;
  player: Player;
  opening_narrative: string;
  current_location: Location;
}

export interface WorldStateResponse {
  session_id: string;
  player: Player;
  current_location: Location;
  npcs_present: NPC[];
  active_quests: Quest[];
  turn_count: number;
}

export interface StreamEvent {
  event_type: GameEventType;
  data: unknown;
  session_id: string;
  turn: number;
}

export interface NarrativeChunk {
  text: string;
  is_final: boolean;
}

export interface WorldUpdatePayload {
  location_changed: boolean;
  new_location: Location | null;
  npc_disposition_changes: Record<string, NPCDisposition>;
  items_gained: string[];
  quest_updates: unknown[];
  player_stats_delta: Record<string, number>;
  scene_mood?: string;           // peaceful | tense | dangerous | mysterious | dramatic | neutral
  scene_image_prompt?: string;   // short visual description for scene gen
}

export interface NPCReactionPayload {
  npc_id: string;
  npc_name: string;
  trust_level: number;
  disposition: NPCDisposition;
  interaction_result: Record<string, unknown>;
}

// ── API helpers ───────────────────────────────────────────────────────────────

async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options,
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(`API ${res.status}: ${err}`);
  }
  return res.json();
}

// ── Game API ──────────────────────────────────────────────────────────────────

export const api = {
  startGame: (req: StartGameRequest): Promise<StartGameResponse> =>
    apiFetch('/game/start', { method: 'POST', body: JSON.stringify(req) }),

  getWorldState: (sessionId: string): Promise<WorldStateResponse> =>
    apiFetch(`/game/state/${sessionId}`),

  deleteSession: (sessionId: string): Promise<void> =>
    apiFetch(`/game/${sessionId}`, { method: 'DELETE' }),

  generateAllAssets: (sessionId: string) =>
    apiFetch(`/assets/generate-all/${sessionId}`, { method: 'POST' }),

  generateMap: (sessionId: string, locationId: string) =>
    apiFetch(`/assets/map/${sessionId}/${locationId}`, { method: 'POST' }),

  generatePortrait: (sessionId: string, npcId: string) =>
    apiFetch(`/assets/portrait/${sessionId}/${npcId}`, { method: 'POST' }),

  getAssetStatus: (sessionId: string) =>
    apiFetch(`/assets/status/${sessionId}`),

  /** Returns the URL to open an EventSource for autonomous world events */
  worldEventsUrl: (sessionId: string): string =>
    `${API_BASE}/events/world/${sessionId}`,

  /** Generate a scene image from a prompt */
  generateSceneImage: (sessionId: string, prompt: string): Promise<{ scene_url: string }> =>
    apiFetch(`/assets/scene/${sessionId}?prompt=${encodeURIComponent(prompt)}`, { method: 'POST' }),
};

// ── SSE stream builders ────────────────────────────────────────────────────────

export function createActionStream(
  sessionId: string,
  action: string
): EventSource {
  // EventSource doesn't support POST — we use fetch with streaming instead
  // This returns a URL for a GET-compatible endpoint. For POST we use fetchStream.
  throw new Error('Use fetchActionStream instead');
}

export async function* fetchActionStream(
  sessionId: string,
  action: string,
  targetNpcId?: string
): AsyncGenerator<StreamEvent> {
  const endpoint = targetNpcId ? '/game/npc/talk' : '/game/action/stream';
  const body = JSON.stringify({
    session_id: sessionId,
    action,
    ...(targetNpcId ? { target_npc_id: targetNpcId } : {}),
  });

  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  });

  if (!response.ok || !response.body) {
    throw new Error(`Stream failed: ${response.status}`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        const jsonStr = line.slice(6).trim();
        if (!jsonStr) continue;
        try {
          const event: StreamEvent = JSON.parse(jsonStr);
          yield event;
        } catch {
          // malformed SSE line — skip
        }
      }
    }
  }
}
