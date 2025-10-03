import { useChainId, useReadContract } from 'wagmi';
import { burstFactoryAbi } from '@/config/abi/index';
import { useCallback, useEffect, useState } from 'react';
import { ChainId } from '@/config/chains';
import { Address, ReadContractErrorType } from 'viem';
import { CurveDetails } from '@/config/types';

const useGetAllCurveV2Details = (
  burstFactoryAddress: Address,
): [CurveDetails[], boolean, ReadContractErrorType | null, () => void] => {
  const activeChainId: ChainId = useChainId();
  const [allCurveDetails, setAllCurveDetails] = useState<CurveDetails[]>([]);

  // Prepare the contracts array for useReadContracts
  const { data, isLoading, error, refetch } = useReadContract({
    address: burstFactoryAddress,
    abi: burstFactoryAbi,
    functionName: 'getAllCurves',
    chainId: activeChainId,
  });

  const refetchCurveDetails = useCallback(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (data) {
      const curveDetails: CurveDetails[] = data.map((curveDetail) => {
        if (curveDetail) {
          return {
            index: curveDetail.index,
            curveStyle: curveDetail.curveData.curveStyle,
            distribution: curveDetail.distribution as bigint[],
            binStepScaleFactor: curveDetail.curveData.binStepScaleFactor as bigint[],
            percentOfLP: curveDetail.curveData.percentOfLP as bigint,
            avaxAtLaunch: curveDetail.curveData.avaxAtLaunch as bigint,
            basePrice: curveDetail.curveData.basePrice as bigint,
          };
        } else {
          return null;
        }
      });

      setAllCurveDetails(curveDetails.filter((curve) => curve !== null));
    }
    if (error) {
      console.error('Error fetching burst token infos:', error);
    }
  }, [data]);

  return [allCurveDetails, isLoading, error, refetchCurveDetails];
};

export default useGetAllCurveV2Details;
