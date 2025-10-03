import { API_BASE_URL } from '@/client';
import { BurstSwapDetails } from '@/config/types';
import axios from 'axios';
import { useEffect, useState } from 'react';
import { Address } from 'viem';
import { useChainId } from 'wagmi';

const useGetBurstSwapsByToken = (
  tokenAddress: Address,
  intervalTime?: number, // Optional interval
): [BurstSwapDetails[] | null, boolean, string | null] => {
  const [burstSwapDetails, setBurstSwapDetails] = useState<BurstSwapDetails[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const activeChainId = useChainId();

  const fetchSwaps = async () => {
    try {
      const url = `${API_BASE_URL}/bursts/${activeChainId}?tokenAddress=${tokenAddress}`;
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

        setBurstSwapDetails((prev) => {
          const newSwaps = swapDetails.filter(
            (newSwap) => !prev.some((existingSwap) => existingSwap._id === newSwap._id),
          );
          return [...newSwaps, ...prev]; // Add new swaps at the beginning
        });
        setError(null);
      } else {
        setError('No swaps found for this token address.');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to fetch swaps.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Initial fetch
    fetchSwaps();

    // Set up interval only if intervalTime is provided
    let interval: NodeJS.Timeout | null = null;
    if (intervalTime) {
      interval = setInterval(fetchSwaps, intervalTime);
    }

    return () => {
      if (interval) clearInterval(interval); // Cleanup on unmount
    };
  }, [tokenAddress, intervalTime, activeChainId]); // Add intervalTime to dependencies

  return [burstSwapDetails, loading, error];
};

export default useGetBurstSwapsByToken;
