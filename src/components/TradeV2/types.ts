import { TokenReserves } from '@/config/types';
import { Address } from 'viem';

// Base token properties shared by all token types
export interface BaseApexToken {
  address: Address;
  name: string;
  symbol: string;
  decimals: number;
  balance?: bigint;
  balanceUSD?: number;
  displayBalance?: number;
  pricePerTokenInAvax?: bigint;
  pricePerTokenInUSD?: number;
  reserves?: TokenReserves;
  liquidityUSD?: number;
  chainId: number;
  logoURI: string;
  selectedVersion?: TokenVersion;
  tags: string[];
}

// Token types in the ecosystem
export type TokenVersion = 'erc20' | 'wrapped';

// Native ERC314 token (originally launched as ERC314)
export interface ApexNativeToken extends BaseApexToken {
  type: 'native';
}

// Wrapped token (ERC314 wrapper for an ERC20)
export interface ApexWrappedToken extends BaseApexToken {
  type: 'wrapped';
  wrapperAddress: Address;
  underlyingToken: {
    address: Address;
    name: string;
    symbol: string;
    decimals: number;
    balance?: bigint;
    balanceUSD?: number;
    displayBalance?: number;
  };
}

// Union type representing any token in the system
export type ApexToken = ApexNativeToken | ApexWrappedToken;

// Helper function to check if token is wrapped
export function isWrappedToken(token: ApexToken): token is ApexWrappedToken {
  return token.type === 'wrapped';
}
