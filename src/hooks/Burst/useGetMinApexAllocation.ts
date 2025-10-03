import { useChainId, useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { burstFactoryAbi } from '../../config/abi';
import { Address, ReadContractErrorType } from 'viem';
import { useEffect, useState } from 'react';

const useGetMinApexAllocation = (burstFactoryAddress: Address): [number, boolean, ReadContractErrorType | null] => {
  const activeChainId: ChainId = useChainId();
  const [minApexAllocation, setMinApexAllocation] = useState<number>(0);

  const minimumApexAllocation = useReadContract({
    abi: burstFactoryAbi,
    address: burstFactoryAddress,
    chainId: activeChainId,
    functionName: 'minApexAllocation',
  });

  useEffect(() => {
    if (minimumApexAllocation.data) {
      // Divide by 100 for easier use in the UI
      setMinApexAllocation(Number(minimumApexAllocation.data) / 100);
    }
  }, [minimumApexAllocation.data]);

  return [minApexAllocation, minimumApexAllocation.isLoading, minimumApexAllocation.error];
};

export default useGetMinApexAllocation;
