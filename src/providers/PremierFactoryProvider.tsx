import useGetAllPremier from '@/hooks/Premier/useGetAllPremier';
import React, { ReactNode, useEffect } from 'react';
import { Address } from 'viem';
import { PremierFactoryContext } from './contexts/PremierFactoryContext';
import useGetAllPremierInfo from '@/hooks/Premier/useGetAllPremierInfo';

interface PremierFactoryProviderProps {
  premierFactoryAddress: Address;
  children: ReactNode;
}

export const PremierFactoryProvider: React.FC<PremierFactoryProviderProps> = ({ premierFactoryAddress, children }) => {
  const [allPremier, allPremierLoading, allPremierError, refetchAllPremier] = useGetAllPremier(premierFactoryAddress);

  useEffect(() => {
    refetchAllPremier();
  }, [premierFactoryAddress]);

  const {
    allPremierInfo,
    isLoading: premierStatesLoading,
    error: premierStatesError,
    refetchAllPremierInfo,
  } = useGetAllPremierInfo(allPremier);

  const isLoading = allPremierLoading || premierStatesLoading;
  const error = allPremierError || premierStatesError;

  return (
    <PremierFactoryContext.Provider
      value={{
        allPremierInfo,
        isLoading,
        error,
        refetchAllPremier: () => {
          refetchAllPremier();
          refetchAllPremierInfo();
        },
      }}
    >
      {children}
    </PremierFactoryContext.Provider>
  );
};
