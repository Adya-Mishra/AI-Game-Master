/**
 * components/PlayerPanel.tsx
 * Left sidebar: player stats with animated bars, glass panels, inventory.
 */

import { Player } from '@/lib/api';

interface Props {
  player: Player;
}

const CLASS_ICONS: Record<string, string> = {
  warrior: '⚔️', mage: '🔮', rogue: '🗡️',
  cleric: '✝️', ranger: '🏹', bard: '🎭',
};

function StatBar({ label, value, max, colorClass }: {
  label: string; value: number; max: number; colorClass: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100));
  return (
    <div className="mb-3">
      <div className="flex justify-between text-xs text-parchment-dark mb-1">
        <span className="opacity-50 uppercase tracking-wider font-display text-[10px]">{label}</span>
        <span className="opacity-70 tabular-nums">{value}/{max}</span>
      </div>
      <div className="h-2 bg-ink rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${colorClass} transition-all duration-700 ease-out`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function StatPip({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex flex-col items-center glass-panel-light rounded-lg px-2 py-1.5">
      <span className="text-gold text-sm font-bold tabular-nums">{value}</span>
      <span className="text-parchment-dark text-[9px] opacity-40 uppercase tracking-wider font-display">
        {label.slice(0, 3)}
      </span>
    </div>
  );
}

export default function PlayerPanel({ player }: Props) {
  const icon = CLASS_ICONS[player.player_class] ?? '❓';
  const hpPct = player.stats.health / player.stats.max_health;

  return (
    <div className="flex flex-col gap-4 text-parchment p-3 h-full overflow-y-auto">
      {/* Character header */}
      <div className="text-center border-b border-gold border-opacity-10 pb-3">
        <div className="text-3xl mb-1">{icon}</div>
        <h2 className="font-display text-gold text-base tracking-wider">{player.name}</h2>
        <p className="text-[10px] text-parchment-dark opacity-40 uppercase tracking-[0.2em] font-display mt-0.5">
          Level {player.stats.level} {player.player_class}
        </p>
      </div>

      {/* Vital bars */}
      <div>
        <StatBar
          label="Health"
          value={player.stats.health}
          max={player.stats.max_health}
          colorClass={hpPct > 0.5 ? 'health-bar-fill' : hpPct > 0.25 ? 'bg-orange-600 shadow-[0_0_8px_rgba(234,88,12,0.4)]' : 'health-bar-fill animate-pulse'}
        />
        <StatBar
          label="Mana"
          value={player.stats.mana}
          max={player.stats.max_mana}
          colorClass="mana-bar-fill"
        />
      </div>

      {/* Core stats */}
      <div>
        <p className="text-[10px] text-gold opacity-40 uppercase tracking-[0.2em] mb-2 font-display">Attributes</p>
        <div className="grid grid-cols-4 gap-1">
          <StatPip label="Strength" value={player.stats.strength} />
          <StatPip label="Intelligence" value={player.stats.intelligence} />
          <StatPip label="Dexterity" value={player.stats.dexterity} />
          <StatPip label="Charisma" value={player.stats.charisma} />
        </div>
      </div>

      {/* Gold */}
      <div className="flex items-center gap-2.5 glass-panel-light rounded-lg px-3 py-2.5">
        <span className="text-gold text-lg">⚜</span>
        <div>
          <p className="text-[10px] text-parchment-dark opacity-40 uppercase tracking-wider font-display">Gold</p>
          <p className="text-gold font-bold tabular-nums">{player.gold}</p>
        </div>
      </div>

      {/* XP */}
      <div>
        <div className="flex justify-between text-xs text-parchment-dark mb-1">
          <span className="opacity-40 uppercase tracking-wider font-display text-[10px]">Experience</span>
          <span className="opacity-50 tabular-nums text-[11px]">{player.stats.experience} xp</span>
        </div>
        <div className="h-1.5 bg-ink rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-gold-dim to-gold transition-all duration-700 shadow-[0_0_6px_rgba(201,150,42,0.3)]"
            style={{ width: `${Math.min(100, (player.stats.experience % 100))}%` }}
          />
        </div>
      </div>

      {/* Inventory */}
      <div className="flex-1">
        <p className="text-[10px] text-gold opacity-40 uppercase tracking-[0.2em] mb-2 font-display">Inventory</p>
        {player.inventory.length === 0 ? (
          <p className="text-stone-light text-xs italic opacity-40">Empty</p>
        ) : (
          <ul className="space-y-1">
            {player.inventory.map((item, i) => (
              <li
                key={i}
                className="text-sm text-parchment-dark flex items-center gap-2 glass-panel-light rounded px-2 py-1.5 hover:bg-gold hover:bg-opacity-5 transition-colors"
              >
                <span className="text-gold opacity-40 text-xs">▸</span>
                <span className="truncate">{item}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
