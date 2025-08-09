// SAGE Designs Favicon Configuration
// Add this to your app/layout.tsx or next.config.js

export const faviconConfig = {
  icons: {
    icon: [
      { url: '/favicon-16x16.png', sizes: '16x16', type: 'image/png' },
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
    ],
    apple: [
      { url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
    other: [
      { url: '/android-chrome-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/android-chrome-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
  },
  manifest: '/site.webmanifest',
};

// Web App Manifest for SAGE Designs
export const webManifest = {
  name: 'SAGE Designs',
  short_name: 'SAGE',
  description: 'AI-powered workspace assistant and design platform',
  start_url: '/',
  display: 'standalone',
  background_color: '#0a0a0a',
  theme_color: '#3b82f6',
  icons: [
    {
      src: '/android-chrome-192x192.png',
      sizes: '192x192',
      type: 'image/png'
    },
    {
      src: '/android-chrome-512x512.png',
      sizes: '512x512',
      type: 'image/png'
    }
  ]
};