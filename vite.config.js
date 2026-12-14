import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';
import { nodePolyfills } from "vite-plugin-node-polyfills";

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
    // Only NODE_ENV goes into the bundle. Defining process.env as the whole build environment
    // published every variable of the machine that built it (CI runner details, local paths, and
    // any secret set there). The editor reads none of them; cassproject reads its own only on the
    // server.
    const env = { NODE_ENV: process.env.NODE_ENV || mode };
    return {
        define: {
            // cassproject depends on some globals
            global: 'window',
            'process.env': env
        },
        base: '',
        plugins: [vue(),
        nodePolyfills({
            include: ["buffer", "path", "process", "url", "util"],
            globals: {
                Buffer: true,
                path: true,
                process: true,
                url: true,
                util: true
            }
        })
        ],
        css: {
            preprocessorOptions: {
                scss: {
                    api: 'legacy',
                    silenceDeprecations: ['import'],
                    loadPaths: ['.']
                }
            }
        },
        build: {
            minify: true
        },
        resolve: {
            extensions: ['.mjs', '.js', '.ts', '.jsx', '.tsx', '.json', '.vue'],
            alias: [
                {
                    find: '@',
                    replacement: fileURLToPath(new URL('./src', import.meta.url))
                }
            ]
        },
        server: {
            port: 8082
        },
    }
});
