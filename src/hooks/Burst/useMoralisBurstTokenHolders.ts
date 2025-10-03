import { useEffect, useState } from 'react';
import axios from 'axios';
import { ChainId } from '@/config/chains';
import { Address } from 'viem';
import { getEvmChainHex } from '@/functions/helpers';

export interface MoralisBurstTokenHolder {
  balance: string;
  balance_formatted: string;
  is_contract: boolean;
  owner_address: string;
  percentage_relative_to_total_supply: string;
}

const useMoralisBurstTokenHolders = (
  walletAddress: Address,
  chainId: ChainId,
): { holders: MoralisBurstTokenHolder[]; loading: boolean; error: string | null } => {
  const [holders, setHolders] = useState<MoralisBurstTokenHolder[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!walletAddress) return;

    const fetchHolders = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`/.netlify/functions/getTokenHolders`, {
          params: {
            address: walletAddress,
            chain: getEvmChainHex(chainId).apiHex,
            limit: 20,
          },
        });

        setHolders(response.data.result as MoralisBurstTokenHolder[]);
      } catch (err) {
        setError('Failed to fetch token balances');
      } finally {
        setLoading(false);
      }
    };

    fetchHolders();
  }, [walletAddress, chainId]);

  return { holders, loading, error };
};

export default useMoralisBurstTokenHolders;
