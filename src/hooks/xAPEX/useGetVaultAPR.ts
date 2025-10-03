import { ApexVaultAPR } from '@/config/types';
import axios from 'axios';
import { useEffect, useState } from 'react';

const API_BASE_URL = import.meta.env.VITE_APEX_API_URL as string;

const useGetVaultAPR = (
  startTime: string,
  intervalTime: number = 3600000, // Default to 1 hour
): [ApexVaultAPR | null, boolean, string | null] => {
  const [vaultAPR, setVaultAPR] = useState<ApexVaultAPR | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchAPR = async () => {
      try {
        const url = `${API_BASE_URL}/vault/apr?startTime=${encodeURIComponent(startTime)}`;
        const response = await axios.get(url);

        if (response.data) {
          const aprValue = parseFloat(response.data.apr);
          if (isNaN(aprValue)) {
            console.warn('Invalid APR value:', response.data.apr);
            return;
          }
          const aprData: ApexVaultAPR = {
            apr: aprValue,
            vaultEntry: {
              timestamp: new Date(response.data.firstEntry.timestamp).getTime(),
              totalAssets: parseFloat(response.data.firstEntry.totalAssets),
              totalSupply: parseFloat(response.data.firstEntry.totalSupply),
            },
          };
          setVaultAPR(aprData);
          setError(null);
        } else {
          setVaultAPR(null);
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
  }, [startTime, intervalTime]);

  return [vaultAPR, loading, error];
};

export default useGetVaultAPR;
