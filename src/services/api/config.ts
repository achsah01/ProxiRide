import { TurboModuleRegistry, type TurboModule } from 'react-native';

// In development the API runs on the same computer as Metro, so reuse the host
// the app loaded its code from. That works on the emulator (10.0.2.2), on a
// phone over Wi-Fi (the computer's LAN IP) and over USB (localhost, after
// `adb reverse tcp:4000 tcp:4000`).
const FALLBACK_HOST = '192.168.1.13';

interface SourceCode extends TurboModule {
  getConstants(): { scriptURL?: string | null };
}

const devHost = () => {
  try {
    const source = TurboModuleRegistry.get<SourceCode>('SourceCode');
    const url = source?.getConstants().scriptURL;
    return url?.match(/^https?:\/\/([^/:]+)/)?.[1] ?? FALLBACK_HOST;
  } catch {
    return FALLBACK_HOST;
  }
};

export const API_BASE_URL = __DEV__
  ? `http://${devHost()}:4000`
  : 'https://proxiride-api-ceg7.onrender.com';
