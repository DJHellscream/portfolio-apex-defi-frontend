import { useChainId, useReadContract, useReadContracts, UseReadContractsReturnType } from 'wagmi';
import { ChainId } from '../../config/chains';
import { PREMIER_ABI, PREMIER_FACTORY_ABI } from '../../config/abi';
import { Address, ReadContractErrorType, zeroAddress } from 'viem';
import ADDRESSES from '@/config/constants/contracts';
import { PremierInfo, PremierDetails, VestingDetails } from '@/config/types';
import { useEffect, useCallback, useState } from 'react';

interface GetPremierByModeratorResult {
  allPremierInfo: PremierInfo[];
  isLoading: boolean;
  error: ReadContractErrorType | Error | null;
  refetchPremierInfo: () => void;
}

const useGetPremierByModerator = (moderator: Address): GetPremierByModeratorResult => {
  const activeChainId: ChainId = useChainId();
  const [allPremierInfo, setAllPremierInfo] = useState<PremierInfo[]>([]);
  const premierFactoryAddress = ADDRESSES.PREMIER_FACTORY_ADDRESS[activeChainId];

  // first get the addresses
  const { data, isLoading, error } = useReadContract({
    abi: PREMIER_FACTORY_ABI,
    address: premierFactoryAddress,
    chainId: activeChainId,
    functionName: 'getPremierByModerator',
    args: [moderator],
  });

  const premierContracts = data?.map((address) => ({
    address: address,
    abi: PREMIER_ABI,
    functionName: 'getPremierInfo',
    args: [],
    chainId: activeChainId,
    premierAddress: address,
  }));

  // then get some details from the premier contract
  // Call useReadContracts with the prepared contracts array
  const {
    data: premierDetails,
    isLoading: premierDetailsLoading,
    error: premierDetailsError,
    refetch,
  }: UseReadContractsReturnType<PremierInfo[]> = useReadContracts({
    contracts: premierContracts,
    query: {
      // this should not be enabled if moderator address is zero address or if premierContracts is empty
      enabled: !!premierContracts && moderator !== zeroAddress,
    },
  });

  const refetchPremierInfo = useCallback(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (premierDetails && premierContracts) {
      const premierInfo: PremierInfo[] = premierDetails
        .map((premierInfo, index) => {
          if (Array.isArray(premierInfo.result)) {
            const premierDetails = premierInfo.result[1] as PremierDetails;
            const vestingDetails = premierInfo.result[2] as VestingDetails;

            return {
              premierAddress: premierContracts[index].premierAddress,
              moderator: premierInfo.result[0],
              premierDetails: premierDetails,
              vestingDetails: vestingDetails,
              participants: premierInfo.result[3],
              state: premierInfo.result[4],
              phase: premierInfo.result[5],
              vestingInitialized: premierInfo.result[6],
            };
          } else {
            return {} as PremierInfo; // Type assertion to match return type
          }
        })
        .filter((info): info is PremierInfo => 'premierAddress' in info && 'state' in info);

      setAllPremierInfo(premierInfo);
    }
    if (error) {
      console.error('Error fetching premier infos:', error);
    }
  }, [premierDetails, premierDetailsLoading, premierDetailsError]);

  return {
    allPremierInfo,
    isLoading: premierDetailsLoading || isLoading,
    error: premierDetailsError || error,
    refetchPremierInfo,
  };
};

export default useGetPremierByModerator;
