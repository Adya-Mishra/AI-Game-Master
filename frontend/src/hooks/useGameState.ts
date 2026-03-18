/**
 * hooks/useGameState.ts
 *
 * Central game state hook. Owns:
 *   - session ID
 *   - player data
 *   - current location + known locations
 *   - NPCs map
 *   - quests
 *   - narrative history
 *   - streaming state
 */

import { useCallback, useRef, useState } from 'react';
import {
  api,
  fetchActionStream,
  Location,
  NPC,
  NPCDisposition,
  NPCReactionPayload,
  Player,
  Quest,
  StartGameRequest,
  WorldUpdatePayload,
} from '@/lib/api';

export interface NarrativeEntry {
  id: string;
  role: 'dm' | 'player' | 'system';
  text: string;
  timestamp: number;
}

export interface GameState {
  sessionId: string | null;
  player: Player | null;
  currentLocation: Location | null;
  locations: Record<string, Location>;
  npcs: Record<string, NPC>;
  quests: Record<string, Quest>;
  narrativeHistory: NarrativeEntry[];
  isStreaming: boolean;
  streamingText: string;
  turnCount: number;
  openingNarrative: string;
  isStarting: boolean;
  error: string | null;
  sceneImageUrl: string | null;
  sceneMood: string;
}

const INITIAL_STATE: GameState = {
  sessionId: null,
  player: null,
  currentLocation: null,
  locations: {},
  npcs: {},
  quests: {},
  narrativeHistory: [],
  isStreaming: false,
  streamingText: '',
  turnCount: 0,
  openingNarrative: '',
  isStarting: false,
  error: null,
  sceneImageUrl: null,
  sceneMood: 'neutral',
};

function makeId(): string {
  return Math.random().toString(36).slice(2, 9);
}

export function useGameState() {
  const [state, setState] = useState<GameState>(INITIAL_STATE);
  const abortRef = useRef<AbortController | null>(null);
  const lastScenePromptRef = useRef<string | null>(null);
  const sessionIdRef = useRef<string | null>(null);

  // Keep sessionIdRef in sync
  sessionIdRef.current = state.sessionId;

  // ── Start a new game ──────────────────────────────────────────────────────
  const startGame = useCallback(async (req: StartGameRequest) => {
    setState(s => ({ ...s, isStarting: true, error: null }));
    try {
      const resp = await api.startGame(req);

      const openingEntry: NarrativeEntry = {
        id: makeId(),
        role: 'dm',
        text: resp.opening_narrative,
        timestamp: Date.now(),
      };

      setState(s => ({
        ...s,
        sessionId: resp.session_id,
        player: resp.player,
        currentLocation: resp.current_location,
        locations: { [resp.current_location.id]: resp.current_location },
        openingNarrative: resp.opening_narrative,
        narrativeHistory: [openingEntry],
        isStarting: false,
        error: null,
      }));

      // Trigger background asset generation (non-blocking)
      // After generation, refresh world state to get portrait/map URLs
      api.generateAllAssets(resp.session_id)
        .then(() => api.getWorldState(resp.session_id))
        .then(ws => {
          setState(s => ({
            ...s,
            npcs: ws.npcs_present.reduce(
              (acc, npc) => ({ ...acc, [npc.id]: npc }),
              s.npcs
            ),
            currentLocation: ws.current_location,
          }));
        })
        .catch(() => {
          // Asset generation failure is non-critical
        });

      return resp.session_id;
    } catch (err) {
      setState(s => ({
        ...s,
        isStarting: false,
        error: err instanceof Error ? err.message : 'Failed to start game',
      }));
      return null;
    }
  }, []);

  // ── Submit a player action (streaming) ────────────────────────────────────
  const submitAction = useCallback(
    async (action: string, targetNpcId?: string) => {
      if (!state.sessionId || state.isStreaming) return;

      // Append player action to history
      const playerEntry: NarrativeEntry = {
        id: makeId(),
        role: 'player',
        text: action,
        timestamp: Date.now(),
      };
      setState(s => ({
        ...s,
        isStreaming: true,
        streamingText: '',
        narrativeHistory: [...s.narrativeHistory, playerEntry],
        error: null,
      }));

      let accumulatedText = '';
      abortRef.current = new AbortController();

      try {
        for await (const event of fetchActionStream(
          state.sessionId,
          action,
          targetNpcId
        )) {
          if (event.event_type === 'narrative') {
            const chunk = (event.data as { text: string }).text;
            accumulatedText += chunk;
            setState(s => ({ ...s, streamingText: accumulatedText }));
          }

          if (event.event_type === 'world_update') {
            const update = event.data as WorldUpdatePayload;
            console.log('[GameState] world_update received:', JSON.stringify(update, null, 2));
            applyWorldUpdate(update);
          }

          if (event.event_type === 'npc_reaction') {
            const reaction = event.data as NPCReactionPayload;
            applyNpcReaction(reaction);
          }

          if (event.event_type === 'done') {
            break;
          }

          if (event.event_type === 'error') {
            throw new Error((event.data as { message: string }).message);
          }
        }

        // Commit streamed text to history
        if (accumulatedText.trim()) {
          const dmEntry: NarrativeEntry = {
            id: makeId(),
            role: 'dm',
            text: accumulatedText.trim(),
            timestamp: Date.now(),
          };
          setState(s => ({
            ...s,
            narrativeHistory: [...s.narrativeHistory, dmEntry],
            streamingText: '',
            isStreaming: false,
            turnCount: s.turnCount + 1,
          }));
        } else {
          setState(s => ({ ...s, streamingText: '', isStreaming: false }));
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Unknown error';
        setState(s => ({
          ...s,
          isStreaming: false,
          streamingText: '',
          error: msg,
        }));
      }
    },
    [state.sessionId, state.isStreaming]
  );

  // ── Apply world update from DM ────────────────────────────────────────────
  const applyWorldUpdate = useCallback((update: WorldUpdatePayload) => {
    setState(s => {
      const next = { ...s };

      if (update.location_changed && update.new_location) {
        next.currentLocation = update.new_location;
        next.locations = {
          ...next.locations,
          [update.new_location.id]: update.new_location,
        };
        if (next.player) {
          next.player = {
            ...next.player,
            current_location_id: update.new_location.id,
          };
        }
      }

      if (update.items_gained.length > 0 && next.player) {
        next.player = {
          ...next.player,
          inventory: [...next.player.inventory, ...update.items_gained],
        };
      }

      if (update.player_stats_delta && next.player) {
        const delta = update.player_stats_delta;
        next.player = {
          ...next.player,
          gold: next.player.gold + (delta.gold ?? 0),
          stats: {
            ...next.player.stats,
            health: Math.max(
              0,
              Math.min(
                next.player.stats.max_health,
                next.player.stats.health + (delta.health ?? 0)
              )
            ),
          },
        };
      }

      if (Object.keys(update.npc_disposition_changes).length > 0) {
        const updatedNpcs = { ...next.npcs };
        for (const [npcId, disposition] of Object.entries(
          update.npc_disposition_changes
        )) {
          if (updatedNpcs[npcId]) {
            updatedNpcs[npcId] = {
              ...updatedNpcs[npcId],
              disposition_toward_player: disposition as NPCDisposition,
            };
          }
        }
        next.npcs = updatedNpcs;
      }

      // ── Scene mood ────────────────────────────────────────────────────
      if (update.scene_mood) {
        next.sceneMood = update.scene_mood;
      }

      return next;
    });

    // ── Scene image generation (async, non-blocking, OUTSIDE setState) ──
    const sid = sessionIdRef.current;
    console.log('[GameState] scene_image_prompt:', update.scene_image_prompt, 'scene_mood:', update.scene_mood, 'sessionId:', sid);
    if (update.scene_image_prompt && sid) {
      // Deduplicate: skip if same prompt as last time
      if (update.scene_image_prompt !== lastScenePromptRef.current) {
        lastScenePromptRef.current = update.scene_image_prompt;
        console.log('[GameState] Generating scene image:', update.scene_image_prompt);
        api.generateSceneImage(sid, update.scene_image_prompt)
          .then(res => {
            console.log('[GameState] Scene image URL:', res.scene_url);
            setState(prev => ({ ...prev, sceneImageUrl: res.scene_url }));
          })
          .catch((err) => {
            console.error('[GameState] Scene image generation failed:', err);
          });
      }
    }
  }, []);

  // ── Apply NPC reaction ────────────────────────────────────────────────────
  const applyNpcReaction = useCallback((reaction: NPCReactionPayload) => {
    setState(s => {
      if (!s.npcs[reaction.npc_id]) return s;
      return {
        ...s,
        npcs: {
          ...s.npcs,
          [reaction.npc_id]: {
            ...s.npcs[reaction.npc_id],
            trust_level: reaction.trust_level,
            disposition_toward_player: reaction.disposition as NPCDisposition,
          },
        },
      };
    });
  }, []);

  // ── Refresh world state from backend ─────────────────────────────────────
  const refreshWorldState = useCallback(async () => {
    if (!state.sessionId) return;
    try {
      const ws = await api.getWorldState(state.sessionId);
      setState(s => ({
        ...s,
        player: ws.player,
        currentLocation: ws.current_location,
        npcs: ws.npcs_present.reduce(
          (acc, npc) => ({ ...acc, [npc.id]: npc }),
          s.npcs
        ),
        quests: ws.active_quests.reduce(
          (acc, q) => ({ ...acc, [q.id]: q }),
          s.quests
        ),
        turnCount: ws.turn_count,
      }));
    } catch {
      // non-critical refresh failure
    }
  }, [state.sessionId]);

  // ── Update NPC list when location changes ─────────────────────────────────
  const setNpcsForLocation = useCallback((npcs: NPC[]) => {
    setState(s => ({
      ...s,
      npcs: npcs.reduce((acc, npc) => ({ ...acc, [npc.id]: npc }), s.npcs),
    }));
  }, []);

  const setQuestsFromWorld = useCallback((quests: Quest[]) => {
    setState(s => ({
      ...s,
      quests: quests.reduce((acc, q) => ({ ...acc, [q.id]: q }), s.quests),
    }));
  }, []);

  const resetGame = useCallback(() => {
    if (state.sessionId) {
      api.deleteSession(state.sessionId).catch(() => { });
    }
    setState(INITIAL_STATE);
  }, [state.sessionId]);

  return {
    state,
    startGame,
    submitAction,
    refreshWorldState,
    setNpcsForLocation,
    setQuestsFromWorld,
    resetGame,
  };
}
