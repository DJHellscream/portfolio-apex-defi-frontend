import { useChainId, useReadContracts, UseReadContractsReturnType } from 'wagmi';
import { burstFactoryAbi } from '@/config/abi/index';
import { useCallback, useEffect, useState } from 'react';
import { ChainId } from '@/config/chains';
import { Address } from 'viem';
import { CurveDetails } from '@/config/types';
import { dexSelectableChainList } from '@/config/constants/constants';

const useGetAllCurveDetails = (
  burstFactoryAddress: Address,
  indexes: number[],
): [CurveDetails[], boolean, Error | null, () => void] => {
  const activeChainId: ChainId = useChainId();
  const [allCurveDetails, setAllCurveDetails] = useState<CurveDetails[]>([]);
  const dexSelectable = dexSelectableChainList.includes(activeChainId);
  const functionName = dexSelectable ? 'getAllCurves' : 'getCurve';
  const numOfContracts = dexSelectable ? [1] : indexes;
  const contracts = numOfContracts.map((index) => ({
    address: burstFactoryAddress,
    abi: burstFactoryAbi,
    functionName: functionName,
    args: dexSelectable ? undefined : [index],
    chainId: activeChainId,
    index: index,
  }));

  // Call useReadContracts with the prepared contracts array
  const {
    data,
    isLoading,
    error: readError,
    refetch,
  }: UseReadContractsReturnType<CurveDetails[]> = useReadContracts({
    contracts,
  });

  const refetchCurveDetails = useCallback(() => {
    refetch();
  }, [refetch]);

  useEffect(() => {
    if (data) {
      const curveDetails: CurveDetails[] = data
        .map((curveDetail, index) => {
          if (Array.isArray(curveDetail.result) && !dexSelectable) {
            return {
              index: contracts[index].index,
              curveStyle: undefined,
              distribution: curveDetail.result[0] as bigint[],
              binStepScaleFactor: curveDetail.result[1] as bigint[],
              percentOfLP: curveDetail.result[2] as bigint,
              avaxAtLaunch: curveDetail.result[3] as bigint,
              basePrice: curveDetail.result[4] as bigint,
            };
          } else if (Array.isArray(curveDetail.result) && dexSelectable) {
            return curveDetail.result.map((curve) => ({
              index: curve.index,
              curveStyle: curve.curveData.curveStyle,
              distribution: curve.distribution as bigint[],
              binStepScaleFactor: curve.curveData.binStepScaleFactor as bigint[],
              percentOfLP: curve.curveData.percentOfLP as bigint,
              avaxAtLaunch: curve.curveData.avaxAtLaunch as bigint,
              basePrice: curve.curveData.basePrice as bigint,
            }));
          } else {
            return null;
          }
        })
        .flat()
        .filter((curve): curve is CurveDetails => curve !== null && curve !== undefined);

      setAllCurveDetails(curveDetails);
    }
    if (readError) {
      console.error('Error fetching burst token infos:', readError);
    }
  }, [data, activeChainId, dexSelectable]);

  return [allCurveDetails, isLoading, readError, refetchCurveDetails];
};

export default useGetAllCurveDetails;
