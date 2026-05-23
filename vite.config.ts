import { defineConfig } from 'vite';
import { financeApiPlugin } from './src/server/financeApiPlugin';

export default defineConfig({
  root: __dirname,
  plugins: [financeApiPlugin()],
  server: {
    port: 3100,
    strictPort: false,
  },
  preview: {
    port: 4100,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
});
