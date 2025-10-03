import { useChainId, useReadContracts } from 'wagmi';
import { ChainId } from '../../config/chains';
import { burstDistributorAbi } from '../../config/abi';
import { Address } from 'viem';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { useCallback, useEffect, useState } from 'react';

export interface DistributorSharesInfo {
  amount?: bigint;
  rewardDebt?: bigint;
  lastClaimedEpoch?: bigint;
}

export interface DistributorInfo {
  currentEpoch?: bigint;
  epochDuration?: bigint;
  stakeToken?: Address;
  burstLP?: Address;
  burstFactory?: Address;
  percentPerEpoch?: bigint;
  startTime?: bigint;
  totalShares?: bigint;
  totalBurstLPRewards?: bigint;
  accRewardPerShare?: bigint;
  lastRewardTime?: bigint;
  shares?: DistributorSharesInfo;
  pendingRewards?: bigint;
}

const useGetDistributorInfo = (
  burstDistributorAddress: Address,
): [DistributorInfo | null, boolean, Error | null, () => void] => {
  const account = useActiveWalletContext();
  const accountAddress = account.address as Address;
  const activeChainId: ChainId = useChainId();

  const [distributorInfo, setDistributorInfo] = useState<DistributorInfo | null>(null);

  const distributorContract = {
    abi: burstDistributorAbi,
    address: burstDistributorAddress,
    chainId: activeChainId,
  };

  const distributorAddress = useReadContracts({
    contracts: [
      { ...distributorContract, functionName: 'stakeToken' },
      { ...distributorContract, functionName: 'burstLP' },
      { ...distributorContract, functionName: 'burstFactory' },
      { ...distributorContract, functionName: 'percentPerEpoch' },
      { ...distributorContract, functionName: 'startTime' },
      { ...distributorContract, functionName: 'totalShares' },
      { ...distributorContract, functionName: 'totalBurstLPRewards' },
      { ...distributorContract, functionName: 'accRewardPerShare' },
      { ...distributorContract, functionName: 'lastRewardTime' },
      { ...distributorContract, functionName: 'shares', args: [accountAddress] },
      { ...distributorContract, functionName: 'getPendingRewards', args: [accountAddress] },
      { ...distributorContract, functionName: 'EPOCH_DURATION' },
      { ...distributorContract, functionName: 'getCurrentEpoch' },
    ],
    query: { enabled: true, refetchInterval: 30000 },
  });

  const refreshDistributorInfo = useCallback(() => {
    distributorAddress.refetch();
  }, [distributorAddress]);

  useEffect(() => {
    if (distributorAddress.data) {
      setDistributorInfo({
        stakeToken: distributorAddress.data[0].result,
        burstLP: distributorAddress.data[1].result,
        burstFactory: distributorAddress.data[2].result,
        percentPerEpoch: distributorAddress.data[3].result,
        startTime: distributorAddress.data[4].result,
        totalShares: distributorAddress.data[5].result,
        totalBurstLPRewards: distributorAddress.data[6].result,
        accRewardPerShare: distributorAddress.data[7].result,
        lastRewardTime: distributorAddress.data[8].result,
        shares: distributorAddress.data[9].result
          ? {
              amount: distributorAddress.data[9].result[0],
              rewardDebt: distributorAddress.data[9].result[1],
              lastClaimedEpoch: distributorAddress.data[9].result[2],
            }
          : undefined,
        pendingRewards: distributorAddress.data[10].result,
        epochDuration: distributorAddress.data[11].result,
        currentEpoch: distributorAddress.data[12].result,
      });
    } else if (distributorAddress.error) {
      console.error('Error fetching distributor info:', distributorAddress.error);
    }
  }, [distributorAddress.data]);

  return [distributorInfo, distributorAddress.isLoading, distributorAddress.error, refreshDistributorInfo];
};

export default useGetDistributorInfo;
