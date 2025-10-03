import { useChainId, useReadContracts, UseReadContractsReturnType } from 'wagmi';
import { PREMIER_ABI } from '@/config/abi/index';
import { useCallback, useEffect, useState } from 'react';
import { ChainId } from '@/config/chains';
import { Address } from 'viem';
import { PremierDetails, PremierInfo, VestingDetails, PhaseDetails } from '@/config/types';
import { getCalculatedState } from '@/functions/premierHelpers';

const useGetAllPremierInfo = (
  addresses: Address[],
): {
  allPremierInfo: PremierInfo[];
  isLoading: boolean;
  error: Error | null;
  refetchAllPremierInfo: () => void;
} => {
  const activeChainId: ChainId = useChainId();
  const [allPremierInfo, setAllPremierInfo] = useState<PremierInfo[]>([]);

  // Prepare the contracts array for useReadContracts
  const contracts = addresses.map((address) => ({
    address: address,
    abi: PREMIER_ABI,
    functionName: 'getPremierInfo',
    args: [],
    chainId: activeChainId,
    premierAddress: address,
  }));

  // Call useReadContracts with the prepared contracts array
  const { data, isLoading, error, refetch }: UseReadContractsReturnType<PremierInfo[]> = useReadContracts({
    contracts,
    query: {
      enabled: addresses.length > 0,
    },
  });

  const refetchAllPremierInfo = useCallback(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (data) {
      const premierInfo: PremierInfo[] = data
        .map((premierInfo, index) => {
          if (Array.isArray(premierInfo.result)) {
            const premierDetails = premierInfo.result[1] as PremierDetails;
            const vestingDetails = premierInfo.result[2] as VestingDetails;
            const whitelistPhaseDetails = premierInfo.result[7] as PhaseDetails;
            const stakingPhaseDetails = premierInfo.result[8] as PhaseDetails;
            const publicPhaseDetails = premierInfo.result[9] as PhaseDetails;

            const currentState = premierInfo.result[4];

            const calculatedState = getCalculatedState(premierDetails, currentState);

            return {
              premierAddress: contracts[index].premierAddress,
              moderator: premierInfo.result[0],
              premierDetails: premierDetails,
              vestingDetails: vestingDetails,
              whitelistPhaseDetails: whitelistPhaseDetails,
              stakingPhaseDetails: stakingPhaseDetails,
              publicPhaseDetails: publicPhaseDetails,
              participants: premierInfo.result[3],
              state: currentState,
              phase: premierInfo.result[5],
              vestingInitialized: premierInfo.result[6],
              calculatedState: calculatedState,
            };
          } else {
            return {} as PremierInfo; // Type assertion to match return type
          }
        })
        .filter((info): info is PremierInfo => 'premierAddress' in info && 'state' in info);

      setAllPremierInfo(premierInfo);
    } else {
      setAllPremierInfo([]);
    }
    if (error) {
      console.error('Error fetching premier infos:', error);
    }
  }, [data, isLoading, error]);

  return { allPremierInfo, isLoading, error, refetchAllPremierInfo };
};

export default useGetAllPremierInfo;
