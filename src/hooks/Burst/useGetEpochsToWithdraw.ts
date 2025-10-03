import { useChainId, useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { burstFactoryAbi } from '../../config/abi';
import { Address, ReadContractErrorType } from 'viem';

const useGetEpochsToWithdraw = (burstFactoryAddress: Address): [bigint, boolean, ReadContractErrorType | null] => {
  const activeChainId: ChainId = useChainId();

  const epochsToWithdraw = useReadContract({
    abi: burstFactoryAbi,
    address: burstFactoryAddress,
    chainId: activeChainId,
    functionName: 'epochsToWithdraw',
  });

  return [epochsToWithdraw.data as bigint, epochsToWithdraw.isLoading, epochsToWithdraw.error];
};

export default useGetEpochsToWithdraw;
