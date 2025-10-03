import { useChainId, useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { burstFactoryAbi } from '../../config/abi';
import { Address, ReadContractErrorType } from 'viem';
import { useEffect, useState } from 'react';

const useGetMinBuy = (burstFactoryAddress: Address): [bigint | undefined, boolean, ReadContractErrorType | null] => {
  const activeChainId: ChainId = useChainId();
  const [minBuyAmount, setMinBuyAmount] = useState<bigint>(0n);

  const minimumBuyAmount = useReadContract({
    abi: burstFactoryAbi,
    address: burstFactoryAddress,
    chainId: activeChainId,
    functionName: 'minBuyAmount',
  });

  useEffect(() => {
    if (minimumBuyAmount.data) {
      setMinBuyAmount(minimumBuyAmount.data as bigint);
    }
  }, [minimumBuyAmount.data]);

  return [minBuyAmount as bigint, minimumBuyAmount.isLoading, minimumBuyAmount.error];
};

export default useGetMinBuy;
