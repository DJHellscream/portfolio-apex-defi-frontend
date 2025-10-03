import { useReadContract } from 'wagmi';
import { Address } from 'viem';
import { PREMIER_ABI } from '@/config/abi';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { useCallback, useEffect, useState } from 'react';

const useGetLaunchFee = (premierAddress: Address | undefined): [bigint | undefined] => {
  const account = useActiveWalletContext();
  const activeChainId = account?.chainId;
  const [launchFee, setLaunchFee] = useState<bigint | undefined>();

  const readLaunchFee = useReadContract({
    abi: PREMIER_ABI,
    address: premierAddress,
    chainId: activeChainId,
    functionName: 'launchFee',
  });

  const refetchLaunchFee = useCallback(() => {
    readLaunchFee.refetch();
  }, [readLaunchFee.refetch]);

  useEffect(() => {
    if (readLaunchFee.data) {
      setLaunchFee(readLaunchFee.data);
    }
  }, [readLaunchFee.data]);

  return [launchFee];
};

export default useGetLaunchFee;
