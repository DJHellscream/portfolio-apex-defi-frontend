import { useReadContract } from 'wagmi';
import { Address, ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import ADDRESSES from '@/config/constants/contracts';
import { xApexStakingAbi } from '@/config/abi';
import { useCallback } from 'react';

const useGetVaultStakingUserStakedAmount = (): [
  bigint | undefined,
  boolean,
  ReadContractErrorType | null,
  () => void,
] => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;
  const xAPEXStakingAddress = ADDRESSES.xAPEX_STAKING_ADDRESS[activeChainId];

  const userStake = useReadContract({
    abi: xApexStakingAbi,
    chainId: activeChainId,
    address: xAPEXStakingAddress,
    functionName: 'userStaked',
    args: [account.address as Address],
  });

  const refetchStakedAmount = useCallback(() => {
    try {
      userStake.refetch();
    } catch (err) {
      console.error('Error refreshing staked amount:', err);
    }
  }, [account.address, userStake.refetch]);

  return [userStake.data, userStake.isLoading, userStake.error, refetchStakedAmount];
};

export default useGetVaultStakingUserStakedAmount;
