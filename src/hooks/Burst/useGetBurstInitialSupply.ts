import { useChainId, useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { burstFactoryAbi } from '../../config/abi';
import { Address, ReadContractErrorType } from 'viem';
import { useEffect, useState } from 'react';

const useGetBurstInitialSupply = (
  burstFactoryAddress: Address,
  tokenAddress: Address,
): [bigint, boolean, ReadContractErrorType | null] => {
  const activeChainId: ChainId = useChainId();
  const [burstTokenInitialSupply, setBurstTokenInitialSupply] = useState<bigint>(BigInt(0));

  const readBurstTokenInitialSupply = useReadContract({
    abi: burstFactoryAbi,
    address: burstFactoryAddress,
    chainId: activeChainId,
    functionName: 'tokens',
    args: [tokenAddress],
  });

  useEffect(() => {
    if (readBurstTokenInitialSupply.data) {
      setBurstTokenInitialSupply(readBurstTokenInitialSupply.data[4] as bigint);
    }
  }, [readBurstTokenInitialSupply.data]);

  return [burstTokenInitialSupply, readBurstTokenInitialSupply.isLoading, readBurstTokenInitialSupply.error];
};

export default useGetBurstInitialSupply;
