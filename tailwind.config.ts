import type { Config } from 'tailwindcss'

const config = {
  theme: {
    extend: {
      colors: {
        canvas: '#0a0a0f',
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(99, 102, 241, 0.25), 0 12px 30px rgba(15, 23, 42, 0.45)',
      },
    },
  },
} satisfies Config

export default config
