import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
    plugins: [react()],
    server: {
        // Écoute hors du conteneur
        host: true,
        port: 5174,
        strictPort: true,
        // Les événements de fichiers de Windows n'arrivent pas dans le conteneur
        watch: {
            usePolling: true,
            interval: 300,
        },
        // Le navigateur reste sur un seul port : pas de CORS
        proxy: {
            '/api': 'http://php:80',
        },
    },
});
