import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, path.resolve(__dirname, '..'), '');

  const frontendPort = env.FRONTEND_PORT;
  const backendPort = env.BACKEND_PORT;
  const frontendHost = env.FRONTEND_HOST;
  const backendHost = env.BACKEND_HOST;
  const apiProtocol = env.VITE_API_PROTOCOL || 'http';

  // MinIO configuration (optional for image storage)
  const minioEndpoint = env.VITE_MINIO_ENDPOINT;
  const minioBucket = env.VITE_MINIO_BUCKET;

  if (!frontendPort || !backendPort || !frontendHost || !backendHost) {
    throw new Error(
      'FRONTEND_PORT, BACKEND_PORT, FRONTEND_HOST, and BACKEND_HOST must be set in environment variables'
    );
  }

  return {
    plugins: [
      react(),
      ViteImageOptimizer({
        jpg: {
          quality: 80,
        },
        png: {
          quality: 80,
        },
        webp: {
          quality: 80,
        },
        avif: {
          quality: 50,
        },
      }),
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@components': path.resolve(__dirname, './src/components'),
        '@pages': path.resolve(__dirname, './src/pages'),
        '@services': path.resolve(__dirname, './src/services'),
        '@types': path.resolve(__dirname, './src/types'),
        '@router': path.resolve(__dirname, './src/router'),
        '@assets': path.resolve(__dirname, './src/assets'),
        '@utils': path.resolve(__dirname, './src/utils'),
        '@hooks': path.resolve(__dirname, './src/hooks'),
        '@contexts': path.resolve(__dirname, './src/contexts'),
        '@context': path.resolve(__dirname, './src/contexts'),
      },
    },
    server: {
      host: frontendHost,
      port: parseInt(frontendPort),
      proxy: {
        '/api': `${apiProtocol}://${backendHost}:${backendPort}`,
      },
      // SPA fallback - all routes fallback to index.html
      historyApiFallback: true,
    },
    define: {
      // Pass backend config to frontend
      'import.meta.env.VITE_BACKEND_HOST': JSON.stringify(backendHost),
      'import.meta.env.VITE_BACKEND_PORT': JSON.stringify(backendPort),
      // Pass MinIO config to frontend (optional)
      'import.meta.env.VITE_MINIO_ENDPOINT': JSON.stringify(
        minioEndpoint || ''
      ),
      'import.meta.env.VITE_MINIO_BUCKET': JSON.stringify(minioBucket || ''),
    },
    build: {
      // Optimize chunks for better code splitting
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom'],
            mui: ['@mui/material', '@mui/icons-material'],
            router: ['react-router-dom'],
          },
        },
      },
    },
  };
});
