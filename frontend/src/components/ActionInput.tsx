/**
 * components/ActionInput.tsx
 * Bottom command bar with quick-action buttons and a glowing input.
 */

import { KeyboardEvent, useRef, useState } from 'react';
import clsx from 'clsx';

interface Props {
  onSubmit: (action: string) => void;
  disabled: boolean;
  playerName: string;
}

const QUICK_ACTIONS = [
  { label: '👀 Look', action: 'Look around carefully' },
  { label: '🗣 Talk', action: 'Talk to the nearest person' },
  { label: '🔍 Search', action: 'Search the area' },
  { label: '🎒 Items', action: 'Check my inventory' },
];

export default function ActionInput({ onSubmit, disabled, playerName }: Props) {
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSubmit(trimmed);
    setValue('');
  };

  const handleKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  const handleQuickAction = (action: string) => {
    if (disabled) return;
    onSubmit(action);
  };

  return (
    <div>
      {/* Quick actions */}
      <div className="flex items-center gap-1.5 px-3 pt-2 pb-1 overflow-x-auto">
        {QUICK_ACTIONS.map((qa) => (
          <button
            key={qa.label}
            onClick={() => handleQuickAction(qa.action)}
            disabled={disabled}
            className={clsx(
              'flex-shrink-0 px-3 py-1 rounded-full text-xs transition-all duration-200 font-display tracking-wide',
              disabled
                ? 'text-stone-light opacity-30 cursor-not-allowed'
                : 'text-parchment-dark hover:text-gold hover:bg-gold hover:bg-opacity-10 border border-gold border-opacity-15 hover:border-opacity-30'
            )}
          >
            {qa.label}
          </button>
        ))}
      </div>

      {/* Input row */}
      <div className="flex items-center gap-2 px-3 pb-3 pt-1">
        {/* Name prefix */}
        <span className="text-gold font-display text-xs tracking-wider whitespace-nowrap opacity-40 hidden sm:block">
          ⚔ {playerName} ›
        </span>

        {/* Text input */}
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={e => setValue(e.target.value)}
          onKeyDown={handleKey}
          disabled={disabled}
          placeholder={disabled ? 'The Dungeon Master speaks…' : 'What do you do?'}
          maxLength={500}
          autoComplete="off"
          className={clsx(
            'action-input flex-1 px-4 py-2.5 rounded-lg text-sm',
            disabled && 'opacity-40 cursor-not-allowed'
          )}
        />

        {/* Send button */}
        <button
          onClick={handleSubmit}
          disabled={disabled || !value.trim()}
          className={clsx(
            'px-5 py-2.5 rounded-lg text-sm font-display tracking-wider transition-all duration-200 flex-shrink-0',
            disabled || !value.trim()
              ? 'bg-stone-light text-stone cursor-not-allowed opacity-30'
              : 'btn-gold'
          )}
        >
          {disabled ? '…' : 'Act ⚔'}
        </button>
      </div>
    </div>
  );
}
