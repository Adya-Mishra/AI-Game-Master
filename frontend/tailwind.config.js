/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        parchment: '#f5e6c8',
        'parchment-dark': '#e8d4a8',
        ink: '#1a1208',
        'ink-light': '#2d2010',
        'ink-mid': '#231a0e',
        blood: '#8b0000',
        'blood-light': '#c41c1c',
        gold: '#c9962a',
        'gold-light': '#e8b84b',
        'gold-dim': '#8a6a1e',
        stone: '#2a2218',
        'stone-mid': '#3d3428',
        'stone-light': '#6b5d4f',
        mist: '#8a9ba8',
        ember: '#ff6b35',
        'ember-glow': '#ff944d',
        arcane: '#6b5ce7',
        'arcane-light': '#8b7cf7',
      },
      fontFamily: {
        display: ['Cinzel', 'Georgia', 'serif'],
        body: ['"Crimson Text"', 'Georgia', 'Cambria', 'serif'],
        serif: ['Georgia', 'Cambria', '"Times New Roman"', 'serif'],
        mono: ['"Courier New"', 'Courier', 'monospace'],
      },
      animation: {
        'fade-in': 'fadeIn 0.4s ease-in-out',
        'fade-in-slow': 'fadeIn 0.8s ease-in-out',
        'fade-out': 'fadeOut 1.5s ease-in-out forwards',
        'slide-up': 'slideUp 0.3s ease-out',
        'slide-up-slow': 'slideUp 0.6s ease-out',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'pulse-gold': 'pulseGold 2s ease-in-out infinite',
        'flicker': 'flicker 2s ease-in-out infinite',
        'cursor-blink': 'blink 1s step-end infinite',
        'shimmer': 'shimmer 2s ease-in-out infinite',
        'glow-pulse': 'glowPulse 2s ease-in-out infinite',
        'float': 'float 6s ease-in-out infinite',
        'ember-rise': 'emberRise 3s ease-out infinite',
        'crossfade': 'crossfade 0.8s ease-in-out',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        flicker: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.85' },
        },
        blink: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0' },
        },
        shimmer: {
          '0%, 100%': { backgroundPosition: '-200% center' },
          '50%': { backgroundPosition: '200% center' },
        },
        glowPulse: {
          '0%, 100%': { boxShadow: '0 0 15px rgba(201,150,42,0.15)' },
          '50%': { boxShadow: '0 0 30px rgba(201,150,42,0.3)' },
        },
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        emberRise: {
          '0%': { opacity: '1', transform: 'translateY(0) scale(1)' },
          '100%': { opacity: '0', transform: 'translateY(-40px) scale(0.3)' },
        },
        crossfade: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        fadeOut: {
          '0%': { opacity: '1' },
          '100%': { opacity: '0' },
        },
        pulseGold: {
          '0%, 100%': { borderColor: 'rgba(201,150,42,0.2)' },
          '50%': { borderColor: 'rgba(201,150,42,0.5)' },
        },
      },
      backdropBlur: {
        xs: '2px',
      },
    },
  },
  plugins: [],
};
