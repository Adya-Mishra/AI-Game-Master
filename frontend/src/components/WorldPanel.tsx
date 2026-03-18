/**
 * components/WorldPanel.tsx
 * Right sidebar: visual NPC cards, quests, minimap, world events.
 * Glassmorphism design with rich visual hierarchy.
 */

import Image from 'next/image';
import { Location, NPC, Quest, NPCDisposition } from '@/lib/api';
import { AutonomousWorldEvent } from '@/hooks/useWorldEvents';
import WorldEventsPanel from './WorldEventsPanel';

interface Props {
  location: Location;
  npcs: NPC[];
  quests: Quest[];
  allLocations: Record<string, Location>;
  onTalkToNpc: (npcId: string) => void;
  worldEvents: AutonomousWorldEvent[];
  isEventsConnected: boolean;
}

const BIOME_ICONS: Record<string, string> = {
  village: '🏘', forest: '🌲', dungeon: '⛏', city: '🏰',
  ruins: '🗿', tavern: '🍺', cave: '🕳', unknown: '❓',
};

const DISPOSITION_COLOR: Record<NPCDisposition, string> = {
  friendly: 'text-green-400',
  neutral: 'text-parchment-dark',
  suspicious: 'text-yellow-400',
  hostile: 'text-blood-light',
  fearful: 'text-blue-400',
};

const DISPOSITION_ICON: Record<NPCDisposition, string> = {
  friendly: '😊', neutral: '😐', suspicious: '🤨',
  hostile: '😠', fearful: '😨',
};

const DISPOSITION_RING: Record<NPCDisposition, string> = {
  friendly: 'ring-green-500/30',
  neutral: 'ring-parchment-dark/20',
  suspicious: 'ring-yellow-500/30',
  hostile: 'ring-red-500/30',
  fearful: 'ring-blue-500/30',
};

const QUEST_STATUS_ICON: Record<string, string> = {
  available: '○', active: '◉', completed: '✓', failed: '✕',
};

/** SVG minimap — renders known locations as nodes with connecting edges */
function Minimap({ current, locations }: {
  current: Location;
  locations: Record<string, Location>;
}) {
  const known = Object.values(locations);
  if (known.length === 0) return null;

  const W = 200;
  const H = 150;
  const CX = W / 2;
  const CY = H / 2;
  const NODE_R = 8;
  const positions: Record<string, { x: number; y: number }> = {};
  positions[current.id] = { x: CX, y: CY };

  const connected = current.connected_locations.slice(0, 6);
  connected.forEach((locId, i) => {
    const angle = (i / connected.length) * 2 * Math.PI - Math.PI / 2;
    positions[locId] = {
      x: CX + Math.cos(angle) * 60,
      y: CY + Math.sin(angle) * 48,
    };
  });

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="w-full rounded-lg overflow-hidden"
      style={{ background: 'rgba(10,8,5,0.7)' }}
    >
      {/* Radial fog */}
      <defs>
        <radialGradient id="fog">
          <stop offset="0%" stopColor="transparent" />
          <stop offset="100%" stopColor="rgba(10,8,5,0.6)" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill="url(#fog)" />

      {/* Edges */}
      {connected.map(locId => {
        const from = positions[current.id];
        const to = positions[locId];
        if (!to) return null;
        return (
          <line
            key={locId}
            x1={from.x} y1={from.y}
            x2={to.x} y2={to.y}
            stroke="rgba(201,150,42,0.2)"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
        );
      })}

      {/* Connected location nodes */}
      {connected.map(locId => {
        const pos = positions[locId];
        if (!pos) return null;
        const loc = locations[locId];
        const isDangerous = loc?.is_dangerous;
        return (
          <g key={locId}>
            <circle
              cx={pos.x} cy={pos.y} r={NODE_R - 2}
              fill="rgba(30,22,12,0.9)"
              stroke={isDangerous ? '#8b0000' : 'rgba(201,150,42,0.35)'}
              strokeWidth="1"
            />
            <text
              x={pos.x} y={pos.y + NODE_R + 9}
              textAnchor="middle"
              fontSize="5"
              fill="rgba(245,230,200,0.5)"
              fontFamily="Cinzel, serif"
            >
              {(loc?.name ?? locId).slice(0, 14)}
            </text>
          </g>
        );
      })}

      {/* Current location node (highlighted) */}
      <circle
        cx={CX} cy={CY} r={NODE_R + 2}
        fill="none"
        stroke="rgba(201,150,42,0.15)"
        strokeWidth="6"
        className="animate-pulse-slow"
      />
      <circle
        cx={CX} cy={CY} r={NODE_R}
        fill="rgba(201,150,42,0.15)"
        stroke="#c9962a"
        strokeWidth="1.5"
      />
      <circle cx={CX} cy={CY} r={3} fill="#c9962a" className="animate-pulse-slow" />
      <text
        x={CX} y={CY + NODE_R + 10}
        textAnchor="middle"
        fontSize="6"
        fill="#c9962a"
        fontFamily="Cinzel, serif"
        fontWeight="600"
      >
        {current.name.slice(0, 16)}
      </text>
    </svg>
  );
}

export default function WorldPanel({ location, npcs, quests, allLocations, onTalkToNpc, worldEvents, isEventsConnected }: Props) {
  const activeQuests = quests.filter(q => q.status === 'active');
  const availableQuests = quests.filter(q => q.status === 'available');

  return (
    <div className="flex flex-col gap-4 p-3 h-full overflow-y-auto text-parchment">

      {/* SVG Minimap */}
      <div>
        <p className="text-xs text-gold opacity-40 uppercase tracking-[0.2em] mb-2 font-display">Explored Map</p>
        <Minimap current={location} locations={allLocations} />
      </div>

      {/* NPCs */}
      {npcs.length > 0 && (
        <div>
          <p className="text-xs text-gold opacity-40 uppercase tracking-[0.2em] mb-2 font-display">
            People Here
          </p>
          <div className="space-y-2">
            {npcs.map(npc => (
              <div
                key={npc.id}
                className={`flex items-center gap-2.5 rounded-lg p-2 cursor-pointer
                  hover:bg-gold hover:bg-opacity-5 transition-all duration-200 group
                  glass-panel-light`}
                onClick={() => onTalkToNpc(npc.id)}
                title={`Talk to ${npc.name}`}
              >
                {/* Portrait */}
                {npc.portrait_url ? (
                  <div className={`relative w-10 h-10 rounded-full overflow-hidden flex-shrink-0 ring-2 ${DISPOSITION_RING[npc.disposition_toward_player]}`}>
                    <Image src={npc.portrait_url} alt={npc.name} fill className="object-cover" unoptimized />
                  </div>
                ) : (
                  <div className={`w-10 h-10 rounded-full bg-stone flex items-center justify-center text-lg flex-shrink-0 ring-2 ${DISPOSITION_RING[npc.disposition_toward_player]}`}>
                    👤
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-display text-parchment truncate group-hover:text-gold transition-colors tracking-wide">
                    {npc.name}
                  </p>
                  <p className="text-xs text-parchment-dark opacity-50 truncate">{npc.role}</p>
                </div>

                <div className="flex-shrink-0 text-right">
                  <span className="text-base" title={npc.disposition_toward_player}>
                    {DISPOSITION_ICON[npc.disposition_toward_player]}
                  </span>
                  <p className={`text-xs ${DISPOSITION_COLOR[npc.disposition_toward_player]} opacity-70`}>
                    {npc.trust_level > 0 ? `+${npc.trust_level}` : npc.trust_level}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <p className="text-xs text-stone-light mt-1.5 italic opacity-40">Click to talk</p>
        </div>
      )}

      {/* Quests */}
      {(activeQuests.length > 0 || availableQuests.length > 0) && (
        <div>
          <p className="text-xs text-gold opacity-40 uppercase tracking-[0.2em] mb-2 font-display">Quests</p>
          <div className="space-y-2">
            {activeQuests.map(q => (
              <div key={q.id} className="glass-panel-light rounded-lg p-2.5 border-l-2 border-gold">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-gold text-xs font-bold">{QUEST_STATUS_ICON[q.status]}</span>
                  <span className="text-xs text-gold font-display uppercase tracking-wider">Active</span>
                </div>
                <p className="text-sm text-parchment font-display tracking-wide">{q.title}</p>
                {q.objectives.length > 0 && (
                  <ul className="mt-1.5 space-y-0.5">
                    {q.objectives.slice(0, 2).map((obj, i) => (
                      <li key={i} className="text-xs text-parchment-dark flex gap-1.5 opacity-60">
                        <span className="text-gold opacity-40">▸</span>
                        <span className="line-clamp-1">{String(obj)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                {q.reward_gold > 0 && (
                  <p className="text-xs text-gold opacity-40 mt-1.5">⚜ {q.reward_gold} gold</p>
                )}
              </div>
            ))}
            {availableQuests.map(q => (
              <div key={q.id} className="glass-panel-light rounded-lg p-2.5 border-l-2 border-stone-light opacity-60">
                <div className="flex items-center gap-1.5 mb-1">
                  <span className="text-parchment-dark text-xs">{QUEST_STATUS_ICON[q.status]}</span>
                  <span className="text-xs text-parchment-dark font-display uppercase tracking-wider">Available</span>
                </div>
                <p className="text-sm text-parchment-dark font-display tracking-wide">{q.title}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* World Events */}
      <WorldEventsPanel events={worldEvents} isConnected={isEventsConnected} />
    </div>
  );
}
