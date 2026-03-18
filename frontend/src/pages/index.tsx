/**
 * pages/index.tsx
 * Root page. Shows CharacterCreation until a session starts, then GameScreen.
 */

import Head from 'next/head';
import { useCallback } from 'react';
import CharacterCreation from '@/components/CharacterCreation';
import GameScreen from '@/components/GameScreen';
import { useGameState } from '@/hooks/useGameState';
import { StartGameRequest } from '@/lib/api';

export default function Home() {
  const { state, startGame, submitAction, resetGame } = useGameState();

  const handleStart = useCallback(async (req: StartGameRequest) => {
    await startGame(req);
  }, [startGame]);

  const handleAction = useCallback((action: string, npcId?: string) => {
    submitAction(action, npcId);
  }, [submitAction]);

  return (
    <>
      <Head>
        <title>AI Game Master — Infinite RPG</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      {!state.sessionId ? (
        <CharacterCreation
          onStart={handleStart}
          isLoading={state.isStarting}
        />
      ) : (
        <GameScreen
          state={state}
          onAction={handleAction}
          onReset={resetGame}
        />
      )}

      {/* Global error fallback (session-level) */}
      {state.error && !state.sessionId && (
        <div className="fixed bottom-4 right-4 bg-blood bg-opacity-90 text-parchment px-4 py-3 rounded shadow-lg max-w-sm z-50">
          <p className="text-sm font-serif">⚠ {state.error}</p>
          <button
            onClick={() => window.location.reload()}
            className="text-xs underline mt-1 opacity-70 hover:opacity-100"
          >
            Reload
          </button>
        </div>
      )}
    </>
  );
}
