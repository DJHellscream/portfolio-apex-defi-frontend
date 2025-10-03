import react from '@vitejs/plugin-react-swc';
import sitemap from 'vite-plugin-sitemap';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import * as path from 'path';

export default defineConfig({
  plugins: [
    react(),
    sitemap({
      hostname: 'https://apexdefi.xyz',
      generateRobotsTxt: true,
      exclude: ['/throne/'],
      robots: [
        {
          userAgent: '*',
          allow: ['/', '/burst', '/factory/', '/trade/', '/earn/', '/locker/'],
          disallow: ['/throne/', '/dashboard/'],
        },
      ],
    }),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        maximumFileSizeToCacheInBytes: 5000000, // 5MB
        globIgnores: ['**/apex-wrapper.js'],
      },
      manifest: {
        name: 'Apex DeFi',
        short_name: 'Apex',
        description:
          'APEX is your all-in-one DeFi solution offering a suite of decentralized finance tools and services. Discover the power of the first #ERC314 platform.',
        start_url: '/',
        display_override: ['fullscreen', 'minimal-ui'],
        display: 'standalone',
        scope: '/',
        background_color: '#000000',
        theme_color: '#000000',
        icons: [
          {
            src: '/icons/web-app-manifest-192x192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: '/icons/web-app-manifest-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
        screenshots: [
          {
            src: '/screenshots/desktop.png',
            sizes: '1254x913',
            type: 'image/png',
            form_factor: 'wide',
          },
          {
            src: '/screenshots/mobile.png',
            sizes: '425x769',
            type: 'image/png',
          },
        ],
      },
    }),
  ],
  server: {
    proxy: {
      '/bursts': {
        target: 'https://api.apexdefi.xyz',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/bursts/, '/bursts'),
        secure: true,
      },
      '/comments': {
        target: 'https://api.apexdefi.xyz',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/comments/, '/comments'),
        secure: true,
      },
      '/vault': {
        target: 'https://api.apexdefi.xyz',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/comments/, '/vault'),
        secure: true,
      },
    },
    // proxy: {
    //   // Proxy all requests starting with /bursts to your backend
    //   '/bursts': {
    //     target: 'http://localhost:3000', // The backend server
    //     changeOrigin: true, // Ensures the origin of the host header matches the target URL
    //     rewrite: (path) => path.replace(/^\/bursts/, '/bursts'), // Optional but good practice
    //   },
    //   // Proxy all requests starting with /bursts to your backend
    //   '/comments': {
    //     target: 'http://localhost:3000', // The backend server
    //     changeOrigin: true, // Ensures the origin of the host header matches the target URL
    //     rewrite: (path) => path.replace(/^\/comments/, '/comments'), // Optional but good practice
    //     secure: true,
    //   },
    // },
  },
  build: {
    target: 'es2020',
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
});
