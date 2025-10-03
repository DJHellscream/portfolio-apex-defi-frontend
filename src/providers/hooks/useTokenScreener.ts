import TokenScreenerContext from '../contexts/TokenScreenerContext';

import { useContext } from 'react';

const useTokenScreener = () => {
  const context = useContext(TokenScreenerContext);
  if (context === undefined) {
    throw new Error('useTokenScreener must be used within a TokenScreenerProvider');
  }
  return context;
};

export default useTokenScreener;
