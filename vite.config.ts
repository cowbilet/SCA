import { URL, fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { devtools } from '@tanstack/devtools-vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import viteTsConfigPaths from 'vite-tsconfig-paths'

import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'

const config = defineConfig({
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./src', import.meta.url)),
        },
    },
    plugins: [
        // this is the plugin that enables path aliases
        devtools(),
        tanstackStart(),
        tailwindcss(),
        // We can comment this out to get rid of the TypeError: Cannot read properties of undefined (reading 'method')

        nitro(),
        viteReact(),
        viteTsConfigPaths({
            projects: ['./tsconfig.json'],
        }),
    ],
    server: {
        host: true,
        watch: {
            usePolling: true,
            // Polling checks every file, and .pnpm-store alone has 40,000
            ignored: [
                '**/.pnpm-store/**',
                '**/.output/**',
                '**/dist/**',
                '**/.nitro/**',
                '**/.tanstack/**',
            ],
        },
    },
})

export default config
