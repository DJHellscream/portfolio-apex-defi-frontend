import { useReadContract } from 'wagmi';
import { ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import ADDRESSES from '@/config/constants/contracts';
import { xBifkn314Abi } from '@/config/abi';

const usePreviewRedeem = (shares: bigint): [bigint | undefined, boolean, ReadContractErrorType | null] => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;
  const xAPEXAddress = ADDRESSES.xAPEX_ADDRESS[activeChainId];

  const redeem = useReadContract({
    abi: xBifkn314Abi,
    chainId: activeChainId,
    address: xAPEXAddress,
    functionName: 'previewRedeem',
    args: [shares],
    query: { refetchInterval: 30000 },
  });

  return [redeem.data, redeem.isLoading, redeem.error];
};

export default usePreviewRedeem;
