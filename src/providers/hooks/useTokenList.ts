import { useContext } from 'react';
import { TokenListContext, TokenListContextValue } from '../contexts/TokenListContext';

/**
 * Custom hook to access the TokenList context
 * @returns The TokenList context value
 */
export const useTokenList = (): TokenListContextValue => {
  const context = useContext(TokenListContext);

  if (context === undefined) {
    throw new Error('useTokenList must be used within a TokenListProvider');
  }

  return context;
};
