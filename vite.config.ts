import {defineConfig} from 'vitest/config';
import react from '@vitejs/plugin-react';
import {copyFileSync, readFileSync, readdirSync} from 'node:fs';
import {resolve} from 'node:path';

const data = resolve('data');
const publicDirectory = resolve('public');
const images = readdirSync(resolve(publicDirectory, 'images'), {recursive: true, withFileTypes: true})
    .filter((entry) => entry.isFile())
    .map((entry) => resolve(entry.parentPath, entry.name).slice(publicDirectory.length + 1).replaceAll('\\', '/'));

export default defineConfig({
    base: './',
    plugins: [
        react(),
        {
            name: 'copy-site-data',
            configureServer(server) {
                const dataFile = server.config.mode === 'stress' ? 'site.stress.json' : 'site.json';

                server.middlewares.use('/site.json', (_request, response) => {
                    response.setHeader('Content-Type', 'application/json');
                    response.setHeader('Cache-Control', 'no-store');
                    response.end(readFileSync(resolve(data, dataFile)));
                });
            },
            writeBundle({dir}) {
                copyFileSync(resolve(data, 'site.json'), resolve(dir ?? 'dist', 'site.json'));
            },
        }
    ],
    define: {__LOCAL_IMAGES__: JSON.stringify(images)},
    test: {
        include: ['src/**/*.test.ts'],
    },
});
