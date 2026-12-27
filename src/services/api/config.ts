// Local Android emulator endpoint. For a physical phone, use the development
// computer's private LAN IPv4 address. Release builds use the deployed Render API.
//export const API_BASE_URL = __DEV__
//  ? 'http://192.168.1.13:4000'
//  : 'https://proxiride-api-ceg7.onrender.com';

export const API_BASE_URL = __DEV__
  ? 'http://192.168.1.13:4000'
  : 'https://proxiride-api-ceg7.onrender.com';
