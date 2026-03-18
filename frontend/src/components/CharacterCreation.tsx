/**
 * components/CharacterCreation.tsx
 * Atmospheric opening screen with animated title and rich class selection.
 */

import { useState } from 'react';
import { PlayerClass, StartGameRequest } from '@/lib/api';
import clsx from 'clsx';

interface Props {
  onStart: (req: StartGameRequest) => void;
  isLoading: boolean;
}

const CLASSES: { value: PlayerClass; label: string; icon: string; desc: string; color: string }[] = [
  { value: 'warrior', label: 'Warrior', icon: '⚔️', desc: 'Strength & steel. Born for battle.', color: 'from-red-950 to-stone-900' },
  { value: 'mage', label: 'Mage', icon: '🔮', desc: 'Arcane power at great cost.', color: 'from-purple-950 to-stone-900' },
  { value: 'rogue', label: 'Rogue', icon: '🗡️', desc: 'Shadow, cunning, and coin.', color: 'from-emerald-950 to-stone-900' },
  { value: 'cleric', label: 'Cleric', icon: '✝️', desc: 'Faith wielded as weapon.', color: 'from-amber-950 to-stone-900' },
  { value: 'ranger', label: 'Ranger', icon: '🏹', desc: 'Wilderness hunter, never lost.', color: 'from-green-950 to-stone-900' },
  { value: 'bard', label: 'Bard', icon: '🎭', desc: 'Words that wound and heal.', color: 'from-blue-950 to-stone-900' },
];

export default function CharacterCreation({ onStart, isLoading }: Props) {
  const [name, setName] = useState('');
  const [playerClass, setPlayerClass] = useState<PlayerClass>('warrior');
  const [backstory, setBackstory] = useState('');
  const [nameError, setNameError] = useState('');

  const handleSubmit = () => {
    if (name.trim().length < 2) {
      setNameError('Name must be at least 2 characters');
      return;
    }
    setNameError('');
    onStart({
      player: {
        name: name.trim(),
        player_class: playerClass,
        backstory: backstory.trim() || `A wandering ${playerClass} seeking fortune and glory.`,
      },
    });
  };

  return (
    <div className="min-h-screen bg-ink flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background atmospheric gradient */}
      <div
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse at 20% 80%, rgba(201, 150, 42, 0.06) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 20%, rgba(139, 0, 0, 0.04) 0%, transparent 50%),
            radial-gradient(ellipse at 50% 50%, rgba(26, 18, 8, 1) 0%, rgba(10, 8, 5, 1) 100%)
          `,
        }}
      />

      {/* Floating ember particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {[...Array(8)].map((_, i) => (
          <div
            key={i}
            className="ember-particle"
            style={{
              left: `${10 + i * 11}%`,
              bottom: `${5 + (i % 3) * 15}%`,
              animationDelay: `${i * 0.6}s`,
              animationDuration: `${4 + i * 0.4}s`,
            }}
          />
        ))}
      </div>

      <div className="w-full max-w-2xl relative z-10">
        {/* Title */}
        <div className="text-center mb-10 animate-fade-in-slow">
          <h1
            className="text-4xl md:text-5xl font-display text-gold font-bold mb-3 tracking-wider"
            style={{ textShadow: '0 0 40px rgba(201,150,42,0.3), 0 2px 20px rgba(0,0,0,0.5)' }}
          >
            ⚔ AI Game Master
          </h1>
          <p className="text-parchment-dark text-lg opacity-60 italic font-body">
            An infinite dark fantasy awaits
          </p>
          <hr className="ornate-divider mt-6" />
        </div>

        <div className="glass-panel rounded-xl p-6 md:p-8 animate-slide-up-slow">
          <h2 className="text-xl md:text-2xl font-display text-gold mb-6 text-center tracking-wider">
            ✦ Forge Your Character ✦
          </h2>

          {/* Name */}
          <div className="mb-6">
            <label className="block text-parchment-dark text-xs uppercase tracking-[0.2em] mb-2 font-display">
              Your Name
            </label>
            <input
              type="text"
              value={name}
              onChange={e => { setName(e.target.value); setNameError(''); }}
              placeholder="Enter your name..."
              maxLength={32}
              className="action-input w-full px-4 py-3 rounded-lg text-lg font-display"
              autoFocus
            />
            {nameError && (
              <p className="text-blood-light text-sm mt-1">{nameError}</p>
            )}
          </div>

          {/* Class selection */}
          <div className="mb-6">
            <label className="block text-parchment-dark text-xs uppercase tracking-[0.2em] mb-3 font-display">
              Choose Your Class
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {CLASSES.map(cls => (
                <button
                  key={cls.value}
                  onClick={() => setPlayerClass(cls.value)}
                  className={clsx(
                    'relative p-3 rounded-lg text-left transition-all duration-300 overflow-hidden group',
                    playerClass === cls.value
                      ? 'ring-1 ring-gold shadow-lg'
                      : 'hover:ring-1 hover:ring-gold hover:ring-opacity-30'
                  )}
                  style={{
                    background: playerClass === cls.value
                      ? 'rgba(201, 150, 42, 0.12)'
                      : 'rgba(26, 18, 8, 0.6)',
                  }}
                >
                  {/* Hover glow */}
                  <div
                    className={clsx(
                      'absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300',
                      `bg-gradient-to-br ${cls.color}`
                    )}
                    style={{ opacity: playerClass === cls.value ? 0.15 : undefined }}
                  />

                  <div className="relative z-10">
                    <div className="text-2xl mb-1">{cls.icon}</div>
                    <div className={clsx(
                      'font-display font-semibold text-sm tracking-wide',
                      playerClass === cls.value ? 'text-gold' : 'text-parchment-dark group-hover:text-parchment'
                    )}>
                      {cls.label}
                    </div>
                    <div className="text-xs opacity-60 mt-1 leading-tight">{cls.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Backstory */}
          <div className="mb-8">
            <label className="block text-parchment-dark text-xs uppercase tracking-[0.2em] mb-2 font-display">
              Backstory <span className="opacity-40 normal-case tracking-normal">(optional)</span>
            </label>
            <textarea
              value={backstory}
              onChange={e => setBackstory(e.target.value)}
              placeholder="A wandering soul with a dark past..."
              maxLength={500}
              rows={3}
              className="action-input w-full px-4 py-3 rounded-lg text-sm font-body resize-none"
            />
            <p className="text-right text-xs text-stone-light mt-1 opacity-50">
              {backstory.length}/500
            </p>
          </div>

          {/* Start button */}
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className={clsx(
              'w-full py-4 rounded-lg text-lg tracking-wider transition-all duration-300',
              isLoading
                ? 'bg-stone-light text-stone cursor-not-allowed opacity-60'
                : 'btn-gold'
            )}
          >
            {isLoading ? (
              <span className="flex items-center justify-center gap-3">
                <span className="animate-spin text-xl">⚙</span>
                <span className="font-display">Conjuring Your World…</span>
              </span>
            ) : (
              <span className="font-display">⚔ Begin Your Legend</span>
            )}
          </button>

          {isLoading && (
            <div className="text-center mt-4">
              <p className="text-parchment-dark text-sm opacity-50 italic font-body">
                The Dungeon Master weaves a world from the threads of fate…
              </p>
              <div className="mt-3 flex justify-center gap-1">
                {[0, 1, 2].map(i => (
                  <div
                    key={i}
                    className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse"
                    style={{ animationDelay: `${i * 0.3}s` }}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
