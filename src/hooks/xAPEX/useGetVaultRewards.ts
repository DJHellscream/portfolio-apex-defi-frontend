import { ApexVaultRewards } from '@/config/types';
import axios from 'axios';
import { useEffect, useState } from 'react';

const API_BASE_URL = import.meta.env.VITE_APEX_API_URL as string;

const useGetVaultRewards = (
  intervalTime: number = 3600000, // Default to 1 hour
): [ApexVaultRewards | null, boolean, string | null] => {
  const [vaultRewards, setVaultRewards] = useState<ApexVaultRewards | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchAPR = async () => {
      try {
        const url = `${API_BASE_URL}/vault/total-rewarded`;
        const response = await axios.get(url);
        console.log('rewarded', response.data);
        if (response.data) {
          const rewardValue = parseFloat(response.data.totalRewardedApex);
          if (isNaN(rewardValue)) {
            console.warn('Invalid reward value:', response.data.totalRewardedApex);
            return;
          }
          const vaultRewardData: ApexVaultRewards = {
            totalRewardedApex: rewardValue,
            lastEntry: {
              timestamp: new Date(response.data.latestEntry.timestamp).getTime(),
              totalAssets: parseFloat(response.data.latestEntry.totalAssets),
              totalSupply: parseFloat(response.data.latestEntry.totalSupply),
            },
          };

          setVaultRewards(vaultRewardData);
          setError(null);
        } else {
          setVaultRewards(null);
          setError('No data found.');
        }
      } catch (err: any) {
        setError(err.message || 'Failed to fetch APR.');
      } finally {
        setLoading(false);
      }
    };

    // Initial fetch and set up interval
    fetchAPR();
    const interval = setInterval(fetchAPR, intervalTime);

    return () => clearInterval(interval); // Cleanup on unmount
  }, [intervalTime]);

  return [vaultRewards, loading, error];
};

export default useGetVaultRewards;
