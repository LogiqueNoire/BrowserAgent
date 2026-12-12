import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig({
  root: projectRoot,
  build: {
    outDir: resolve(projectRoot, 'dist'),
    emptyOutDir: false,
    rollupOptions: {
      input: resolve(projectRoot, 'content/index.ts'),
      output: {
        format: 'iife',
        entryFileNames: 'content/index.js'
      }
    }
  }
});
