import preact from '@preact/preset-vite';
import { defineConfig } from 'vite';
import motionCanvas from '@motion-canvas/vite-plugin';
import ffmpeg from '@motion-canvas/ffmpeg/server';

/**
 * Motion Canvas editor + exporter host.
 *
 * The Next.js render pipeline (M3) drives this server to render MP4s:
 *   1. Scene compiler writes src/scenes/generated/*.tsx
 *   2. project.ts imports them
 *   3. The editor's exporter (FFmpegExporterServer via `ffmpeg()`) renders
 *
 * Verified against the official @motion-canvas/template v3.17.2.
 */
export default defineConfig({
  plugins: [
    preact({
      include: [/packages\/ui\/src\/(.*)\.tsx?$/, /packages\/2d\/src\/editor\/(.*)\.tsx?$/],
    }),
    motionCanvas({ outputPath: '../output' }),
    ffmpeg(),
  ],
  build: {
    minify: false,
    rollupOptions: {
      output: { entryFileNames: '[name].js' },
    },
  },
});
