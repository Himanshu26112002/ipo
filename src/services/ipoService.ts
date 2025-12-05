import { API_CONFIG } from '../config/api';

interface IPOData {
  id: string;
  name: string;
  symbol: string;
  price: number;
  gmp?: number;
  status: 'Open' | 'Closed' | 'Upcoming';
  openDate?: string;
  closeDate?: string;
  listingDate?: string;
  sector?: string;
  sme?: boolean;
}

interface APIResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
}

/**
 * Fetch all live IPO data from the API
 */
export async function fetchLiveIPOData(): Promise<IPOData[]> {
  try {
    const response = await fetch(`${API_CONFIG.IPO_API_BASE_URL}${API_CONFIG.ENDPOINTS.GET_IPO_LIST}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': API_CONFIG.IPO_API_KEY,
        'Authorization': `Bearer ${API_CONFIG.IPO_API_KEY}`
      }
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    const data: APIResponse<IPOData[]> = await response.json();
    
    if (data.success && data.data) {
      return data.data;
    } else {
      throw new Error(data.error || 'Failed to fetch IPO data');
    }
  } catch (error) {
    console.error('Error fetching IPO data:', error);
    throw error;
  }
}

/**
 * Fetch live data for a specific IPO by symbol
 */
export async function fetchIPOBySymbol(symbol: string): Promise<IPOData> {
  try {
    const response = await fetch(
      `${API_CONFIG.IPO_API_BASE_URL}${API_CONFIG.ENDPOINTS.GET_LIVE_IPO_DATA.replace(':symbol', symbol)}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_CONFIG.IPO_API_KEY,
          'Authorization': `Bearer ${API_CONFIG.IPO_API_KEY}`
        }
      }
    );

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    const data: APIResponse<IPOData> = await response.json();
    
    if (data.success && data.data) {
      return data.data;
    } else {
      throw new Error(data.error || 'Failed to fetch IPO data');
    }
  } catch (error) {
    console.error(`Error fetching IPO data for ${symbol}:`, error);
    throw error;
  }
}

/**
 * Fetch GMP (Grey Market Premium) for a specific IPO
 */
export async function fetchIPOGMP(symbol: string): Promise<number | null> {
  try {
    const response = await fetch(
      `${API_CONFIG.IPO_API_BASE_URL}${API_CONFIG.ENDPOINTS.GET_GMP.replace(':symbol', symbol)}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': API_CONFIG.IPO_API_KEY,
          'Authorization': `Bearer ${API_CONFIG.IPO_API_KEY}`
        }
      }
    );

    if (!response.ok) {
      return null;
    }

    const data: APIResponse<{ gmp: number }> = await response.json();
    
    if (data.success && data.data) {
      return data.data.gmp;
    }
    
    return null;
  } catch (error) {
    console.error(`Error fetching GMP for ${symbol}:`, error);
    return null;
  }
}

/**
 * Poll for live updates of all IPOs (call this periodically)
 */
export async function pollLiveIPOUpdates(
  interval: number = 5000 // Default: 5 seconds
): Promise<() => void> {
  let isActive = true;

  const poll = async () => {
    while (isActive) {
      try {
        await fetchLiveIPOData();
        await new Promise(resolve => setTimeout(resolve, interval));
      } catch (error) {
        console.error('Error in polling:', error);
        await new Promise(resolve => setTimeout(resolve, interval));
      }
    }
  };

  // Start polling in background
  poll();

  // Return stop function
  return () => {
    isActive = false;
  };
}
