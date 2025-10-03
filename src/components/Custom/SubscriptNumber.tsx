import React from 'react';

interface Props {
  value: number;
  precision?: number;
  fixed?: number;
}

const formatValue = (value: number, precision: number = 4, fixed: number = 2): React.ReactNode => {
  let valueStr;

  if (Math.abs(value) < 1) {
    valueStr = value.toPrecision(precision);
  } else {
    valueStr = value.toLocaleString(undefined, {
      minimumFractionDigits: 0,
      maximumFractionDigits: fixed,
    });
  }

  // Handle scientific notation
  const scientificMatch = valueStr.match(/(-?\d+(\.\d+)?)[eE]([+-]?\d+)/);
  if (scientificMatch) {
    const [_, significantDigits, , exponent] = scientificMatch;
    const numZeros = Math.abs(parseInt(exponent, 10)) - 1;

    // Show full number if the subscript would be 3 or less
    if (numZeros <= 2) {
      return value.toLocaleString(undefined, {
        minimumFractionDigits: 0,
        maximumFractionDigits: precision,
      });
    }

    return (
      <span>
        0.0<sub>{numZeros}</sub>
        {significantDigits.replace('.', '')}
      </span>
    );
  }

  // Handle small numbers with leading zeros
  const smallNumberMatch = valueStr.match(/^(0\.0*)([1-9][0-9]*)$/);
  if (smallNumberMatch) {
    const [_, leadingZeros, significantDigits] = smallNumberMatch;
    const numZeros = leadingZeros.length - 2; // Subtract 2 to account for "0."

    // Show full number if the subscript would be 3 or less
    if (numZeros <= 2) {
      return value.toLocaleString(undefined, {
        minimumFractionDigits: 0,
        maximumFractionDigits: precision,
      });
    }

    // Don't apply toLocaleString to the significant digits part
    return (
      <span>
        0.0<sub>{numZeros}</sub>
        {significantDigits}
      </span>
    );
  }

  return valueStr;
};

const SubscriptNumber: React.FC<Props> = ({ value, precision, fixed }) => {
  return <span>{formatValue(value, precision, fixed)}</span>;
};

export default SubscriptNumber;
