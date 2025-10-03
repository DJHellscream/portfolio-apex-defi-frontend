import { useContext } from 'react';
import { BurstFactoryTokensContext, BurstFactoryTokensContextType } from '../contexts/BurstFactoryTokenContext';

const useBurstFactoryTokens = (): BurstFactoryTokensContextType => {
  const context = useContext(BurstFactoryTokensContext);
  if (context === undefined) {
    throw new Error('useBurstFactoryTokens must be used within a BurstFactoryTokensProvider');
  }
  return context;
};

export default useBurstFactoryTokens;
