import { defineConfig } from 'tsup'

export default defineConfig([
  {
    entry: ['src/index.ts'],
    format: ['cjs', 'esm'],
    dts: true,
    splitting: false,
    external: ['react', 'react-dom'],
    banner: {
      js: "'use client'"
    }
  },
  {
    entry: { 'server/index': 'src/server/index.ts' },
    format: ['cjs', 'esm'],
    dts: true,
    splitting: false,
    external: ['react', 'react-dom']
  }
])
