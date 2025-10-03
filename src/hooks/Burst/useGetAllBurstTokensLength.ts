import { useChainId, useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { burstFactoryAbi } from '../../config/abi';
import { Address, ReadContractErrorType } from 'viem';

const useGetAllBurstTokensLength = (burstFactoryAddress: Address): [bigint, boolean, ReadContractErrorType | null] => {
  const activeChainId: ChainId = useChainId();

  const burstTokensLength = useReadContract({
    abi: burstFactoryAbi,
    address: burstFactoryAddress,
    chainId: activeChainId,
    functionName: 'allTokensLength',
  });

  return [burstTokensLength.data as bigint, burstTokensLength.isLoading, burstTokensLength.error];
};

export default useGetAllBurstTokensLength;
