import { CandleData } from '@/config/types';

export interface PriceChange {
  '5m': number;
  '1H': number;
  '4H': number;
  '24H': number;
}

// ✅ Extended to match your netlify function periods
export const candlePeriods: Record<string, number> = {
  '1m': 60,
  '5m': 300,
  '15m': 900,
  '1H': 3600,
  '4H': 14400,
  '6H': 21600,
  '12H': 43200,
  '24H': 86400,
  '2D': 172800,
  '1W': 604800,
  '1M': 2592000,
};

export const calculatePriceChange = (currentPrice: number, pastPrice: number): number => {
  if (pastPrice === 0) return 0;
  return ((currentPrice - pastPrice) / pastPrice) * 100;
};

export const fillMissingCandlesForAllIntervals = (
  candleData: CandleData[],
  timeIntervals: Record<string, number>,
  currentTime: number,
): Record<string, CandleData[]> => {
  const filledCandlesByInterval: Record<string, CandleData[]> = {};
  const earliestTime = candleData[candleData.length - 1].time;

  Object.keys(timeIntervals).forEach((interval) => {
    const intervalSeconds = candlePeriods[interval];
    const filledCandles: CandleData[] = [];
    let previousCandle = candleData[0];

    for (let time = currentTime; time >= earliestTime; time -= intervalSeconds) {
      // ✅ Same logic as netlify function
      const existingCandle = candleData.find((candle) => candle.time <= time && candle.time > time - intervalSeconds);

      if (existingCandle) {
        filledCandles.push(existingCandle);
        previousCandle = existingCandle;
      } else {
        // ✅ Create synthetic candle (same as netlify function)
        filledCandles.push({
          id: `${interval}-${time}`,
          chain_id: previousCandle.chain_id,
          token: previousCandle.token,
          time: time,
          open: previousCandle.close,
          close: previousCandle.close,
          high: previousCandle.close,
          low: previousCandle.close,
          period: intervalSeconds,
          lastBlock: previousCandle.lastBlock,
          tokenVolume: '0',
          nativeVolume: '0',
          usdVolume: '0',
          openUSD: previousCandle.closeUSD,
          highUSD: previousCandle.closeUSD,
          lowUSD: previousCandle.closeUSD,
          closeUSD: previousCandle.closeUSD,
        });
      }
    }

    // Sort in descending order (most recent first)
    filledCandles.sort((a, b) => b.time - a.time);
    filledCandlesByInterval[interval] = filledCandles;
  });

  return filledCandlesByInterval;
};

export const fillMissingCandlesForSpecificPeriod = (
  candleData: CandleData[],
  period: number,
  currentTime: number,
): CandleData[] => {
  const filledCandles: CandleData[] = [];
  let currentTimeCursor = candleData[0].time;
  let previousCandle = candleData[0];
  const intervalSeconds = period;
  let i = 0;

  while (currentTimeCursor <= currentTime) {
    const existingCandle =
      candleData[i] &&
      candleData[i].time <= currentTimeCursor &&
      candleData[i].time < currentTimeCursor + intervalSeconds
        ? candleData[i]
        : null;

    if (existingCandle) {
      filledCandles.push(existingCandle);
      previousCandle = existingCandle;
      i++;
    } else {
      const syntheticCandle = {
        id: `${period}-${currentTimeCursor}`,
        chain_id: previousCandle.chain_id,
        token: previousCandle.token,
        time: currentTimeCursor,
        open: previousCandle.close,
        close: previousCandle.close,
        high: previousCandle.close,
        low: previousCandle.close,
        period: intervalSeconds,
        lastBlock: previousCandle.lastBlock,
        tokenVolume: '0',
        nativeVolume: '0',
        usdVolume: '0',
        openUSD: previousCandle.closeUSD,
        highUSD: previousCandle.closeUSD,
        lowUSD: previousCandle.closeUSD,
        closeUSD: previousCandle.closeUSD,
      };
      filledCandles.push(syntheticCandle);
    }

    currentTimeCursor += intervalSeconds;
  }

  return filledCandles;
};
