import { useChainId, useReadContracts } from 'wagmi';
import { Address, erc20Abi } from 'viem';
import { ChainId } from '@/config/chains';
import { useEffect, useState } from 'react';
import { BasicTokenInfo } from '@/config/types';

const useGetBasicTokenInfo = (tokenAddress?: Address): [BasicTokenInfo | null, boolean, Error | null] => {
  const activeChainId: ChainId = useChainId();

  const [basicTokenInfo, setBasicTokenInfo] = useState<BasicTokenInfo | null>(null);

  const erc20Contract = {
    abi: erc20Abi,
    chainId: activeChainId,
    address: tokenAddress,
  };

  const result = useReadContracts({
    contracts: [
      { ...erc20Contract, functionName: 'name' },
      { ...erc20Contract, functionName: 'symbol' },
      { ...erc20Contract, functionName: 'totalSupply' },
      { ...erc20Contract, functionName: 'decimals' },
    ],
    query: { enabled: !!tokenAddress && !!activeChainId },
  });

  useEffect(() => {
    if (!tokenAddress) {
      setBasicTokenInfo(null);
    }
  }, [tokenAddress]);

  useEffect(() => {
    if (result.data) {
      setBasicTokenInfo({
        name: result.data[0].result,
        symbol: result.data[1].result,
        totalSupply: result.data[2].result,
        decimals: result.data[3].result,
        tokenAddress: tokenAddress,
      });
    } else if (result.error) {
      console.log('Error fetching token info:', result.error.message);
    } else {
      setBasicTokenInfo(null);
    }
  }, [result.data, result.isLoading, result.error]);

  return [basicTokenInfo, result.isLoading, result.error];
};

export default useGetBasicTokenInfo;
