import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  server: { host: 'localhost', port: 5173 },
  build: { target: 'es2020', rollupOptions: { input: { app: resolve(import.meta.dirname, 'index.html'), iosMicrophoneDiagnostics: resolve(import.meta.dirname, 'diagnostics/ios-microphone.html') } } }
});
