/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: '#0f172e',
          900: '#1a2550',
          800: '#1e2d4d',
          700: '#2a3f66',
          600: '#3d5a85',
          500: '#5a7db8',
        },
        cream: {
          50:  '#ffffff',
          100: '#f5f5f5',
          200: '#e8e8e8',
          300: '#d0d0d0',
          400: '#b8b8b8',
          500: '#a0a0a0',
          600: '#888888',
        },
        amber: {
          400: '#e6b87a',
          500: '#d9a563',
          600: '#c9956a',
          700: '#b8834f',
          book: '#c9956a',
          warm: '#d9a563',
          light: '#e6b87a',
        },
        sage: {
          500: '#a8d5ba',
          600: '#85bfa0',
        },
        rose: {
          book: '#ff6b9d',
        }
      },
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body:    ['"Crimson Pro"', 'Georgia', 'serif'],
        sans:    ['"DM Sans"', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'monospace'],
      },
      backgroundImage: {
        'paper': "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E\")",
      },
      animation: {
        'fade-up':    'fadeUp 0.6s ease-out forwards',
        'fade-in':    'fadeIn 0.4s ease-out forwards',
        'slide-right':'slideRight 0.5s ease-out forwards',
        'scale-in':   'scaleIn 0.3s ease-out forwards',
        'shimmer':    'shimmer 2s infinite',
        'float':      'float 4s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 2s ease-in-out infinite',
        'spin-slow':  'spin 8s linear infinite',
      },
      keyframes: {
        fadeUp:    { '0%': { opacity: 0, transform: 'translateY(20px)' }, '100%': { opacity: 1, transform: 'translateY(0)' } },
        fadeIn:    { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideRight:{ '0%': { opacity: 0, transform: 'translateX(-20px)' }, '100%': { opacity: 1, transform: 'translateX(0)' } },
        scaleIn:   { '0%': { opacity: 0, transform: 'scale(0.95)' }, '100%': { opacity: 1, transform: 'scale(1)' } },
        shimmer:   { '0%': { backgroundPosition: '-200% 0' }, '100%': { backgroundPosition: '200% 0' } },
        float:     { '0%, 100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-10px)' } },
        pulseSoft: { '0%, 100%': { opacity: 1 }, '50%': { opacity: 0.7 } },
      },
      boxShadow: {
        'book':   '0 20px 60px -10px rgba(0,0,0,0.5), 0 4px 20px -4px rgba(0,0,0,0.3)',
        'card':   '0 4px 24px rgba(0,0,0,0.25)',
        'glow':   '0 0 30px rgba(200,164,90,0.2)',
        'glow-lg':'0 0 60px rgba(200,164,90,0.15)',
        'inner-t':'inset 0 1px 0 rgba(255,255,255,0.08)',
      },
      backdropBlur: { xs: '2px' },
    },
  },
  plugins: [],
}
