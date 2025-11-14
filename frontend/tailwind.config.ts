import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        pontemesto: {
          primary: '#1f6feb',
          secondary: '#14213d',
          accent: '#fca311',
          dark: '#0d1117',
          light: '#f1f5f9',
        },
      },
    },
  },
  plugins: [],
};

export default config;

