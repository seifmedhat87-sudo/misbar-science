import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{ts,tsx,mdx}',
    './components/**/*.{ts,tsx}',
    './content/**/*.mdx',
    './lib/**/*.{ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        background: 'var(--background)',
        foreground: 'var(--foreground)',
        card: 'var(--card)',
        'card-2': 'var(--card-2)',
        muted: 'var(--muted)',
        'muted-foreground': 'var(--muted-foreground)',
        border: 'var(--border)',
        'border-strong': 'var(--border-strong)',
        primary: 'var(--primary)',
        'primary-foreground': 'var(--primary-foreground)',
        'primary-soft': 'var(--primary-soft)',
        accent: 'var(--accent)',
        'accent-soft': 'var(--accent-soft)',
        gold: 'var(--gold)',
        ok: 'var(--ok)',
        err: 'var(--err)',
        ink: 'var(--foreground)',
      },
      fontFamily: {
        sans: ['var(--font-sans)'],
        display: ['var(--font-display)'],
      },
      borderRadius: {
        xl: 'calc(var(--radius) - 4px)',
        '2xl': 'var(--radius)',
        '3xl': 'calc(var(--radius) + 8px)',
      },
      boxShadow: {
        card: '0 1px 2px rgba(16,28,27,0.04), 0 12px 28px -18px rgba(16,28,27,0.18)',
        lift: '0 2px 4px rgba(16,28,27,0.05), 0 24px 48px -24px rgba(16,28,27,0.24)',
        inset: 'inset 0 1px 0 rgba(255,255,255,0.6)',
      },
      maxWidth: { page: '1120px' },
      keyframes: {
        'fade-up': { from: { opacity: '0', transform: 'translateY(10px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        'draw-in': { from: { strokeDashoffset: 'var(--dash, 1200)' }, to: { strokeDashoffset: '0' } },
        'wipe': { from: { clipPath: 'inset(0 100% 0 0)' }, to: { clipPath: 'inset(0 0 0 0)' } },
      },
      animation: {
        'fade-up': 'fade-up 0.5s cubic-bezier(0.22,1,0.36,1) both',
        'draw-in': 'draw-in 0.9s cubic-bezier(0.33,1,0.68,1) both',
      },
    },
  },
  plugins: [require('tailwindcss-rtl')],
}
export default config
