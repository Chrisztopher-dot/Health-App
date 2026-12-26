import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import basicSsl from '@vitejs/plugin-basic-ssl';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const useHttps = env.VITE_HTTPS === 'true';
  return {
    plugins: useHttps ? [react(), basicSsl()] : [react()],
    build: {
      chunkSizeWarningLimit: 600,
      rollupOptions: {
        output: {
          codeSplitting: {
            groups: [
              { name: 'vendor-charts', test: /node_modules[\\/]recharts/ },
              { name: 'vendor-icons', test: /node_modules[\\/]lucide-react/ },
              { name: 'global-happenings-data', test: /src[\\/]data[\\/]globalHappenings\.ts$/ },
            ],
          },
        },
      },
    },
    server: {
      host: true,
      port: 5173,
      open: false,
      proxy: {
        '/api': {
          target: 'http://localhost:3005',
          changeOrigin: true,
          secure: false,
        },
      },
    },
  };
});
