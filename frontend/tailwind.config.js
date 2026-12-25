
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        midnight: {
          950: '#100709',
          900: '#1C0D12',
          800: '#271017',
          700: '#351018',
          600: '#64232E',
        },
        cine: {
          gold: '#C43B4D',
          silver: '#E5DADD',
          red: '#D94A5B',
          violet: '#9B668A',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['"Bebas Neue"', '"Arial Narrow"', 'sans-serif'],
        lux: ['"Playfair Display"', 'serif'],
      },
      boxShadow: {
        glow: '0 0 40px -8px rgba(196, 59, 77, 0.45)',
        'glow-soft': '0 0 24px -8px rgba(196, 59, 77, 0.25)',
        'glow-violet': '0 0 40px -8px rgba(155, 102, 138, 0.35)',
        deep: '0 24px 60px -20px rgba(0, 0, 0, 0.8)',
        'poster-glow': '0 30px 80px -24px rgba(196, 59, 77, 0.35)',
      },
      backgroundImage: {
        'cinema-gradient':
          'radial-gradient(1200px 500px at 50% -10%, rgba(100,35,46,0.55), transparent 60%), linear-gradient(160deg, #1C0D12 0%, #100709 45%, #271017 100%)',
      },
      animation: {
        'spin-slow': 'spin 6s linear infinite',
        float: 'float 6s ease-in-out infinite',
        'float-slow': 'float 9s ease-in-out infinite',
        'glow-pulse': 'glowPulse 3s ease-in-out infinite',
        shimmer: 'shimmer 1.6s linear infinite',
        marquee: 'marquee 40s linear infinite',
        twinkle: 'twinkle 4s ease-in-out infinite',
        'grain-shift': 'grainShift 0.9s steps(10) infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-18px)' },
        },
        glowPulse: {
          '0%, 100%': { opacity: '0.4' },
          '50%': { opacity: '0.9' },
        },
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        twinkle: {
          '0%, 100%': { opacity: '0.15' },
          '50%': { opacity: '0.9' },
        },
        grainShift: {
          '0%': { transform: 'translate(0, 0)' },
          '25%': { transform: 'translate(-2%, 3%)' },
          '50%': { transform: 'translate(3%, -2%)' },
          '75%': { transform: 'translate(-3%, 1%)' },
          '100%': { transform: 'translate(2%, 2%)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-400px 0' },
          '100%': { backgroundPosition: '400px 0' },
        },
      },
    },
  },
  plugins: [],
};
