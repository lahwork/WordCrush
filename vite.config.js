import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Serve assets relative to project root
  publicDir: 'public',
  server: { port: 5173 },
});
