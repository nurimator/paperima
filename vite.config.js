import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'
import { readFileSync } from 'node:fs'

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url)))

export default defineConfig({
    base: './',
    define: {
        __APP_VERSION__: JSON.stringify(pkg.version),
    },
    preview: {
        port: 3000,
        host: true,
    },
    server: {
        port: 3000,
        host: true,
    },
    plugins: [
        VitePWA({
            registerType: 'autoUpdate',
            filename: 'service-worker.js',
            workbox: {
                globPatterns: ['**/*.{js,css,html,ico,png,svg,webp,ttf}'],
                cleanupOutdatedCaches: true,
            },
            manifest: {
                name: "Paperima",
                short_name: "Paperima",
                start_url: "./index.html",
                scope: "./",
                display: "standalone",
                background_color: "#0f172a",
                theme_color: "#283649",
                description: "Paperize your Images",
                icons: [
                    {
                        "src": "assets/icon/web-app-manifest-192x192.png",
                        "sizes": "192x192",
                        "type": "image/png",
                        "purpose": "maskable"
                    },
                    {
                        "src": "assets/icon/web-app-manifest-512x512.png",
                        "sizes": "512x512",
                        "type": "image/png",
                        "purpose": "maskable"
                    },
                    {
                        "src": "assets/icon/web-app-manifest-any.png",
                        "sizes": "512x512",
                        "type": "image/png",
                        "purpose": "any"
                    }
                ]
            }
        })
    ]
})
