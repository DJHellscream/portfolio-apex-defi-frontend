import { useEffect, useState } from 'react';
import axios from 'axios';
import { ChainId } from '@/config/chains';
import { Address } from 'viem';
import { GetWalletTokenBalancesJSONResponse } from '@moralisweb3/common-evm-utils';
import { getEvmChainHex } from '@/functions/helpers';

const useMoralisTokenBalances = (walletAddress: Address, chainId: ChainId) => {
  const [balances, setBalances] = useState<GetWalletTokenBalancesJSONResponse>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!walletAddress) return;

    const fetchBalances = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`/.netlify/functions/getTokenBalances`, {
          params: {
            address: walletAddress,
            chain: getEvmChainHex(chainId).apiHex,
          },
        });

        setBalances(response.data);
      } catch (err) {
        setError('Failed to fetch token balances');
      } finally {
        setLoading(false);
      }
    };

    fetchBalances();
  }, [walletAddress, chainId]);

  return { balances, loading, error };
};

export default useMoralisTokenBalances;
