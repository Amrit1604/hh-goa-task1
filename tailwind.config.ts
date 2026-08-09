import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}', './lib/**/*.{ts,tsx}'],
  theme: {
    extend: {
      boxShadow: {
        glow: '0 0 30px rgba(232, 23, 125, 0.35), 0 0 70px rgba(242, 194, 48, 0.12)'
      },
      backgroundImage: {
        'goa-grid': 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)'
      }
    }
  },
  plugins: []
};

export default config;
