import React, { useCallback, useEffect, useState } from 'react';
import { Address } from 'viem';
import { PREMIER_ABI } from '@/config/abi';
import { useReadContracts, UseReadContractsReturnType } from 'wagmi';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { PremierState } from '@/config/types';
import { ChainId } from '@/config/chains';

export const useGetPremierStates = (
  premierAddresses: Address[],
): {
  premierStates: { address: Address; state: PremierState }[];
  isLoading: boolean;
  error: Error | null;
  refetchPremierStates: () => void;
} => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;

  const [premierStates, setPremierStates] = useState<{ address: Address; state: PremierState }[]>([]);

  // Prepare the contracts array for useReadContracts
  const contracts = premierAddresses.map((address) => ({
    address: address,
    abi: PREMIER_ABI,
    functionName: 'premierState',
    args: [],
    chainId: activeChainId,
    premierAddress: address,
  }));

  const { data, isLoading, error, refetch }: UseReadContractsReturnType<PremierState[]> = useReadContracts({
    contracts,
    query: {
      enabled: premierAddresses.length > 0,
    },
  });

  const refetchPremierStates = useCallback(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (data) {
      const premierState: { address: Address; state: PremierState }[] = data.map((premierInfo, index) => {
        return {
          address: contracts[index].premierAddress,
          state: premierInfo.result as PremierState,
        };
      });

      setPremierStates(premierState.filter((info) => info !== null));
    } else {
      setPremierStates([]);
    }

    if (error) {
      console.error('Error fetching premier states:', error);
    }
  }, [data]);

  return { premierStates, isLoading, error, refetchPremierStates } as const;
};
