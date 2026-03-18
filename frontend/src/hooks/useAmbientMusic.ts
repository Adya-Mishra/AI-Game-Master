/**
 * hooks/useAmbientMusic.ts
 * Dynamic ambient music/soundscape using Web Audio API.
 * Generates mood-appropriate ambient drones that shift with the scene mood.
 * Auto-starts on first mood change (requires user interaction first for autoplay policy).
 * No external audio files needed — pure synthesis.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

type Mood = 'peaceful' | 'tense' | 'dangerous' | 'mysterious' | 'dramatic' | 'neutral';

interface MoodConfig {
    baseFreq: number;
    secondFreq: number;
    thirdFreq: number;
    lfoRate: number;
    filterFreq: number;
    gain: number;
    waveform: OscillatorType;
}

const MOOD_CONFIGS: Record<Mood, MoodConfig> = {
    peaceful: {
        baseFreq: 110,       // A2 — warm, grounding
        secondFreq: 165,     // E3 — perfect fifth
        thirdFreq: 220,      // A3 — octave
        lfoRate: 0.15,       // very slow pulse
        filterFreq: 800,     // warm, muffled
        gain: 0.3,
        waveform: 'sine',
    },
    tense: {
        baseFreq: 92.5,      // F#2 — unsettling
        secondFreq: 123.47,  // B2 — tritone-ish
        thirdFreq: 185,      // F#3
        lfoRate: 0.5,        // faster pulse
        filterFreq: 600,
        gain: 0.4,
        waveform: 'triangle',
    },
    dangerous: {
        baseFreq: 82.41,     // E2 — dark, heavy
        secondFreq: 103.83,  // Ab2 — minor third
        thirdFreq: 130.81,   // C3
        lfoRate: 1.2,        // pulsing threat
        filterFreq: 400,     // dark rumble
        gain: 0.5,
        waveform: 'sawtooth',
    },
    mysterious: {
        baseFreq: 130.81,    // C3
        secondFreq: 196,     // G3 — fifth
        thirdFreq: 261.63,   // C4
        lfoRate: 0.25,       // gentle drift
        filterFreq: 1200,    // airy, open
        gain: 0.28,
        waveform: 'sine',
    },
    dramatic: {
        baseFreq: 98,        // G2
        secondFreq: 146.83,  // D3 — fifth
        thirdFreq: 196,      // G3
        lfoRate: 0.8,        // building intensity
        filterFreq: 700,
        gain: 0.45,
        waveform: 'triangle',
    },
    neutral: {
        baseFreq: 110,
        secondFreq: 146.83,
        thirdFreq: 220,
        lfoRate: 0.2,
        filterFreq: 600,
        gain: 0.25,
        waveform: 'sine',
    },
};

export function useAmbientMusic() {
    const [isMusicMuted, setIsMusicMuted] = useState(false); // Start UNmuted
    const [currentMood, setCurrentMood] = useState<Mood>('neutral');

    const ctxRef = useRef<AudioContext | null>(null);
    const masterGainRef = useRef<GainNode | null>(null);
    const oscsRef = useRef<OscillatorNode[]>([]);
    const oscGainsRef = useRef<GainNode[]>([]);
    const lfoRef = useRef<OscillatorNode | null>(null);
    const filterRef = useRef<BiquadFilterNode | null>(null);
    const isInitRef = useRef(false);
    const hasUserInteracted = useRef(false);

    // Initialize audio context and nodes
    const initAudio = useCallback((mood: Mood = 'neutral') => {
        if (isInitRef.current || typeof window === 'undefined') return;

        try {
            const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
            ctxRef.current = ctx;

            // Master gain
            const masterGain = ctx.createGain();
            masterGain.gain.value = 0; // start silent, will fade in
            masterGain.connect(ctx.destination);
            masterGainRef.current = masterGain;

            // Low-pass filter for warmth
            const filter = ctx.createBiquadFilter();
            filter.type = 'lowpass';
            filter.frequency.value = MOOD_CONFIGS[mood].filterFreq;
            filter.Q.value = 0.7;
            filter.connect(masterGain);
            filterRef.current = filter;

            // Create 3 oscillators for the chord
            const config = MOOD_CONFIGS[mood];
            const freqs = [config.baseFreq, config.secondFreq, config.thirdFreq];
            const gains = [1.0, 0.6, 0.3];

            const oscGains: GainNode[] = [];
            oscsRef.current = freqs.map((freq, i) => {
                const osc = ctx.createOscillator();
                const oscGain = ctx.createGain();
                osc.type = config.waveform;
                osc.frequency.value = freq;
                oscGain.gain.value = config.gain * gains[i];
                osc.connect(oscGain);
                oscGain.connect(filter);
                osc.start();
                oscGains.push(oscGain);
                return osc;
            });
            oscGainsRef.current = oscGains;

            // LFO for gentle volume modulation
            const lfo = ctx.createOscillator();
            const lfoGain = ctx.createGain();
            lfo.frequency.value = config.lfoRate;
            lfo.type = 'sine';
            lfoGain.gain.value = 0.02;
            lfo.connect(lfoGain);
            lfoGain.connect(masterGain.gain);
            lfo.start();
            lfoRef.current = lfo;

            isInitRef.current = true;

            // Resume context (required for autoplay policy)
            ctx.resume().then(() => {
                // Fade in over 2 seconds
                masterGain.gain.linearRampToValueAtTime(config.gain, ctx.currentTime + 2);
            });

            console.log('[AmbientMusic] Initialized with mood:', mood);
        } catch (err) {
            console.error('[AmbientMusic] Failed to initialize:', err);
        }
    }, []);

    // Smoothly transition to new mood
    const changeMood = useCallback((mood: Mood) => {
        const ctx = ctxRef.current;
        if (!ctx || !isInitRef.current) return;

        const config = MOOD_CONFIGS[mood];
        const now = ctx.currentTime;
        const fadeTime = 3;

        // Transition oscillator frequencies and waveforms
        const freqs = [config.baseFreq, config.secondFreq, config.thirdFreq];
        const gains = [1.0, 0.6, 0.3];
        oscsRef.current.forEach((osc, i) => {
            if (freqs[i]) {
                osc.frequency.linearRampToValueAtTime(freqs[i], now + fadeTime);
                osc.type = config.waveform;
            }
        });
        oscGainsRef.current.forEach((g, i) => {
            g.gain.linearRampToValueAtTime(config.gain * gains[i], now + fadeTime);
        });

        // Transition filter
        if (filterRef.current) {
            filterRef.current.frequency.linearRampToValueAtTime(config.filterFreq, now + fadeTime);
        }

        // Transition LFO rate
        if (lfoRef.current) {
            lfoRef.current.frequency.linearRampToValueAtTime(config.lfoRate, now + fadeTime);
        }

        // Update master gain for mood-specific volume
        if (masterGainRef.current) {
            masterGainRef.current.gain.linearRampToValueAtTime(config.gain, now + fadeTime);
        }

        console.log('[AmbientMusic] Mood changed to:', mood);
    }, []);

    // Toggle music on/off
    const toggleMusic = useCallback(() => {
        setIsMusicMuted(prev => {
            const willBeMuted = !prev;
            if (willBeMuted) {
                // Fade out
                const ctx = ctxRef.current;
                if (ctx && masterGainRef.current) {
                    masterGainRef.current.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.5);
                }
            } else {
                // Initialize if not done yet
                if (!isInitRef.current) {
                    initAudio(currentMood);
                } else {
                    // Resume and fade in
                    ctxRef.current?.resume();
                    const ctx = ctxRef.current;
                    const config = MOOD_CONFIGS[currentMood];
                    if (ctx && masterGainRef.current) {
                        masterGainRef.current.gain.linearRampToValueAtTime(config.gain, ctx.currentTime + 1);
                    }
                }
            }
            return willBeMuted;
        });
    }, [initAudio, currentMood]);

    const currentMoodRef = useRef<Mood>('neutral');
    useEffect(() => {
        currentMoodRef.current = currentMood;
    }, [currentMood]);

    // Track user interaction for autoplay policy
    useEffect(() => {
        const handler = () => {
            if (!hasUserInteracted.current) {
                hasUserInteracted.current = true;
                if (!isMusicMuted && !isInitRef.current) {
                    initAudio(currentMoodRef.current);
                } else if (isInitRef.current) {
                    ctxRef.current?.resume();
                }
            }
            // Remove listener after first interaction
            window.removeEventListener('click', handler);
            window.removeEventListener('keydown', handler);
        };
        window.addEventListener('click', handler);
        window.addEventListener('keydown', handler);
        return () => {
            window.removeEventListener('click', handler);
            window.removeEventListener('keydown', handler);
        };
    }, [isMusicMuted, initAudio]);

    // React to mood changes
    useEffect(() => {
        if (isMusicMuted) return;

        if (isInitRef.current) {
            changeMood(currentMood);
        }
    }, [currentMood, isMusicMuted, changeMood]);

    // Cleanup
    useEffect(() => {
        return () => {
            oscsRef.current.forEach(osc => {
                try { osc.stop(); } catch (e) { }
            });
            try { lfoRef.current?.stop(); } catch (e) { }
            try { ctxRef.current?.close(); } catch (e) { }
        };
    }, []);

    return {
        isMusicMuted,
        toggleMusic,
        setMood: (mood: string) => {
            const validMood = (mood in MOOD_CONFIGS ? mood : 'neutral') as Mood;
            setCurrentMood(validMood);
        },
        currentMood,
    };
}
