import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode, isSsrBuild }) => {
    const env = loadEnv(mode, process.cwd(), '');
    if (mode === 'development' && !env.WEBSITE_SERVICE_KEY) {
        console.warn('WEBSITE_SERVICE_KEY is not set; the dev proxy will forward requests without an X-Service-Key');
    }
    return {
        plugins: [react()],
        server: {
            port: 3000,
            proxy: {
                '/api/v1/arceus': {
                    target: env.VITE_DEV_PROXY_TARGET || 'https://dev.api.fakecollegefootball.com',
                    changeOrigin: true,
                    headers: { 'X-Service-Key': env.WEBSITE_SERVICE_KEY || '' },
                },
            },
        },
        build: {
            target: ['chrome87', 'edge88', 'firefox78', 'safari14'],
            outDir: 'build',
            rollupOptions: isSsrBuild
                ? {}
                : {
                      output: {
                          manualChunks: {
                              vendor: ['react', 'react-dom', 'react-router-dom'],
                              mui: ['@mui/material', '@mui/icons-material', '@emotion/react', '@emotion/styled'],
                              charts: ['recharts'],
                          },
                      },
                  },
        },
        ssr: {
            noExternal: true,
        },
    };
});
