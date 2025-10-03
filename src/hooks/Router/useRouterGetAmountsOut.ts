import { useReadContract } from 'wagmi';
import { bifkn314RouterV2Abi } from '@/config/abi/index';
import ADDRESSES from '@/config/constants/contracts';
import { Address, ReadContractErrorType } from 'viem';
import { ChainId } from '@/config/chains';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

const useRouterGetAmountsOut = (
  amountIn: bigint,
  path: Address[],
  enabled: boolean,
): { amounts: bigint[]; isLoading: boolean; error: ReadContractErrorType | null } => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;
  const ROUTER_V2_ADDRESS = ADDRESSES.ROUTER_V2_ADDRESS[activeChainId];

  const {
    data: amountsOut,
    isLoading: isGetAmountsOutLoading,
    error: getAmountsOutError,
  } = useReadContract({
    abi: bifkn314RouterV2Abi,
    address: ROUTER_V2_ADDRESS,
    chainId: activeChainId,
    functionName: 'getAmountsOut',
    args: [amountIn, path],
    query: {
      enabled: enabled,
    },
  });

  return {
    amounts: amountsOut as bigint[],
    isLoading: isGetAmountsOutLoading,
    error: getAmountsOutError as ReadContractErrorType | null,
  };
};

export default useRouterGetAmountsOut;
