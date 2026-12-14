import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { pdfReaderAssets } from './tools/pdfReaderAssets';

export default defineConfig({
  server: {
    port: 3000,
    host: '0.0.0.0',
  },
  plugins: [react(), pdfReaderAssets()],
  // SECURITY: never `define` server secrets (e.g. GROQ_API_KEY) here.
  // Anything injected via define is baked into the public browser bundle.
  // AI provider keys must stay server-side only (api/chat.ts reads them
  // from process.env at runtime).
  resolve: {
    alias: {
      '@': path.resolve(__dirname, '.'),
    }
  }
});
