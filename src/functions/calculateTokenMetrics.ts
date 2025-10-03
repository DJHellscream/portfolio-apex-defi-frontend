import { formatEther } from 'viem';
import { numberToShortScale } from './toDisplayValue';
import { TokenInfo } from '@/config/types';

export function calculatePriceUSD(tokenInfo: TokenInfo, priceUSD: string) {
  if (tokenInfo && priceUSD) {
    const result = parseFloat(calculatePrice(tokenInfo)) * parseFloat(priceUSD);
    if (!isNaN(result)) return result.toString();
    else return '0';
  }
  return '0';
}

export function calculatePriceUSDToNumber(tokenInfo: TokenInfo, priceUSD: string) {
  if (tokenInfo && priceUSD) {
    const result = parseFloat(calculatePrice(tokenInfo)) * parseFloat(priceUSD);
    if (!isNaN(result)) return result;
    else return 0;
  }
  return 0;
}

export function calculatePrice(tokenInfo: TokenInfo) {
  if (tokenInfo) {
    const result =
      parseFloat(formatEther(tokenInfo.reserves?.nativeReserve ?? 0n)) /
      parseFloat(formatEther(tokenInfo.reserves?.tokenReserve ?? 0n));
    if (!isNaN(result)) return result.toString();
    else return '0';
  }
  return '0';
}

export function calculateLiquidityUSD(tokenInfo: TokenInfo, priceUSD: string) {
  if (tokenInfo && priceUSD) {
    const result = parseFloat(formatEther(tokenInfo.reserves?.nativeReserve ?? 0n)) * parseFloat(priceUSD) * 2;
    if (!isNaN(result)) return numberToShortScale(result);
    else return '0';
  }
  return '0';
}

export function calculateLiquidityUSDToNumber(tokenInfo: TokenInfo, priceUSD: string) {
  if (tokenInfo && priceUSD) {
    const result = parseFloat(formatEther(tokenInfo.reserves?.nativeReserve ?? 0n)) * parseFloat(priceUSD) * 2;
    if (!isNaN(result)) return result;
    else return 0;
  }
  return 0;
}

export function calculateMarketCapUSD(
  tokenInfo: TokenInfo,
  priceUSD: string,
  burnBalance: { value: bigint } | undefined,
  deadBalance: { value: bigint } | undefined,
) {
  if (tokenInfo && priceUSD) {
    const totalSupply = tokenInfo.totalSupply ?? 0n;
    const supplyAfterBurn =
      totalSupply === 0n ? 0n : totalSupply - (burnBalance?.value ?? 0n) - (deadBalance?.value ?? 0n);
    const result = parseFloat(formatEther(supplyAfterBurn)) * parseFloat(calculatePriceUSD(tokenInfo, priceUSD));
    if (!isNaN(result)) return numberToShortScale(result);
    else return '0';
  }
  return '0';
}

export function calculateMarketCapUSDToNumber(
  tokenInfo: TokenInfo,
  priceUSD: string,
  burnBalance: { value: bigint } | undefined,
  deadBalance: { value: bigint } | undefined,
) {
  if (tokenInfo && priceUSD) {
    const totalSupply = tokenInfo.totalSupply ?? 0n;
    const supplyAfterBurn =
      totalSupply === 0n ? 0n : totalSupply - (burnBalance?.value ?? 0n) - (deadBalance?.value ?? 0n);
    const result = parseFloat(formatEther(supplyAfterBurn)) * parseFloat(calculatePriceUSD(tokenInfo, priceUSD));
    if (!isNaN(result)) return result;
    else return 0;
  }
  return 0;
}

export function calculateFDV(
  tokenInfo: TokenInfo,
  priceUSD: string,
  burnBalance: { value: bigint } | undefined,
  deadBalance: { value: bigint } | undefined,
) {
  if (tokenInfo && priceUSD) {
    const totalSupply = tokenInfo.totalSupply ?? 0n;
    const supplyAfterBurn =
      totalSupply === 0n ? 0n : totalSupply - (burnBalance?.value ?? 0n) - (deadBalance?.value ?? 0n);
    const result = parseFloat(formatEther(supplyAfterBurn)) * parseFloat(calculatePriceUSD(tokenInfo, priceUSD));
    if (!isNaN(result)) return numberToShortScale(result);
    else return '0';
  }
  return '0';
}

export function calculateFDVToNumber(
  tokenInfo: TokenInfo,
  priceUSD: string,
  burnBalance: { value: bigint } | undefined,
  deadBalance: { value: bigint } | undefined,
) {
  if (tokenInfo && priceUSD) {
    const totalSupply = tokenInfo.totalSupply ?? 0n;
    const supplyAfterBurn =
      totalSupply === 0n ? 0n : totalSupply - (burnBalance?.value ?? 0n) - (deadBalance?.value ?? 0n);
    const result = parseFloat(formatEther(supplyAfterBurn)) * parseFloat(calculatePriceUSD(tokenInfo, priceUSD));
    if (!isNaN(result)) return result;
    else return 0;
  }
  return 0;
}

/**
 * Calculates the total LP tokens and AVAX per LP token.
 * @param amountAvax The amount of AVAX provided.
 * @param amountToken The amount of tokens provided.
 * @returns An object containing total LP tokens and AVAX per LP token.
 */
export function calculateLiquidity(
  amountAvax: number,
  amountToken: number,
): { lpTokens: number; avaxPerLpToken: string } {
  // Ensure the input is non-negative and greater than zero
  if (amountAvax <= 0 || amountToken <= 0) {
    throw new Error('Amounts must be greater than zero.');
  }

  // Calculate total LP tokens as the square root of the product
  const lpTokens = Math.sqrt(amountAvax * amountToken);

  // Calculate AVAX per LP token
  const avaxPerLpToken = (amountAvax / lpTokens).toFixed(18);

  return { lpTokens, avaxPerLpToken };
}
