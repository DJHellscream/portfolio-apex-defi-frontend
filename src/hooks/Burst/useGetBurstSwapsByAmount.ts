import { BurstSwapDetails } from '@/config/types';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { useChainId } from 'wagmi';

const API_BASE_URL = import.meta.env.VITE_APEX_API_URL as string;

const useGetBurstSwapsByAmount = (
  amount: number,
  intervalTime: number = 10000, // Default to 10 seconds
): [BurstSwapDetails[] | null, boolean, string | null] => {
  const [burstSwapDetails, setBurstSwapDetails] = useState<BurstSwapDetails[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const activeChainId = useChainId();

  useEffect(() => {
    const fetchSwaps = async () => {
      try {
        const url = `${API_BASE_URL}/bursts/${activeChainId}?amount=${amount}`;
        const response = await axios.get(url);
        if (response.data && response.data.length > 0) {
          const swapDetails: BurstSwapDetails[] = response.data.map((swap: any) => ({
            _id: swap._id,
            token: swap.args.token,
            sender: swap.args.sender,
            amount0In: BigInt(swap.args.amount0In),
            amount0Out: BigInt(swap.args.amount0Out),
            amount1In: BigInt(swap.args.amount1In),
            amount1Out: BigInt(swap.args.amount1Out),
            transactionHash: swap.transactionHash,
            timestamp: swap.timestamp,
            type: swap.type,
            amountUSDSwapped: swap.amountUSDSwapped ?? 0,
          }));
          setBurstSwapDetails(swapDetails);
          setError(null);
        } else {
          setBurstSwapDetails([]);
        }
      } catch (err: any) {
        setError(err.message || 'Failed to fetch swaps.');
      } finally {
        setLoading(false);
      }
    };

    // Initial fetch and set up interval
    fetchSwaps();
    const interval = setInterval(fetchSwaps, intervalTime);

    return () => clearInterval(interval); // Cleanup on unmount
  }, [amount, intervalTime, activeChainId]);

  return [burstSwapDetails, loading, error];
};

export default useGetBurstSwapsByAmount;
