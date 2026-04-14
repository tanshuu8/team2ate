/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // ─── Strict Design System Tokens ───
        primary: '#3B82F6',
        secondary: '#60A5FA',
        accent: {
          green: '#22C55E',
          orange: '#F59E0B',
          purple: '#8B5CF6',
        },
        text: {
          primary: '#1E293B',
          secondary: '#64748B',
          muted: '#94A3B8',
        },
        brand: {
          main: '#f8fbff',
          bg: '#e6f0ff',
          primary: '#3B82F6',
          secondary: '#60A5FA',
          text: '#1E293B',
          muted: '#64748B',
        },
        glass: {
          bg: 'rgba(255, 255, 255, 0.25)',
          border: 'rgba(255, 255, 255, 0.20)',
          highlight: 'rgba(255, 255, 255, 0.10)',
        },
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
        '4xl': '2rem',
        '5xl': '3rem',
        'pill': '9999px',
      },
      boxShadow: {
        'glass': 'inset 0 1px 1px rgba(255,255,255,0.8), 0 20px 45px rgba(15,23,42,0.08)',
        'glass-hover': 'inset 0 1px 1px rgba(255,255,255,0.8), 0 25px 55px rgba(15,23,42,0.12)',
        'btn-primary': '0 8px 24px -4px rgba(59,130,246,0.4), inset 0 1px 0 rgba(255,255,255,0.3)',
        'btn-primary-hover': '0 12px 32px -4px rgba(59,130,246,0.55), inset 0 1px 0 rgba(255,255,255,0.3), 0 0 20px rgba(59,130,246,0.2)',
        'premium': '0 40px 100px -20px rgba(15,23,42,0.15)',
      },
      backgroundImage: {
        'app-gradient': 'linear-gradient(135deg, #e6f0ff, #f8fbff)',
        'btn-gradient': 'linear-gradient(135deg, #3B82F6, #60A5FA)',
        'btn-gradient-hover': 'linear-gradient(135deg, #2563EB, #3B82F6)',
        'hero-gradient': 'linear-gradient(135deg, #3B82F6, #8B5CF6)',
        'glass-sheen': 'linear-gradient(120deg, transparent 30%, rgba(255,255,255,0.3), transparent 70%)',
      },
      transitionTimingFunction: {
        'smooth': 'cubic-bezier(0.4, 0, 0.2, 1)',
        'ios': 'cubic-bezier(0.16, 1, 0.3, 1)',
        'spring': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        floatIdle: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        expandIn: {
          '0%': { opacity: '0', transform: 'scale(0.96) translateY(10px)' },
          '100%': { opacity: '1', transform: 'scale(1) translateY(0)' },
        },
        shimmer: {
          '0%': { transform: 'translateX(-100%)' },
          '100%': { transform: 'translateX(100%)' },
        },
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        landingGlow: {
          'from': { transform: 'translateY(0)' },
          'to': { transform: 'translateY(-40px)' },
        },
        blob: {
          "0%": { transform: "translate(0px, 0px) scale(1)" },
          "33%": { transform: "translate(30px, -50px) scale(1.1)" },
          "66%": { transform: "translate(-20px, 20px) scale(0.9)" },
          "100%": { transform: "translate(0px, 0px) scale(1)" }
        }
      },
      animation: {
        'float-slow': 'floatIdle 6s ease-in-out infinite',
        'expand': 'expandIn 0.5s cubic-bezier(0.16,1,0.3,1)',
        'shimmer': 'shimmer 2s infinite',
        'fade-in-up': 'fadeInUp 0.35s ease forwards',
        'landing-glow': 'landingGlow 18s ease-in-out infinite alternate',
        'blob': 'blob 7s infinite',
      },
      backdropBlur: {
        xs: '2px',
        '2xl': '40px',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
      },
    },
  },
  plugins: [],
}