import { useState, useEffect, useCallback } from 'react';
import { fetchLiveIPOData, fetchIPOGMP } from '../services/ipoService';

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

interface UseIPODataReturn {
  ipos: IPOData[];
  loading: boolean;
  error: string | null;
  refreshIPOs: () => void;
}

/**
 * Custom hook to fetch and manage live IPO data
 * Automatically refetches every 30 seconds for real-time updates
 */
export function useIPOData(): UseIPODataReturn {
  const [ipos, setIpos] = useState<IPOData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadIPOData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      
      const data = await fetchLiveIPOData();
      
      // Fetch GMP for each IPO in parallel
      const iposWithGMP = await Promise.all(
        data.map(async (ipo) => {
          const gmp = await fetchIPOGMP(ipo.symbol);
          return { ...ipo, gmp };
        })
      );
      
      setIpos(iposWithGMP);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch IPO data';
      setError(errorMessage);
      console.error('Error loading IPO data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Initial load
  useEffect(() => {
    loadIPOData();
  }, [loadIPOData]);

  // Set up auto-refresh every 30 seconds for real-time data
  useEffect(() => {
    const interval = setInterval(loadIPOData, 30000);
    return () => clearInterval(interval);
  }, [loadIPOData]);

  return {
    ipos,
    loading,
    error,
    refreshIPOs: loadIPOData
  };
}
