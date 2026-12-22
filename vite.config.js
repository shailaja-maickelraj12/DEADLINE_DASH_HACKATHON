import { defineConfig, loadEnv } from 'vite';
import { createChallengeMiddleware } from './src/ai/apiMiddleware.js';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const middleware = createChallengeMiddleware({
    apiKey: env.GEMINI_API_KEY || process.env.GEMINI_API_KEY || '',
    model: env.GEMINI_MODEL || process.env.GEMINI_MODEL || 'gemini-2.0-flash',
  });

  return {
    server: {
      port: 5173,
      open: false,
    },
    build: {
      chunkSizeWarningLimit: 900,
    },
    plugins: [
      {
        name: 'deadline-dash-gemini-api',
        configureServer(server) {
          server.middlewares.use(middleware);
        },
        configurePreviewServer(server) {
          server.middlewares.use(middleware);
        },
      },
    ],
  };
});
