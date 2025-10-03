import { CURVE_INDEXES } from '@/config/constants/constants';
import { BurstTokenInfo, CurveDetails } from '@/config/types';
import useGetAllBurstTokens from '@/hooks/Burst/useGetAllBurstTokens';
import useGetAllBurstTokensInfo from '@/hooks/Burst/useGetAllBurstTokensInfo';
import useGetAllCurveDetails from '@/hooks/Burst/useGetAllCurveDetails';
import useGetPriceInUSD from '@/hooks/Core/useGetPriceInUSD';
import React, { ReactNode, useEffect, useState } from 'react';
import { Address } from 'viem';
import { BurstFactoryTokensContext } from './contexts/BurstFactoryTokenContext';

interface BurstFactoryTokensProviderProps {
  burstFactoryAddress: Address;
  children: ReactNode;
}

export const BurstFactoryTokensProvider: React.FC<BurstFactoryTokensProviderProps> = ({
  burstFactoryAddress,
  children,
}) => {
  const [burstTokenInfo, setBurstTokenInfo] = useState<BurstTokenInfo[]>([]);
  const [curveDetails, setCurveDetails] = useState<CurveDetails[]>([]);
  const [priceUSD] = useGetPriceInUSD(false);

  const [allBurstTokens, allBurstTokensLoading, allBurstTokensError] = useGetAllBurstTokens(burstFactoryAddress);
  const [allBurstTokensInfo, allBurstTokensInfoLoading, allBurstTokensInfoError, refetchAllBurstTokenInfo] =
    useGetAllBurstTokensInfo(burstFactoryAddress, allBurstTokens);
  const [allCurveDetails, allCurveDetailsLoading, allCurveDetailsError] = useGetAllCurveDetails(
    burstFactoryAddress,
    CURVE_INDEXES,
  );

  // Update state when calculated data changes
  useEffect(() => {
    if (allBurstTokensInfo.length > 0) {
      setBurstTokenInfo(allBurstTokensInfo);
    }
  }, [allBurstTokens, allBurstTokensInfo]);

  useEffect(() => {
    if (allCurveDetails.length > 0) {
      setCurveDetails(allCurveDetails);
    }
  }, [allCurveDetails]);

  const isLoading = allBurstTokensInfoLoading || allBurstTokensLoading || allCurveDetailsLoading;
  const error = allBurstTokensInfoError || allBurstTokensError || allCurveDetailsError;

  return (
    <BurstFactoryTokensContext.Provider
      value={{
        nativePriceUSD: priceUSD,
        burstTokenInfo: burstTokenInfo,
        curveDetails: curveDetails,
        isLoading: isLoading,
        error: error,
        refreshBurstTokenInfo: refetchAllBurstTokenInfo,
      }}
    >
      {children}
    </BurstFactoryTokensContext.Provider>
  );
};
