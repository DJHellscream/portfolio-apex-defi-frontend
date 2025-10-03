import { PremierInfo } from '@/config/types';
import { createContext } from 'react';

export interface PremierFactoryContextType {
  allPremierInfo: PremierInfo[];
  isLoading: boolean;
  error: Error | null;
  refetchAllPremier: () => void;
}

export const PremierFactoryContext = createContext<PremierFactoryContextType | undefined>(undefined);
