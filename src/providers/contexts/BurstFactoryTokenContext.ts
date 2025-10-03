import { createContext } from 'react';
import { BurstTokenInfo, CurveDetails } from '@/config/types';

export interface BurstFactoryTokensContextType {
  nativePriceUSD: string;
  burstTokenInfo: BurstTokenInfo[];
  curveDetails: CurveDetails[];
  isLoading: boolean;
  error: Error | null;
  refreshBurstTokenInfo: () => void;
}

export const BurstFactoryTokensContext = createContext<BurstFactoryTokensContextType | undefined>(undefined);
