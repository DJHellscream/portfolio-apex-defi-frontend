import { useReadContract } from 'wagmi';
import { ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import ADDRESSES from '@/config/constants/contracts';
import { xBifkn314Abi } from '@/config/abi';

const useGetTotalAssets = (): [bigint | undefined, boolean, ReadContractErrorType | null] => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;
  const xAPEXAddress = ADDRESSES.xAPEX_ADDRESS[activeChainId];

  const assets = useReadContract({
    abi: xBifkn314Abi,
    chainId: activeChainId,
    address: xAPEXAddress,
    functionName: 'totalAssets',
    args: [],
  });

  return [assets.data, assets.isLoading, assets.error];
};

export default useGetTotalAssets;
