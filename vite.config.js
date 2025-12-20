import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { join } from 'path'

export default defineConfig({
    plugins: [
        react(),
        tailwindcss(),
    ],
    root: join(__dirname, 'src/renderer'),
    base: './',
    build: {
        outDir: join(__dirname, 'dist/renderer'),
        emptyOutDir: true,
    },
    server: {
        port: 3000,
    }
})
