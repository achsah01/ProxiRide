// Local Android emulator endpoint. For a physical phone, use the development
// computer's private LAN IPv4 address. Release builds use the deployed Render API.
//export const API_BASE_URL = __DEV__
//  ? 'http://10.0.2.2:4000'
//  : 'https://proxiride-api-ceg7.onrender.com';

export const API_BASE_URL = __DEV__
  ? 'http://127.0.0.1:4000'
  : 'https://proxiride-api-ceg7.onrender.com';
