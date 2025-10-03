import { useEffect, useState } from 'react';
import axios from 'axios';
import { ChainId } from '@/config/chains';
import { Address } from 'viem';
import { GetTokenPriceJSONResponse } from '@moralisweb3/common-evm-utils';
import { getEvmChainHex } from '@/functions/helpers';

interface ExtendedTokenPrice extends GetTokenPriceJSONResponse {
  pairAddress?: string;
}

const useMoralisTokenPrice = (tokenAddress: Address | null, chainId: ChainId) => {
  const [price, setPrice] = useState<ExtendedTokenPrice>();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!tokenAddress) return;

    const fetchPrice = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`/.netlify/functions/getTokenPrice`, {
          params: {
            address: tokenAddress,
            chain: getEvmChainHex(chainId).apiHex,
          },
        });

        const responseData: ExtendedTokenPrice = {
          ...response.data,
          pairAddress: response.data?.pairAddress || undefined, // Check if pairAddress exists
        };

        setPrice(responseData);
      } catch (err) {
        setError('Failed to fetch token price');
      } finally {
        setLoading(false);
      }
    };

    fetchPrice();
  }, [tokenAddress, chainId]);

  return { price, loading, error };
};

export default useMoralisTokenPrice;
