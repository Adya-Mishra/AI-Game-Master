/**
 * components/NarrativePanel.tsx
 * Compact, game-like narrative display.
 * Shows only the last 2-3 entries by default with a collapsible history toggle.
 * DM text is shown in parchment cards, player text as speech bubbles.
 */

import { useEffect, useRef, useState } from 'react';
import { NarrativeEntry } from '@/hooks/useGameState';

interface Props {
  entries: NarrativeEntry[];
  streamingText: string;
  isStreaming: boolean;
}

export default function NarrativePanel({ entries, streamingText, isStreaming }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [showFullHistory, setShowFullHistory] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [entries, streamingText]);

  // Show only last 3 entries unless history is expanded
  const visibleEntries = showFullHistory ? entries : entries.slice(-3);
  const hasHiddenEntries = entries.length > 3 && !showFullHistory;

  return (
    <div className="flex-1 overflow-y-auto px-3 py-3 space-y-2 min-h-0">
      {/* History toggle */}
      {hasHiddenEntries && (
        <button
          onClick={() => setShowFullHistory(true)}
          className="w-full text-center py-1.5 text-[10px] text-gold/40 hover:text-gold/70 
                     font-display tracking-widest uppercase transition-colors
                     border border-gold/10 rounded-lg hover:border-gold/20"
        >
          ▲ Show {entries.length - 3} earlier entries
        </button>
      )}
      {showFullHistory && entries.length > 3 && (
        <button
          onClick={() => setShowFullHistory(false)}
          className="w-full text-center py-1 text-[10px] text-gold/30 hover:text-gold/50 
                     font-display tracking-widest uppercase transition-colors"
        >
          ▼ Collapse history
        </button>
      )}

      {visibleEntries.map((entry) => (
        <div key={entry.id} className="animate-fade-in">
          {entry.role === 'dm' ? (
            /* DM Narrative — compact parchment card */
            <div className="narrative-card rounded-lg px-3 py-2.5 border-l-2 border-gold/20">
              <p className="text-parchment text-sm leading-relaxed">
                {entry.text}
              </p>
            </div>
          ) : entry.role === 'player' ? (
            /* Player Action — speech bubble, right-aligned */
            <div className="flex justify-end">
              <div className="player-bubble rounded-lg px-3 py-2 max-w-[80%]">
                <p className="text-xs text-arcane-light/90 italic">
                  <span className="text-gold/50 font-display text-[10px] mr-1.5">▸</span>
                  {entry.text}
                </p>
              </div>
            </div>
          ) : (
            /* System messages */
            <p className="text-center text-[10px] text-stone-light/30 font-display tracking-wider py-1">
              {entry.text}
            </p>
          )}
        </div>
      ))}

      {/* Active streaming text */}
      {isStreaming && streamingText && (
        <div className="narrative-card rounded-lg px-3 py-2.5 border-l-2 border-gold/40 animate-pulse-gold">
          <p className="text-parchment text-sm leading-relaxed">
            {streamingText}
            <span className="inline-block w-1.5 h-4 bg-gold/60 animate-pulse ml-0.5 align-text-bottom" />
          </p>
        </div>
      )}

      {/* Typing indicator when waiting for response */}
      {isStreaming && !streamingText && (
        <div className="flex items-center gap-1.5 px-3 py-2">
          <div className="flex gap-1">
            <span className="w-1.5 h-1.5 bg-gold/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-1.5 h-1.5 bg-gold/40 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-1.5 h-1.5 bg-gold/40 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </div>
          <span className="text-[10px] text-stone-light/30 font-display">The DM speaks…</span>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
