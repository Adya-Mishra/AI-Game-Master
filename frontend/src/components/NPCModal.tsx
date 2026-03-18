/**
 * components/NPCModal.tsx
 * Cinematic full-screen NPC dialogue overlay with large portrait.
 * Visual-novel inspired design with glassmorphism and ambient effects.
 */

import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { NPC, NPCDisposition } from '@/lib/api';
import clsx from 'clsx';

interface Props {
  npc: NPC;
  sessionId: string;
  playerName: string;
  onClose: () => void;
  onSubmit: (action: string, npcId: string) => void;
  isStreaming: boolean;
  streamingText: string;
  lastResponse: string;
}

const DISPOSITION_LABEL: Record<NPCDisposition, string> = {
  friendly: '😊 Friendly',
  neutral: '😐 Neutral',
  suspicious: '🤨 Suspicious',
  hostile: '😠 Hostile',
  fearful: '😨 Fearful',
};

const DISPOSITION_GLOW: Record<NPCDisposition, string> = {
  friendly: 'rgba(74, 222, 128, 0.15)',
  neutral: 'rgba(245, 230, 200, 0.08)',
  suspicious: 'rgba(250, 204, 21, 0.12)',
  hostile: 'rgba(239, 68, 68, 0.15)',
  fearful: 'rgba(96, 165, 250, 0.12)',
};

const DISPOSITION_COLOR: Record<NPCDisposition, string> = {
  friendly: 'text-green-400',
  neutral: 'text-parchment-dark',
  suspicious: 'text-yellow-400',
  hostile: 'text-blood-light',
  fearful: 'text-blue-400',
};

interface DialogueLine {
  role: 'player' | 'npc';
  text: string;
}

export default function NPCModal({
  npc, playerName, onClose, onSubmit, isStreaming, streamingText, lastResponse,
}: Props) {
  const [input, setValue] = useState('');
  const [history, setHistory] = useState<DialogueLine[]>([]);
  const bottomRef = useRef<HTMLDivElement>(null);
  const prevStreaming = useRef(false);

  // When streaming finishes, commit the response to history
  useEffect(() => {
    if (prevStreaming.current && !isStreaming && lastResponse) {
      setHistory(h => [...h, { role: 'npc', text: lastResponse }]);
    }
    prevStreaming.current = isStreaming;
  }, [isStreaming, lastResponse]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [history, streamingText]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler as unknown as EventListener);
    return () => window.removeEventListener('keydown', handler as unknown as EventListener);
  }, [onClose]);

  const handleSubmit = () => {
    const trimmed = input.trim();
    if (!trimmed || isStreaming) return;
    setHistory(h => [...h, { role: 'player', text: trimmed }]);
    onSubmit(trimmed, npc.id);
    setValue('');
  };

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') { e.preventDefault(); handleSubmit(); }
  };

  const dispositionGlow = DISPOSITION_GLOW[npc.disposition_toward_player];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.85)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="w-full max-w-3xl rounded-lg overflow-hidden flex flex-col max-h-[90vh] glass-panel animate-fade-in"
        style={{ boxShadow: `0 0 60px ${dispositionGlow}, 0 20px 60px rgba(0,0,0,0.5)` }}
      >
        {/* ── Header with large portrait ──────────────────────────────────── */}
        <div
          className="relative flex items-stretch border-b border-gold border-opacity-15 overflow-hidden"
          style={{ minHeight: '140px' }}
        >
          {/* Portrait backdrop blur */}
          {npc.portrait_url && (
            <div className="absolute inset-0 opacity-20">
              <Image src={npc.portrait_url} alt="" fill className="object-cover blur-2xl" unoptimized />
            </div>
          )}

          {/* Portrait */}
          <div className="relative flex-shrink-0 w-28 md:w-36">
            {npc.portrait_url ? (
              <div className="relative w-full h-full portrait-frame overflow-hidden">
                <Image src={npc.portrait_url} alt={npc.name} fill className="object-cover" unoptimized />
              </div>
            ) : (
              <div className="w-full h-full bg-stone flex items-center justify-center text-5xl portrait-frame">
                👤
              </div>
            )}
          </div>

          {/* NPC info */}
          <div className="flex-1 min-w-0 p-4 relative z-10 flex flex-col justify-center">
            <h2 className="font-display text-xl md:text-2xl text-gold tracking-wide">
              {npc.name}
            </h2>
            <p className="text-sm text-parchment-dark capitalize opacity-70 mt-0.5">{npc.role}</p>

            <div className="flex items-center gap-4 mt-2">
              <span className={`text-xs ${DISPOSITION_COLOR[npc.disposition_toward_player]}`}>
                {DISPOSITION_LABEL[npc.disposition_toward_player]}
              </span>
              <span className="text-xs text-stone-light">
                Trust: {npc.trust_level > 0 ? `+${npc.trust_level}` : npc.trust_level}
              </span>
            </div>

            {/* Appearance */}
            {npc.appearance && (
              <p className="text-xs text-parchment-dark italic opacity-50 mt-2 line-clamp-2">
                {npc.appearance}
              </p>
            )}
          </div>

          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-stone-light hover:text-gold transition-colors text-lg z-10 w-8 h-8 flex items-center justify-center rounded-full hover:bg-gold hover:bg-opacity-10"
          >
            ✕
          </button>
        </div>

        {/* ── Dialogue history ───────────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-3 min-h-[200px]">
          {history.length === 0 && !isStreaming && (
            <div className="text-center py-8">
              <p className="text-stone-light text-sm italic">
                You approach {npc.name}…
              </p>
              <p className="text-xs text-stone-light opacity-50 mt-2">
                Type a message to begin the conversation
              </p>
            </div>
          )}

          {history.map((line, i) => (
            <div key={i} className={clsx('animate-slide-up', line.role === 'player' && 'flex justify-end')}>
              {line.role === 'npc' ? (
                <div className="dialogue-bubble px-4 py-3 max-w-lg">
                  <p className="text-xs text-gold opacity-40 mb-1 font-display tracking-wider">{npc.name}</p>
                  <p className="text-parchment text-sm leading-relaxed italic">
                    &ldquo;{line.text}&rdquo;
                  </p>
                </div>
              ) : (
                <div className="dialogue-bubble-player max-w-sm px-4 py-3">
                  <p className="text-xs text-mist opacity-40 mb-1 text-right font-display tracking-wider">{playerName}</p>
                  <p className="text-parchment-dark text-sm leading-relaxed">
                    &ldquo;{line.text}&rdquo;
                  </p>
                </div>
              )}
            </div>
          ))}

          {/* Streaming NPC response */}
          {isStreaming && streamingText && (
            <div className="animate-fade-in">
              <div className="dialogue-bubble px-4 py-3 max-w-lg animate-glow-pulse">
                <p className="text-xs text-gold opacity-40 mb-1 font-display tracking-wider">{npc.name}</p>
                <p className="text-parchment text-sm leading-relaxed italic">
                  &ldquo;{streamingText}<span className="cursor" />&rdquo;
                </p>
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* ── Input ──────────────────────────────────────────────────────── */}
        <div className="border-t border-gold border-opacity-10 p-3 flex gap-2">
          <input
            type="text"
            value={input}
            onChange={e => setValue(e.target.value)}
            onKeyDown={handleKey}
            disabled={isStreaming}
            placeholder={`Say something to ${npc.name}…`}
            className={clsx(
              'action-input flex-1 px-4 py-2.5 rounded-lg text-sm',
              isStreaming && 'opacity-50 cursor-not-allowed'
            )}
            autoFocus
          />
          <button
            onClick={handleSubmit}
            disabled={isStreaming || !input.trim()}
            className={clsx(
              'px-5 py-2.5 rounded-lg text-sm font-display tracking-wider transition-all',
              isStreaming || !input.trim()
                ? 'bg-stone-light text-stone cursor-not-allowed opacity-40'
                : 'btn-gold'
            )}
          >
            {isStreaming ? '…' : 'Speak'}
          </button>
        </div>
      </div>
    </div>
  );
}
