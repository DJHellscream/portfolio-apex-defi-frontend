import { useChainId, useReadContract } from 'wagmi';
import { ChainId } from '../../config/chains';
import { burstFactoryAbi } from '../../config/abi';
import { Address, ReadContractErrorType } from 'viem';
import { useCallback, useEffect, useState } from 'react';
import { CurveDetails } from '@/config/types';

const useGetCurveDetails = (
  burstFactoryAddress: Address,
  curveIndex: number,
): [CurveDetails | null, boolean, ReadContractErrorType | null, () => void] => {
  const activeChainId: ChainId = useChainId();
  const [curveDetails, setCurveDetails] = useState<CurveDetails>(null);

  const readCurveDetails = useReadContract({
    abi: burstFactoryAbi,
    address: burstFactoryAddress,
    chainId: activeChainId,
    functionName: 'getCurve',
    args: [curveIndex],
  });

  const refreshCurveDetails = useCallback(() => {
    readCurveDetails.refetch();
  }, [readCurveDetails.refetch, curveIndex]);

  useEffect(() => {
    if (readCurveDetails.data) {
      setCurveDetails({
        index: curveIndex,
        distribution: readCurveDetails.data[0] as bigint[],
        binStepScaleFactor: readCurveDetails.data[1] as bigint[],
        percentOfLP: readCurveDetails.data[2] as bigint,
        avaxAtLaunch: readCurveDetails.data[3] as bigint,
        basePrice: readCurveDetails.data[4] as bigint,
      });
    }
  }, [readCurveDetails.data]);

  return [curveDetails, readCurveDetails.isLoading, readCurveDetails.error, refreshCurveDetails];
};

export default useGetCurveDetails;
