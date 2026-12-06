import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // « npm run preview » répond comme Vercel : CORS ouvert à tous, sans « Vary: Origin ».
  // Avec cet en-tête, le service worker ne retrouvait pas hors ligne les fichiers mis
  // en cache à l'installation (la Carte, chargée à la demande, plantait).
  preview: { cors: { origin: '*' } },
  build: {
    rolldownOptions: {
      output: {
        // Bibliothèques (React, Supabase) dans leur propre fichier : il ne change
        // pas d'un déploiement à l'autre et reste en cache dans le navigateur.
        codeSplitting: { groups: [{ name: 'libs', test: /node_modules/ }] },
      },
    },
  },
})
