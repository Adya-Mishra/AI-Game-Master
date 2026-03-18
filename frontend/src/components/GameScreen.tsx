/**
 * components/GameScreen.tsx
 * Main game layout with TTS narration and ambient music.
 * Two-row design: MapHero (dynamic scene) + compact narrative + action input.
 * Sidebars slide in on mobile, fixed on desktop.
 */

import { useState, useEffect } from 'react';
import { GameState, NarrativeEntry } from '@/hooks/useGameState';
import { useWorldEvents } from '@/hooks/useWorldEvents';
import { useTTS } from '@/hooks/useTTS';
import { useAmbientMusic } from '@/hooks/useAmbientMusic';
import { NPC, Quest, Location } from '@/lib/api';
import MapHero from './MapHero';
import NarrativePanel from './NarrativePanel';
import ActionInput from './ActionInput';
import PlayerPanel from './PlayerPanel';
import WorldPanel from './WorldPanel';
import NPCModal from './NPCModal';

interface Props {
  state: GameState;
  onAction: (action: string, npcId?: string) => void;
  onReset: () => void;
}

export default function GameScreen({ state, onAction, onReset }: Props) {
  const [showLeft, setShowLeft] = useState(false);
  const [showRight, setShowRight] = useState(false);
  const [talkingNpc, setTalkingNpc] = useState<NPC | null>(null);
  const { speak, stop, isSpeaking, isMuted, toggleMute } = useTTS();
  const { isMusicMuted, toggleMusic, setMood: setMusicMood, currentMood } = useAmbientMusic();
  const { worldEvents, isConnected: isEventsConnected } = useWorldEvents(state.sessionId);

  // Auto-speak new DM narrative when streaming finishes
  const lastDmEntry = state.narrativeHistory.filter(e => e.role === 'dm').slice(-1)[0];
  useEffect(() => {
    if (lastDmEntry && !state.isStreaming) {
      speak(lastDmEntry.text);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastDmEntry?.id, state.isStreaming]);

  // Update ambient music mood when scene mood changes
  useEffect(() => {
    if (state.sceneMood) {
      setMusicMood(state.sceneMood);
    }
  }, [state.sceneMood, setMusicMood]);

  const npcs = Object.values(state.npcs || {});
  const quests = Object.values(state.quests || {});

  const handleTalkToNpc = (npcId: string) => {
    const npc = state.npcs?.[npcId];
    if (npc) setTalkingNpc(npc);
  };

  return (
    <div className="h-screen flex flex-col bg-ink overflow-hidden relative">
      {/* ── Top Bar ────────────────────────────────────────────────────── */}
      <header className="flex items-center justify-between px-4 py-2 bg-ink/90 backdrop-blur-sm border-b border-gold/10 z-30 flex-shrink-0">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowLeft(!showLeft)}
            className="lg:hidden text-gold/60 hover:text-gold text-xl"
            title="Player stats"
          >
            ⚔
          </button>
          <h1 className="text-gold font-display text-sm tracking-widest uppercase">
            ✦ AI Game Master
          </h1>
        </div>
        <div className="flex items-center gap-3">
          {/* Ambient Music toggle */}
          <button
            onClick={toggleMusic}
            className={`text-lg transition-colors ${isMusicMuted ? 'text-stone-light/30' : 'text-gold/80 hover:text-gold'
              }`}
            title={isMusicMuted ? 'Enable ambient music' : `Ambient music: ${currentMood}`}
          >
            {isMusicMuted ? '♪' : '♫'}
          </button>
          {/* TTS Mute/Unmute button */}
          <button
            onClick={toggleMute}
            className={`text-lg transition-colors ${isMuted ? 'text-stone-light/30' : 'text-gold/80 hover:text-gold'
              }`}
            title={isMuted ? 'Unmute narration' : 'Mute narration'}
          >
            {isMuted ? '🔇' : isSpeaking ? '🔊' : '🔈'}
          </button>
          <span className="text-stone-light/40 text-xs font-display">
            Turn {state.turnCount}
          </span>
          <button
            onClick={() => setShowRight(!showRight)}
            className="lg:hidden text-gold/60 hover:text-gold text-xl"
            title="World info"
          >
            🗺
          </button>
          <button
            onClick={() => { stop(); onReset(); }}
            className="text-ember/50 hover:text-ember text-xs font-display tracking-wider"
          >
            ✕
          </button>
        </div>
      </header>

      {/* ── Map Hero — dynamic scene background ─────────────────────── */}
      <MapHero
        location={state.currentLocation}
        sceneImageUrl={state.sceneImageUrl}
        sceneMood={state.sceneMood}
      />

      {/* ── Main Content Area ──────────────────────────────────────── */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Left Sidebar — Player Panel (overlay on mobile, fixed on desktop) */}
        <aside
          className={`
            absolute lg:relative z-20
            h-full w-64 lg:w-56 flex-shrink-0
            transform transition-transform duration-300
            ${showLeft ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
            bg-ink/95 backdrop-blur-lg border-r border-gold/10
            overflow-y-auto
          `}
        >
          <div className="p-3">
            <PlayerPanel player={state.player} />
          </div>
        </aside>

        {/* Center — Narrative + Action Input */}
        <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <NarrativePanel
            entries={state.narrativeHistory}
            streamingText={state.streamingText}
            isStreaming={state.isStreaming}
          />
          <div className="flex-shrink-0 border-t border-gold/10">
            <ActionInput
              onSubmit={onAction}
              isStreaming={state.isStreaming}
              playerName={state.player?.name || 'Hero'}
            />
          </div>
        </main>

        {/* Right Sidebar — World Panel (overlay on mobile, fixed on desktop) */}
        <aside
          className={`
            absolute lg:relative right-0 z-20
            h-full w-72 lg:w-60 flex-shrink-0
            transform transition-transform duration-300
            ${showRight ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}
            bg-ink/95 backdrop-blur-lg border-l border-gold/10
            overflow-y-auto
          `}
        >
          <div className="p-3">
            {state.currentLocation && (
              <WorldPanel
                location={state.currentLocation}
                npcs={npcs}
                quests={quests}
                allLocations={state.locations || {}}
                onTalkToNpc={handleTalkToNpc}
                worldEvents={worldEvents}
                isEventsConnected={isEventsConnected}
              />
            )}
          </div>
        </aside>
      </div>

      {/* Mobile overlay backdrop */}
      {(showLeft || showRight) && (
        <div
          className="fixed inset-0 bg-black/50 z-10 lg:hidden"
          onClick={() => { setShowLeft(false); setShowRight(false); }}
        />
      )}

      {/* NPC Modal */}
      {talkingNpc && state.sessionId && (
        <NPCModal
          npc={talkingNpc}
          sessionId={state.sessionId}
          onClose={() => setTalkingNpc(null)}
          onAction={onAction}
        />
      )}
    </div>
  );
}
