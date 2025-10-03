import { useChainId, useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { burstFactoryAbi } from '../../config/abi';
import { Address, ReadContractErrorType } from 'viem';
import { useEffect, useState } from 'react';

const useGetMaxBuy = (burstFactoryAddress: Address): [bigint | undefined, boolean, ReadContractErrorType | null] => {
  const activeChainId: ChainId = useChainId();
  const [maxBuyAmount, setMaxBuyAmount] = useState<bigint>(0n);

  const maximumBuyAmount = useReadContract({
    abi: burstFactoryAbi,
    address: burstFactoryAddress,
    chainId: activeChainId,
    functionName: 'maxBuyAmount',
  });

  useEffect(() => {
    if (maximumBuyAmount.data) {
      setMaxBuyAmount(maximumBuyAmount.data as bigint);
    }
  }, [maximumBuyAmount.data]);

  return [maxBuyAmount as bigint, maximumBuyAmount.isLoading, maximumBuyAmount.error];
};

export default useGetMaxBuy;
