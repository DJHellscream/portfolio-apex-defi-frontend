import { ApexToken } from '@/components/TradeV2/types';
import { ChainId } from '@/config/chains';
import ADDRESSES from '@/config/constants/contracts';

export function getTokenLogoUrl(token: ApexToken | null): string {
  const chainId = token?.chainId as ChainId;
  if (token?.address && token.chainId && token.address === ADDRESSES.WNATIVE_ADDRESS[chainId]) {
    return token.logoURI || '/images/token-logo-placeholder.svg';
  }
  const gateway = import.meta.env.VITE_PUBLIC_GATEWAY_URL || 'https://ipfs.io/ipfs/';
  return token?.logoURI ? `${gateway}${token.logoURI.split('://')[1]}` : '/images/token-logo-placeholder.svg';
}
