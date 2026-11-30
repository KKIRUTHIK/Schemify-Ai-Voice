import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
import { speechMiddlewarePlugin } from './server/speechPlugin';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    plugins: [
      react(),
      speechMiddlewarePlugin({
        AZURE_SPEECH_KEY: env.AZURE_SPEECH_KEY || process.env.AZURE_SPEECH_KEY,
        AZURE_SPEECH_REGION: env.AZURE_SPEECH_REGION || process.env.AZURE_SPEECH_REGION,
        GOOGLE_SPEECH_API_KEY: env.GOOGLE_SPEECH_API_KEY || process.env.GOOGLE_SPEECH_API_KEY,
      }),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    optimizeDeps: {
      exclude: ['lucide-react'],
    },
  };
});
