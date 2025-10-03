import { useReadContract } from 'wagmi';
import { ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import ADDRESSES from '@/config/constants/contracts';
import { xApexStakingAbi } from '@/config/abi';

const useGetVaultStakingStartTime = (): [bigint | undefined, boolean, ReadContractErrorType | null] => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;
  const xAPEXStakingAddress = ADDRESSES.xAPEX_STAKING_ADDRESS[activeChainId];

  const poolStartTime = useReadContract({
    abi: xApexStakingAbi,
    chainId: activeChainId,
    address: xAPEXStakingAddress,
    functionName: 'poolStartTime',
    args: [],
  });

  return [poolStartTime.data, poolStartTime.isLoading, poolStartTime.error];
};

export default useGetVaultStakingStartTime;
