// Android emulator uses 10.0.2.2 to reach the backend on the development computer.
// For a physical Android phone, replace this with the computer's private LAN IPv4
// address (both devices must be on the same trusted Wi-Fi network).
// Do not expose the backend or API key to the public internet.
export const API_BASE_URL = 'http://10.0.2.2:4000';
