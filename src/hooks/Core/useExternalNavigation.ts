import { ChainId } from '@/config/chains';
import { EXPLORER_URLS, EXPLORER_URLS_TX } from '@/config/constants/constants';
import { useCallback } from 'react';
import { Address } from 'viem';
import { useChainId } from 'wagmi';

// Custom hook that provides a navigation function
export function useExternalNavigation() {
  const chainId = useChainId();
  const blockExplorer = EXPLORER_URLS.EXPLORER_URL[chainId as ChainId];
  const txnBlockExplorer = EXPLORER_URLS_TX.EXPLORER_URL[chainId as ChainId];
  // Encapsulating navigation logic in a useCallback hook
  // to ensure the function is memoized
  const handleNavigation = useCallback(
    (tokenAddress: Address, isTxn?: boolean) => {
      if (tokenAddress) {
        const url = (isTxn ? txnBlockExplorer : blockExplorer) + tokenAddress;
        window.open(url, '_blank', 'noopener,noreferrer');
      }
    },
    [blockExplorer, txnBlockExplorer],
  );

  return handleNavigation;
}
