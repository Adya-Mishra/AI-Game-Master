/**
 * components/MapHero.tsx
 * Full-width hero section with dynamic scene backgrounds.
 * Displays the scene image (changes each turn) with mood-based overlays.
 * Falls back to location map, then biome gradient.
 */

import { useState, useEffect } from 'react';
import { Location } from '@/lib/api';

interface Props {
    location: Location | null;
    sceneImageUrl?: string | null;
    sceneMood?: string;
}

const MOOD_OVERLAYS: Record<string, string> = {
    peaceful: 'from-green-900/30 via-transparent to-emerald-900/20',
    tense: 'from-amber-900/40 via-transparent to-red-900/20',
    dangerous: 'from-red-900/50 via-red-950/20 to-black/40',
    mysterious: 'from-purple-900/40 via-indigo-950/20 to-black/30',
    dramatic: 'from-orange-900/40 via-transparent to-black/40',
    neutral: 'from-transparent via-transparent to-black/20',
};

const BIOME_GRADIENTS: Record<string, string> = {
    village: 'from-amber-950 via-stone-900 to-stone-950',
    forest: 'from-green-950 via-emerald-950 to-stone-950',
    dungeon: 'from-stone-950 via-gray-900 to-black',
    city: 'from-slate-900 via-slate-800 to-stone-950',
    ruins: 'from-stone-800 via-amber-950 to-stone-950',
    tavern: 'from-amber-900 via-orange-950 to-stone-950',
    cave: 'from-gray-900 via-stone-950 to-black',
    unknown: 'from-stone-900 via-stone-950 to-black',
};

export default function MapHero({ location, sceneImageUrl, sceneMood = 'neutral' }: Props) {
    const [displayedImage, setDisplayedImage] = useState<string | null>(null);
    const [isTransitioning, setIsTransitioning] = useState(false);

    // Pick the best image: scene image > location map
    const targetImage = sceneImageUrl || location?.map_image_url || null;

    // Crossfade when image changes
    useEffect(() => {
        if (targetImage && targetImage !== displayedImage) {
            setIsTransitioning(true);
            // Small delay to trigger CSS transition
            const timer = setTimeout(() => {
                setDisplayedImage(targetImage);
                setIsTransitioning(false);
            }, 300);
            return () => clearTimeout(timer);
        }
    }, [targetImage]); // eslint-disable-line react-hooks/exhaustive-deps

    const moodOverlay = MOOD_OVERLAYS[sceneMood] || MOOD_OVERLAYS.neutral;
    const biomeGrad = BIOME_GRADIENTS[location?.biome || 'unknown'] || BIOME_GRADIENTS.unknown;

    return (
        <div className="relative w-full h-[55vh] lg:h-[65vh] flex-shrink-0 overflow-hidden">
            {/* Biome gradient fallback */}
            <div className={`absolute inset-0 bg-gradient-to-br ${biomeGrad}`} />

            {/* Scene/Map image with fade transition */}
            {displayedImage && (
                <div
                    className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
                    style={{ opacity: isTransitioning ? 0.3 : 1 }}
                >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={displayedImage}
                        alt={location?.name || 'Scene'}
                        className="absolute inset-0 w-full h-full object-cover"
                    />
                </div>
            )}

            {/* Mood overlay */}
            <div className={`absolute inset-0 bg-gradient-to-b ${moodOverlay} transition-all duration-2000`} />

            {/* Bottom gradient for text readability */}
            <div className="absolute inset-x-0 bottom-0 h-2/3 bg-gradient-to-t from-ink via-ink/60 to-transparent" />

            {/* Ember particles */}
            <div className="absolute inset-0 pointer-events-none">
                {[...Array(4)].map((_, i) => (
                    <div
                        key={i}
                        className="ember-particle"
                        style={{
                            left: `${15 + i * 22}%`,
                            animationDelay: `${i * 1.2}s`,
                            animationDuration: `${4 + i * 0.5}s`,
                        }}
                    />
                ))}
            </div>

            {/* Location info overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-4 lg:p-6 z-10">
                <h2 className="font-display text-2xl lg:text-3xl text-gold text-shimmer tracking-wide mb-1">
                    {location?.name || 'The Unknown'}
                </h2>
                <p className="text-parchment-dark/60 text-xs lg:text-sm max-w-xl leading-relaxed line-clamp-2">
                    {location?.description || 'You stand at the edge of the known world…'}
                </p>

                {/* Mood indicator */}
                <div className="flex items-center gap-2 mt-2">
                    <span className={`w-2 h-2 rounded-full ${sceneMood === 'dangerous' ? 'bg-red-500 animate-pulse' :
                        sceneMood === 'tense' ? 'bg-amber-500 animate-pulse' :
                            sceneMood === 'mysterious' ? 'bg-purple-400' :
                                sceneMood === 'peaceful' ? 'bg-green-400' :
                                    'bg-stone-light/30'
                        }`} />
                    <span className="text-[10px] text-stone-light/40 uppercase tracking-widest font-display">
                        {sceneMood}
                    </span>
                </div>
            </div>
        </div>
    );
}
