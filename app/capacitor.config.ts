import type { CapacitorConfig } from '@capacitor/cli'

const liveReload = process.env.CAPACITOR_LIVE_RELOAD === 'true'

const config: CapacitorConfig = {
  appId: 'com.settedev.appenem',
  appName: 'App ENEM',
  webDir: 'dist',
  plugins: {
    SystemBars: {
      insetsHandling: 'css',
      initialViewportFitValueHint: 'cover',
      style: 'LIGHT',
    },
  },
  ...(liveReload
    ? {
        server: {
          url: 'http://127.0.0.1:5173',
          cleartext: true,
        },
      }
    : {}),
}

export default config
