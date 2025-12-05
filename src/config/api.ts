// API Configuration
export const API_CONFIG = {
  IPO_API_KEY: import.meta.env.VITE_IPO_API_KEY || '',
  IPO_API_BASE_URL: import.meta.env.VITE_IPO_API_BASE_URL || 'https://api.ipoindia.com',
  // Add your API endpoints here
  ENDPOINTS: {
    GET_IPO_LIST: '/ipos',
    GET_IPO_DETAILS: '/ipos/:id',
    GET_LIVE_IPO_DATA: '/ipos/:symbol/live',
    GET_GMP: '/ipos/:symbol/gmp'
  }
};
