import { useEffect, useState } from 'react';
import axios from 'axios';
import { ChainId } from '@/config/chains';
import { Address } from 'viem';
import { GetPairReservesJSONResponse } from '@moralisweb3/common-evm-utils';
import { getEvmChainHex } from '@/functions/helpers';

const useMoralisGetPairReserves = (pairAddress: Address | null | undefined, chainId: ChainId) => {
  const [reserves, setReserves] = useState<GetPairReservesJSONResponse>();
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!pairAddress || pairAddress === undefined) return;

    const fetchReserves = async () => {
      setLoading(true);
      try {
        const response = await axios.get(`/.netlify/functions/getPairReserves`, {
          params: {
            address: pairAddress,
            chain: getEvmChainHex(chainId).apiHex,
          },
        });

        setReserves(response.data);
      } catch (err) {
        setError('Failed to fetch token price');
      } finally {
        setLoading(false);
      }
    };

    fetchReserves();
  }, [pairAddress, chainId]);

  return { reserves, loading, error };
};

export default useMoralisGetPairReserves;
