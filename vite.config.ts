import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { onlineStore } from '@profitstudio/online-store-engine/vite';

// The website's address and its shop come from .env.production, which setup writes.
export default defineConfig({ plugins: [react(), onlineStore()] });
