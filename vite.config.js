import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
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
