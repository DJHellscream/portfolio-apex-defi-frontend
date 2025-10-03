import { useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { bifknchefv2Abi } from '../../config/abi';
import { Address, ReadContractErrorType } from 'viem';
import { useCallback, useEffect, useState } from 'react';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

const useGetStakingPoolUserInfo = (
  chefAddress: Address,
  poolId: bigint | undefined,
): [bigint, boolean, ReadContractErrorType | null, () => void] => {
  const account = useActiveWalletContext();
  const accountAddress = account.address as Address;
  const activeChainId: ChainId = account.chainId;
  const [stakedAmount, setStakedAmount] = useState<bigint>(0n);

  const { data, isLoading, error, refetch } = useReadContract({
    abi: bifknchefv2Abi,
    address: chefAddress,
    chainId: activeChainId,
    functionName: 'userInfo',
    args: [poolId ?? 0n, accountAddress],
    query: { enabled: poolId !== undefined && !!accountAddress },
  });

  const refreshStakedAmount = useCallback(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (data) {
      setStakedAmount(data[0] as bigint);
    }
  }, [data, isLoading, error, poolId, accountAddress]);

  return [stakedAmount, isLoading, error, refreshStakedAmount];
};

export default useGetStakingPoolUserInfo;
