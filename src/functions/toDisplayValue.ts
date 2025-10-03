import { formatEther, formatUnits } from 'viem';

const thresholds = [
  { value: 1_000_000_000_000_000_000, suffix: 'Qn' },
  { value: 1_000_000_000_000_000, suffix: 'q' },
  { value: 1_000_000_000_000, suffix: 't' },
  { value: 1_000_000_000, suffix: 'b' },
  { value: 1_000_000, suffix: 'm' },
  { value: 1_000, suffix: 'k' },
  { value: 1, suffix: '' },
];

export function numberToDisplay(value: number, decimals?: number): string {
  return value.toLocaleString(undefined, { maximumFractionDigits: decimals ?? 4 });
}

export function toDisplay(value: bigint, decimals?: number): string {
  return parseFloat(formatEther(value)).toFixed(decimals ?? 4);
}

export function toDisplayUnits(value: bigint, decimals: number, fixedDecimals?: number): string {
  return parseFloat(formatUnits(value, decimals)).toFixed(fixedDecimals ?? 4);
}

export function bigIntToShortScale(value: bigint): string {
  const formattedValue = Number(formatEther(value));

  return toShortScale(formattedValue);
}

export function bigIntToShortScaleUnits(value: bigint, decimals: number): string {
  const formattedValue = Number(formatUnits(value, decimals));

  return toShortScale(formattedValue);
}

export function numberToShortScale(value: number): string {
  return toShortScale(value);
}

function toShortScale(value: number): string {
  if (value === 0) {
    return '0';
  }
  if (value < 1) {
    return value.toFixed(2).toString();
  }

  for (const { value: threshold, suffix } of thresholds) {
    if (value >= threshold) {
      const scaledValue = value / threshold;
      const fixed = suffix === '' ? 2 : 2;
      return `${scaledValue.toFixed(fixed)}${suffix}`;
    }
  }

  return value.toString();
}

export function formatNumber(number: string) {
  const num = parseFloat(number);

  if (isNaN(num)) {
    throw new Error('Invalid number');
  }

  if (Math.abs(num) < 1) {
    // Format with 4 significant digits
    return num.toPrecision(4);
  } else {
    // Format with all whole numbers and 2 decimal places
    return num.toFixed(2);
  }
}

export function formatNumberWithDecimals(number: string, decimals: number): string {
  const num = parseFloat(number);
  const fixedDecimals = decimals ?? 2;

  if (isNaN(num)) {
    throw new Error('Invalid number');
  }

  if (Math.abs(num) < 1) {
    // Format with 4 significant digits
    return num.toPrecision(fixedDecimals);
  } else {
    // Format with all whole numbers and 2 decimal places
    return num.toFixed(fixedDecimals);
  }
}
// Path: src/components/Trade/Trade.tsx
