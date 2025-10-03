import { Address } from 'viem';
import { ApexToken } from '@/components/TradeV2/types';

export function getLogoFromTokenList(tokenAddress: Address, apexTokenList: ApexToken[]): string {
  const token = apexTokenList?.find((option) => option.address === tokenAddress);
  // if found return token otherwise return default logo
  return token ? token.logoURI : '/images/token-logo-placeholder.svg';
}
