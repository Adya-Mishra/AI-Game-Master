/**
 * components/WorldEventsPanel.tsx
 * Displays autonomous world events as a live feed with glassmorphism styling.
 */

import { useEffect, useRef } from 'react';
import { AutonomousWorldEvent } from '@/hooks/useWorldEvents';
import clsx from 'clsx';

interface Props {
  events: AutonomousWorldEvent[];
  isConnected: boolean;
}

function timeAgo(ts: number): string {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  return `${Math.floor(diff / 3600)}h ago`;
}

export default function WorldEventsPanel({ events, isConnected }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [events]);

  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <p className="text-[10px] text-gold opacity-40 uppercase tracking-[0.2em] font-display">
          World Events
        </p>
        <span
          className={clsx(
            'w-1.5 h-1.5 rounded-full flex-shrink-0',
            isConnected ? 'bg-green-500 animate-pulse' : 'bg-stone-light'
          )}
          title={isConnected ? 'Live' : 'Disconnected'}
        />
      </div>

      {events.length === 0 ? (
        <p className="text-xs text-stone-light italic opacity-40">
          {isConnected ? 'The world stirs quietly…' : 'Connecting…'}
        </p>
      ) : (
        <div className="space-y-2 max-h-44 overflow-y-auto">
          {events.map((evt) => (
            <div
              key={evt.id}
              className="glass-panel-light rounded-lg p-2.5 border-l-2 border-mist border-opacity-30 animate-fade-in"
            >
              <p className="text-xs text-parchment-dark leading-relaxed">{evt.text}</p>
              <p className="text-[10px] text-stone-light opacity-40 mt-1">{timeAgo(evt.timestamp)}</p>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>
      )}
    </div>
  );
}
