import { useChainId, useReadContract } from 'wagmi';
import { PREMIER_ABI } from '@/config/abi/index';
import { useCallback, useEffect, useState } from 'react';
import { ChainId } from '@/config/chains';
import { Address, zeroAddress } from 'viem';
import { VestingSchedule } from '@/config/types';

const useGetVestingSchedule = (
  premierAddress: Address,
): {
  vestingSchedule: VestingSchedule | null;
  isLoading: boolean;
  error: Error | null;
  refetch: () => void;
} => {
  const activeChainId: ChainId = useChainId();
  const [vestingSchedule, setVestingSchedule] = useState<VestingSchedule | null>(null);

  const readVestingSchedule = useReadContract({
    address: premierAddress,
    abi: PREMIER_ABI,
    functionName: 'getVestingSchedule',
    args: [],
    chainId: activeChainId,

    query: {
      enabled: premierAddress !== undefined && premierAddress !== zeroAddress,
    },
  });

  const refetchVestingSchedule = useCallback(() => {
    readVestingSchedule.refetch();
  }, [readVestingSchedule.refetch]);

  useEffect(() => {
    if (readVestingSchedule.data) {
      setVestingSchedule({
        start: readVestingSchedule.data[0],
        // cliff end time
        cliffEnd: readVestingSchedule.data[1],
        // start + duration
        end: readVestingSchedule.data[0] + readVestingSchedule.data[2],
      });
    } else {
      setVestingSchedule(null);
    }

    if (readVestingSchedule.error) {
      console.error('Error fetching vesting schedule:', readVestingSchedule.error);
    }
  }, [readVestingSchedule.data, readVestingSchedule.error]);

  return {
    vestingSchedule,
    isLoading: readVestingSchedule.isLoading,
    error: readVestingSchedule.error,
    refetch: refetchVestingSchedule,
  };
};

export default useGetVestingSchedule;
