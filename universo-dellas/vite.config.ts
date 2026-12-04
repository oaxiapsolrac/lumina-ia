import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Porta 5175 para rodar ao lado da Lumina (novodesign, porta 5173) durante o desenvolvimento
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: { port: 5175 }
});
