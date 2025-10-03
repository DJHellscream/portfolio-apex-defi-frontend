import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Address } from 'viem';

// Custom hook that provides a navigation function
export function useHandleNavigation() {
  const navigate = useNavigate();

  // Encapsulating navigation logic in a useCallback hook
  // to ensure the function is memoized
  const handleNavigation = useCallback(
    (page: string, tokenAddress: Address) => {
      // Navigate to the trade page with the token address
      if (tokenAddress) navigate(`/${page}/${tokenAddress}`);
    },
    [navigate],
  );

  return handleNavigation;
}
