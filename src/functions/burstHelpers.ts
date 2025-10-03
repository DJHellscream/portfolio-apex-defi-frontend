import { BinDetails, BurstTokenInfo, CurveDetails } from '@/config/types';
import { formatEther, parseEther } from 'viem';

export const tokensPerAvax = (
  token?: BurstTokenInfo,
  curveDetails?: CurveDetails,
  binDetails?: BinDetails,
): bigint[] => {
  if (!token || !curveDetails || !binDetails) return [];

  if (token.currentIndex === undefined || token.initialSupply === undefined) return [];
  // If the distribution length does not match the binTokens length, return an empty array
  if (binDetails.binTokens.length !== curveDetails.distribution.length) return [];

  const tokensPerAvaxPerBin: bigint[] = [];

  for (let currentIndex = 0; currentIndex < binDetails.binTokens.length; currentIndex++) {
    const distribution = BigInt(curveDetails.distribution[currentIndex]);

    const scaledBasePrice =
      (curveDetails.basePrice * BigInt(curveDetails.binStepScaleFactor[currentIndex])) / BigInt(100);

    const fullBinTokens = (distribution * BigInt(token.initialSupply)) / BigInt(10000);
    const fullBinAvax = (distribution * scaledBasePrice) / BigInt(100);

    if (fullBinAvax === BigInt(0)) {
      tokensPerAvaxPerBin.push(BigInt(0)); // Avoid division by zero
    } else {
      const tokensPerAvax = (fullBinTokens * parseEther('1')) / fullBinAvax;
      tokensPerAvaxPerBin.push(tokensPerAvax);
    }
  }

  return tokensPerAvaxPerBin;
};

/**
 * Calculates the estimated tokens received for a given amount of AVAX.
 * @param avaxAmount The amount of AVAX the user wants to spend (in Ether).
 * @param token Token information (BurstTokenInfo).
 * @param curveDetails Curve configuration with distribution and scale factors.
 * @param binDetails Bin details containing the current bin state.
 * @returns The estimated number of tokens the user will receive.
 */
export const quoteTokensForAvax = (
  avaxAmount: bigint,
  token?: BurstTokenInfo,
  curveDetails?: CurveDetails,
  binDetails?: BinDetails,
): bigint => {
  if (!token || !curveDetails || !binDetails) return BigInt(0);

  if (
    token.currentIndex === undefined ||
    token.initialSupply === undefined ||
    binDetails.binTokens.length !== curveDetails.distribution.length
  ) {
    return BigInt(0);
  }

  let remainingAvax = avaxAmount;
  let totalTokens = BigInt(0);

  for (let currentIndex = Number(token.currentIndex); currentIndex < binDetails.binTokens.length; currentIndex++) {
    const distribution = BigInt(curveDetails.distribution[currentIndex]);

    // Calculate the scaled base price for this bin
    const scaledBasePrice =
      (curveDetails.basePrice * BigInt(curveDetails.binStepScaleFactor[currentIndex])) / BigInt(100);

    // Calculate the full bin's token and AVAX values
    const fullBinTokens = (distribution * BigInt(token.initialSupply)) / BigInt(10000);
    const fullBinAvax = (distribution * scaledBasePrice) / BigInt(100);

    // Determine how many tokens we can buy with the remaining AVAX
    if (remainingAvax >= fullBinAvax) {
      // If we can buy the entire bin, take all the tokens from it
      totalTokens += fullBinTokens;
      remainingAvax -= fullBinAvax; // Deduct the AVAX used to buy this bin
    } else {
      // If we can't buy the entire bin, calculate partial tokens
      const partialTokens = (fullBinTokens * remainingAvax) / fullBinAvax;
      totalTokens += partialTokens;
      remainingAvax = BigInt(0); // No AVAX left to spend
      break; // Exit the loop as all AVAX is spent
    }
  }

  // Need to factor in a fee here
  totalTokens = (totalTokens * BigInt(10000)) / BigInt(9900); // 1% fee
  return totalTokens;
};

/**
 * Calculates the estimated AVAX required for a given amount of tokens.
 * @param tokenAmount The amount of tokens the user wants to buy.
 * @param token Token information (BurstTokenInfo).
 * @param curveDetails Curve configuration with distribution and scale factors.
 * @param binDetails Bin details containing the current bin state.
 * @returns The estimated AVAX required.
 */
export const quoteAvaxForTokens = (
  tokenAmount: bigint,
  token?: BurstTokenInfo,
  curveDetails?: CurveDetails,
  binDetails?: BinDetails,
): bigint => {
  if (!token || !curveDetails || !binDetails) return BigInt(0);

  if (
    token.currentIndex === undefined ||
    token.initialSupply === undefined ||
    binDetails.binTokens.length !== curveDetails.distribution.length
  ) {
    return BigInt(0);
  }

  let remainingTokens = tokenAmount;
  let totalAvax = BigInt(0);

  // Iterate through bins starting from the current index
  for (let currentIndex = Number(token.currentIndex); currentIndex < binDetails.binTokens.length; currentIndex++) {
    const distribution = BigInt(curveDetails.distribution[currentIndex]);

    // Calculate the scaled base price for the current bin
    const scaledBasePrice =
      (curveDetails.basePrice * BigInt(curveDetails.binStepScaleFactor[currentIndex])) / BigInt(100);

    // Calculate the full bin's token and AVAX values
    const fullBinTokens = (distribution * BigInt(token.initialSupply)) / BigInt(10000);
    const fullBinAvax = (distribution * scaledBasePrice) / BigInt(100);

    if (remainingTokens >= fullBinTokens) {
      // If we need the entire bin, add its full AVAX value
      totalAvax += fullBinAvax;
      remainingTokens -= fullBinTokens; // Subtract the tokens taken from this bin
    } else {
      // Calculate the proportional AVAX required for the remaining tokens
      const proportionalAvax = (fullBinAvax * remainingTokens) / fullBinTokens;
      totalAvax += proportionalAvax;
      remainingTokens = BigInt(0); // All requested tokens have been accounted for
      break; // Exit the loop since all tokens are bought
    }
  }

  totalAvax = (totalAvax * BigInt(10000)) / BigInt(9900); // 1% fee

  return totalAvax;
};

export const fillPercentage = (token?: BurstTokenInfo, binDetails?: BinDetails): number => {
  if (!token || !binDetails) return 0;

  const currentTotal = Number(formatEther(binDetails?.binTokens?.reduce((a, b) => a + b, BigInt(0))));
  const initialSupply = Number(formatEther(token?.initialSupply ?? BigInt(0)));

  // Calculate the percentage of tokens that have been withdrawn
  const filledPercentage = ((initialSupply - currentTotal) / initialSupply) * 100;

  return filledPercentage;
};

export const getAvaxFilled = (binDetails?: BinDetails): number => {
  const avaxFilled = binDetails?.binAvax.reduce((a, b) => a + b, BigInt(0));

  return Number(formatEther(avaxFilled ?? 0n));
};

export function getDexName(dexId: string): string {
  return dexId === 'traderjoe'
    ? 'LFJ'
    : dexId === 'pangolin'
      ? 'Pangolin'
      : dexId === 'pharaoh'
        ? 'Pharaoh'
        : dexId === 'uniswap'
          ? 'Uniswap'
          : dexId === 'aerodrome'
            ? 'Aerodrome'
            : dexId === '0'
              ? 'Apex'
              : dexId;
}

export function getDexNumber(dexId: string): number {
  return dexId === 'traderjoe'
    ? 1
    : dexId === 'pharaoh'
      ? 2
      : dexId === 'pangolin'
        ? 3
        : dexId === 'aerodrome'
          ? 10
          : dexId === 'uniswap'
            ? 11
            : 0;
}

export function getAvaxToLaunchOptions(curveDetails: CurveDetails[]): number[] {
  if (!curveDetails) return [];
  if (curveDetails.length === 0) return [];

  const amounts: number[] = [];
  let lastRoundedAmount = 0;

  for (const curveDetail of curveDetails) {
    if (curveDetail && curveDetail.avaxAtLaunch) {
      const formattedAmount = Number(formatEther(curveDetail.avaxAtLaunch));
      // Round to the nearest 5
      const roundedAmount = Math.round(formattedAmount / 5) * 5;

      if (roundedAmount !== lastRoundedAmount) {
        lastRoundedAmount = roundedAmount;
        amounts.push(roundedAmount);
      }
    }
  }

  return amounts;
}

export function getCurveIndex(
  curveDetails: CurveDetails[],
  burstAmount: number,
  curveStyleIndex: number,
): number | null {
  if (!curveDetails) return 0;
  if (curveDetails.length === 0) return 0;

  const curveIndex = curveDetails.find((curveDetail) => {
    if (curveDetail && curveDetail.avaxAtLaunch) {
      const formattedAmount = Number(formatEther(curveDetail.avaxAtLaunch));
      // Round to the nearest 5
      const roundedAmount = Math.round(formattedAmount / 5) * 5;

      return roundedAmount === burstAmount && curveStyleIndex === curveDetail.curveStyle;
    }
    return false;
  });

  return curveIndex?.index || null;
}
