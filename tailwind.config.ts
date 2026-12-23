import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        cricket: {
          green: '#16C653',
          emerald: '#22C55E',
          lime: '#65E614',
          yellow: '#FFC700',
          orange: '#FF5E14',
          blue: '#0066FF',
        },
        bubble: {
          bg: '#F4F7FC',
          surface: '#FFFFFF',
          soft: '#EFF3F9',
          ink: '#0F172A',
          muted: '#64748B',
          orange: '#FF5E14',
          blue: '#0066FF',
          green: '#16C653',
          lime: '#63E626',
          yellow: '#FFC700',
        },
      },
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'grid-fade':
          'linear-gradient(rgba(15,23,42,0.035) 1px,transparent 1px),linear-gradient(90deg,rgba(15,23,42,0.035) 1px,transparent 1px)',
        'pitch-lines':
          'repeating-linear-gradient(0deg,transparent,transparent 39px,rgba(22,198,83,0.05) 39px,rgba(22,198,83,0.05) 40px),repeating-linear-gradient(90deg,transparent,transparent 39px,rgba(0,102,255,0.04) 39px,rgba(0,102,255,0.04) 40px)',
      },
      animation: {
        'fade-in': 'fadeIn 0.45s cubic-bezier(0.16,1,0.3,1)',
        'slide-up': 'slideUp 0.35s cubic-bezier(0.16,1,0.3,1)',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'float': 'float 5.5s ease-in-out infinite',
        'gradient': 'gradientShift 8s ease infinite',
        'shimmer': 'shimmer 1.4s ease infinite',
        'aurora': 'aurora 18s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(18px) scale(0.97)' },
          '100%': { opacity: '1', transform: 'translateY(0) scale(1)' },
        },
        float: {
          '0%,100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-7px)' },
        },
        gradientShift: {
          '0%,100%': { backgroundPosition: '0% 50%' },
          '50%': { backgroundPosition: '100% 50%' },
        },
        shimmer: {
          '0%': { backgroundPosition: '100% 0' },
          '100%': { backgroundPosition: '-100% 0' },
        },
        aurora: {
          '0%,100%': { transform: 'translate(0,0) rotate(0deg)' },
          '33%': { transform: 'translate(2%,-2%) rotate(1.5deg)' },
          '66%': { transform: 'translate(-2%,1.5%) rotate(-1.5deg)' },
        },
      },
      boxShadow: {
        'card': '0 12px 34px -14px rgba(15,23,42,0.10), 0 0 0 1px rgba(15,23,42,0.05)',
        'bubble-orange': '0 14px 30px -10px rgba(255,94,20,0.45)',
        'bubble-blue': '0 14px 30px -10px rgba(0,102,255,0.42)',
        'bubble-green': '0 14px 30px -10px rgba(22,198,83,0.42)',
        'bubble-yellow': '0 14px 30px -10px rgba(255,199,0,0.45)',
      },
    },
  },
  plugins: [],
}
export default config
