import { API_BASE_URL } from '@/client';
import { BurstTrendingDetails } from '@/config/types';
import axios from 'axios';
import { useEffect, useState, useCallback } from 'react';
import { useChainId } from 'wagmi';

const useGetBurstSwapsTrending = (
  pastHours: number,
  intervalTime?: number, // Optional interval
): [BurstTrendingDetails[] | null, string | null, boolean, () => Promise<void>] => {
  const [burstTrendingDetails, setBurstTrendingDetails] = useState<BurstTrendingDetails[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const activeChainId = useChainId();

  const fetchTrending = useCallback(async () => {
    setLoading(true); // Start loading when the function is called
    try {
      const url = `${API_BASE_URL}/bursts/${activeChainId}/trending/${pastHours}`;
      const response = await axios.get(url);

      if (response.data && response.data.length > 0) {
        const trendingDetails: BurstTrendingDetails[] = response.data.map((trending: any) => ({
          tokenAddress: trending._id,
          totalVolume: trending.totalVolume,
          swapCount: trending.swapCount,
        }));

        setBurstTrendingDetails(trendingDetails);
        setError(null); // Clear any previous errors
      } else {
        setError('Found no trending tokens.');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch trending.');
    } finally {
      setLoading(false); // Stop loading
    }
  }, [pastHours]);

  useEffect(() => {
    // Fetch comments on mount or when tokenAddress changes
    fetchTrending();

    // Set up interval if intervalTime is provided
    let interval: NodeJS.Timeout | null = null;
    if (intervalTime) {
      interval = setInterval(fetchTrending, intervalTime);
    }

    return () => {
      if (interval) clearInterval(interval); // Cleanup on unmount
    };
  }, [fetchTrending, intervalTime, activeChainId]);

  return [burstTrendingDetails, error, loading, fetchTrending]; // Return the callback as the fourth element
};

export default useGetBurstSwapsTrending;
