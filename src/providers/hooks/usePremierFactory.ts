import { useContext } from 'react';
import { PremierFactoryContext, PremierFactoryContextType } from '../contexts/PremierFactoryContext';

const usePremierFactory = (): PremierFactoryContextType => {
  const context = useContext(PremierFactoryContext);
  if (context === undefined) {
    throw new Error('usePremierFactory must be used within a PremierFactoryProvider');
  }
  return context;
};

export default usePremierFactory;
