import dayjs from 'dayjs';
import { PremierCalculatedState, PremierDetails, PremierState } from '@/config/types';

const isAfter = (time?: bigint) => {
  if (!time) return false;
  const startTimestamp = Number(time) * 1000;
  return dayjs().isSame(startTimestamp) || dayjs().isAfter(startTimestamp);
};

const isBefore = (time?: bigint) => {
  if (!time) return false;
  const startTimestamp = Number(time) * 1000;
  return dayjs().isBefore(startTimestamp);
};

export function getCalculatedState(
  premierDetails: PremierDetails | undefined,
  currentState: PremierState | undefined,
): PremierCalculatedState {
  if (!premierDetails || !currentState) {
    return PremierCalculatedState.NotReadyForDisplay;
  }

  const { startTime, duration } = premierDetails;

  // Upcoming
  if (
    isBefore(startTime) &&
    (currentState === PremierState.Approved || currentState === PremierState.TokensDeposited)
  ) {
    return PremierCalculatedState.Upcoming;
  }

  // Is Active
  if (isAfter(startTime) && (currentState === PremierState.Active || currentState === PremierState.TokensDeposited)) {
    return PremierCalculatedState.Active;
  }

  // is complete if after the end time or all tokens are sold
  if (
    isAfter((startTime ?? 0n) + (duration ?? 0n)) ||
    (premierDetails.totalTokenSold &&
      premierDetails.amountOfTokensToSell &&
      premierDetails.totalTokenSold >= premierDetails.amountOfTokensToSell)
  ) {
    return PremierCalculatedState.Complete;
  }

  return PremierCalculatedState.NotReadyForDisplay;
}
