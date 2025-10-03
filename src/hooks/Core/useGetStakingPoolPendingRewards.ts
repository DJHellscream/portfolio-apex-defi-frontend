import { useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { bifknchefv2Abi } from '../../config/abi';
import { Address, ReadContractErrorType, zeroAddress } from 'viem';
import { useCallback, useEffect, useState } from 'react';
import { PendingRewards } from '@/config/types';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

const useGetStakingPoolPendingRewards = (
  chefAddress: Address,
  poolId: bigint | undefined,
): [PendingRewards, boolean, ReadContractErrorType | null, () => void] => {
  const account = useActiveWalletContext();
  const accountAddress = account.address as Address;
  const activeChainId: ChainId = account.chainId;
  const [pendingRewards, setPendingRewards] = useState<PendingRewards>(null);
  // This is to handle the case where the user is not connected to a wallet
  const addressArg = accountAddress === undefined || accountAddress === zeroAddress ? chefAddress : accountAddress;

  const { data, isLoading, error, refetch } = useReadContract({
    abi: bifknchefv2Abi,
    address: chefAddress,
    chainId: activeChainId,
    functionName: 'pendingReward',
    args: [poolId ?? 0n, addressArg],
    query: { enabled: poolId !== undefined, refetchInterval: 30000 },
  });

  const refreshPending = useCallback(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (data) {
      setPendingRewards({
        pendingApex: data[0] as bigint,
        bonusTokenAddress: data[1] as Address,
        bonusTokenSymbol: data[2] as string,
        pendingBonus: data[3] as bigint,
      });
    }
  }, [data, isLoading, error, poolId, accountAddress]);

  return [pendingRewards, isLoading, error, refreshPending];
};

export default useGetStakingPoolPendingRewards;
