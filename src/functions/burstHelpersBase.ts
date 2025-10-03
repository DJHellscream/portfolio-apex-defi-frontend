import { CurveDetails } from '@/config/types';
import { formatEther } from 'viem';

export function getEthToLaunchOptions(curveDetails: CurveDetails[]): number[] {
  if (!curveDetails) return [];
  if (curveDetails.length === 0) return [];

  const amounts: number[] = [];
  let lastRoundedAmount = 0;

  for (const curveDetail of curveDetails) {
    if (curveDetail && curveDetail.avaxAtLaunch) {
      const formattedAmount = Number(formatEther(curveDetail.avaxAtLaunch));
      let roundedAmount = 0;

      if (formattedAmount < 5) {
        // For values < 5, round to the nearest 0.5
        roundedAmount = Math.round(formattedAmount * 2) / 2;
      } else if (formattedAmount <= 15) {
        // For values between 5 and 15, round to the nearest whole number
        roundedAmount = Math.round(formattedAmount);
      } else if (formattedAmount <= 100) {
        // For values between 15 and 100, round to the nearest 5
        roundedAmount = Math.round(formattedAmount / 5) * 5;
      } else {
        // For values > 100, round to the nearest 10
        roundedAmount = Math.round(formattedAmount / 10) * 10;
      }

      if (roundedAmount !== lastRoundedAmount) {
        lastRoundedAmount = roundedAmount;
        amounts.push(roundedAmount);
      }
    }
  }

  return amounts;
}

export function getCurveIndexBase(
  curveDetails: CurveDetails[],
  burstAmount: number,
  curveStyleIndex: number,
): number | null {
  if (!curveDetails || curveDetails.length === 0) return null;

  const curveIndex = curveDetails.find((curveDetail) => {
    if (curveDetail && curveDetail.avaxAtLaunch) {
      const formattedAmount = Number(formatEther(curveDetail.avaxAtLaunch));
      let roundedAmount = 0;

      if (formattedAmount < 5) {
        // For values < 5, round to the nearest 0.5
        roundedAmount = Math.round(formattedAmount * 2) / 2;
      } else if (formattedAmount <= 15) {
        // For values between 5 and 15, round to the nearest whole number
        roundedAmount = Math.round(formattedAmount);
      } else if (formattedAmount <= 100) {
        // For values between 15 and 100, round to the nearest 5
        roundedAmount = Math.round(formattedAmount / 5) * 5;
      } else {
        // For values > 100, round to the nearest 10
        roundedAmount = Math.round(formattedAmount / 10) * 10;
      }

      // Match the rounded amount and curve style index
      return roundedAmount === burstAmount && curveStyleIndex === curveDetail.curveStyle;
    }
    return false;
  });

  return curveIndex?.index || null;
}
