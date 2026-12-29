import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'app.vexel.editor',
  appName: 'Vexel',
  webDir: '.',
  backgroundColor: '#070b14',
  android: { allowMixedContent: false },
  server: { androidScheme: 'https' }
};

export default config;
