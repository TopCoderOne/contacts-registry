import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins:[react() as any],
  server: {
    port: 5173,
    proxy: {
      '/api':'http://localhost:3001'
    }},
    test: {
      environment:'jsdom'
    }
  }
);
