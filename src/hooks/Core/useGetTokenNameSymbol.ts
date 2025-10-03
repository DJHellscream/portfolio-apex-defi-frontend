import { useChainId, useReadContracts } from 'wagmi';
import { Address, erc20Abi, zeroAddress } from 'viem';
import { ChainId } from '@/config/chains';
import { useCallback, useEffect, useState } from 'react';
import { TokenNameAndSymbol } from '@/config/types';

const useGetTokenNameSymbol = (
  tokenAddress?: Address | undefined,
): [TokenNameAndSymbol | null, boolean, Error | null, () => void] => {
  const activeChainId: ChainId = useChainId();
  const [tokenName, setTokenName] = useState<TokenNameAndSymbol>(null);

  const erc20Contract = {
    abi: erc20Abi,
    chainId: activeChainId,
    address: tokenAddress,
  };

  const result = useReadContracts({
    contracts: [
      { ...erc20Contract, functionName: 'name' },
      { ...erc20Contract, functionName: 'symbol' },
      { ...erc20Contract, functionName: 'decimals' },
    ],
    query: {
      enabled: tokenAddress !== undefined && tokenAddress !== zeroAddress && activeChainId !== undefined,
    },
  });

  const refetchTokenNameSymbol = useCallback(() => {
    result.refetch();
  }, [result.refetch]);

  useEffect(() => {
    if (result.data && result.data[0] && result.data[1]) {
      setTokenName({
        name: result.data[0].result,
        symbol: result.data[1].result,
        decimals: result.data[2].result,
      });
    } else if (result.error) {
      console.log('Error fetching token name and symbol:', result.error.message);
    }
  }, [result.data]);

  return [tokenName, result.isLoading, result.error, refetchTokenNameSymbol];
};

export default useGetTokenNameSymbol;
