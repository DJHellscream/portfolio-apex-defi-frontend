import { useChainId, useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { burstFactoryAbi } from '../../config/abi';
import { Address, ReadContractErrorType } from 'viem';
import { useEffect, useState } from 'react';

const useGetPercentPerEpoch = (burstFactoryAddress: Address): [bigint, boolean, ReadContractErrorType | null] => {
  const activeChainId: ChainId = useChainId();
  const [percentDistributedPerEpoch, setPercentDistributedPerEpoch] = useState<bigint>(0n);

  const percentPerEpoch = useReadContract({
    abi: burstFactoryAbi,
    address: burstFactoryAddress,
    chainId: activeChainId,
    functionName: 'percentDistributedPerEpoch',
  });

  useEffect(() => {
    if (percentPerEpoch.data) {
      setPercentDistributedPerEpoch(percentPerEpoch.data as bigint);
    }
  }, [percentPerEpoch.data]);

  return [percentDistributedPerEpoch, percentPerEpoch.isLoading, percentPerEpoch.error];
};

export default useGetPercentPerEpoch;
