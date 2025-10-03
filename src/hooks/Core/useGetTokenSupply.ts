import { useChainId, useReadContract } from 'wagmi';
import { Address, erc20Abi, ReadContractErrorType, zeroAddress } from 'viem';
import { ChainId } from '../../config/chains';
import { useEffect, useState } from 'react';

const useGetTokenSupply = (
  tokenAddress?: Address | undefined,
): [bigint | undefined, boolean, ReadContractErrorType | null, () => void] => {
  const activeChainId: ChainId = useChainId();
  const [totalSupply, setTotalSupply] = useState<bigint | undefined>(undefined);

  const tokenSupplyRead = useReadContract({
    abi: erc20Abi,
    address: tokenAddress,
    chainId: activeChainId,
    functionName: 'totalSupply',
    query: {
      enabled: tokenAddress !== undefined && tokenAddress !== zeroAddress,
    },
  });

  useEffect(() => {
    if (tokenSupplyRead.data) {
      setTotalSupply(tokenSupplyRead.data as bigint);
    } else {
      setTotalSupply(undefined);
    }
  }, [tokenAddress, tokenSupplyRead]);

  return [totalSupply, tokenSupplyRead.isLoading, tokenSupplyRead.error, tokenSupplyRead.refetch];
};

export default useGetTokenSupply;
