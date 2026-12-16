// Local Android emulator endpoint. For a physical phone, use the development
// computer's private LAN IPv4 address. Before a production build, replace this
// with the HTTPS API domain assigned by your hosting provider.
export const API_BASE_URL = __DEV__
  ? 'http://10.0.2.2:4000'
  : 'https://REPLACE_WITH_PRODUCTION_API_DOMAIN';
