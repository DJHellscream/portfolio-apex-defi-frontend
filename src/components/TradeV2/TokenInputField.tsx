import { useState, useEffect, FunctionComponent, useMemo } from 'react';
import { Box, Link, Stack, Typography } from '@mui/material';
import { ApexToken, isWrappedToken } from './types';
import TokenSelector from './TokenSelectorV2';
import { formatUnits, parseUnits } from 'viem';
import { Address } from 'viem';
import useRouterGetAmountsOut from '@/hooks/Router/useRouterGetAmountsOut';

interface TokenInputFieldProps {
  label: string;
  token: ApexToken | null;
  amount: string;
  onAmountChange: (amount: string) => void;
  onSelectToken: () => void;
  inputToken?: ApexToken | null; // The other token in the pair (for output calculation)
  inputAmount?: string; // The amount in the other field (for output calculation)
  isOutput?: boolean;
  disabled?: boolean;
}

// Create a balance object interface
interface BalanceInfo {
  formatted: string;
  raw: string;
}

const TokenInputField: FunctionComponent<TokenInputFieldProps> = ({
  label,
  token,
  amount,
  onAmountChange,
  onSelectToken,
  inputToken,
  inputAmount,
  isOutput = false,
  disabled = false,
}) => {
  const [error, setError] = useState<string | null>(null);
  const [calculating, setCalculating] = useState<boolean>(false);

  const isWrapUnwrap =
    inputToken && token && inputToken.address === token.address && inputToken.selectedVersion !== token.selectedVersion;

  // Calculate USD value
  const calculateUsdValue = (amountStr: string, token: ApexToken): number => {
    if (!token || !amountStr || isNaN(parseFloat(amountStr))) return 0;

    const numAmount = parseFloat(amountStr);
    const tokenPrice = token.pricePerTokenInUSD || 0;

    return numAmount * tokenPrice;
  };

  const balance = useMemo<BalanceInfo>(() => {
    if (!token) return { formatted: '0', raw: '0' };

    let rawValue = '0';

    if (isWrappedToken(token) && token.underlyingToken && token.selectedVersion === 'erc20') {
      // For ERC20 version of wrapped tokens, use underlying token balance
      rawValue = formatUnits(token.underlyingToken.balance || 0n, token.underlyingToken.decimals) || '0';

      const formatted =
        token.underlyingToken.displayBalance?.toLocaleString(undefined, { maximumFractionDigits: 8 }) || '0';
      return { formatted, raw: rawValue };
    }

    // For normal tokens or ERC314 version, use token's balance
    rawValue = token.displayBalance?.toString() || '0';

    const formatted = token.displayBalance?.toLocaleString(undefined, { maximumFractionDigits: 8 }) || '0';
    return { formatted, raw: rawValue };
  }, [token, token?.selectedVersion]);

  // If this is an output field, calculate the output amount when the input changes
  const parsedAmountIn = useMemo(() => {
    if (!isOutput || !inputToken || !inputAmount || inputAmount === '0') return 0n;
    try {
      return parseUnits(inputAmount, inputToken.decimals);
    } catch (error) {
      console.error('Error parsing input amount:', error);
      return 0n;
    }
  }, [isOutput, inputToken, inputAmount]);

  // Get amount out using the hook (only if this is an output field)
  const {
    amounts,
    isLoading: isLoadingAmountOut,
    error: amountOutError,
  } = useRouterGetAmountsOut(
    parsedAmountIn,
    [inputToken?.address as Address, token?.address as Address],
    Boolean(isOutput && token && inputToken && parsedAmountIn > 0n && !isWrapUnwrap),
  );

  const finalOutputAmount = useMemo(() => {
    if (amounts && amounts.length > 0) {
      return amounts[amounts.length - 1];
    }
    return undefined;
  }, [amounts]);

  // Update the output amount when the calculation completes
  useEffect(() => {
    if (!isOutput) return;

    if (isWrapUnwrap) {
      // Determine decimals for input and output based on selectedVersion
      const getDecimals = (t: ApexToken | null) => {
        if (!t) return 18;
        if (isWrappedToken(t) && t.selectedVersion === 'erc20') {
          return t.underlyingToken.decimals;
        }
        return t.decimals;
      };

      const inputDecimals = getDecimals(inputToken);
      const outputDecimals = getDecimals(token);

      if (inputToken && token && inputAmount) {
        try {
          const inputBig = parseUnits(inputAmount, inputDecimals);
          let outputBig: bigint;
          if (inputDecimals > outputDecimals) {
            outputBig = inputBig / BigInt(10 ** (inputDecimals - outputDecimals));
          } else {
            outputBig = inputBig * BigInt(10 ** (outputDecimals - inputDecimals));
          }
          onAmountChange(formatUnits(outputBig, outputDecimals));
        } catch (e) {
          onAmountChange('');
        }
      } else {
        onAmountChange(inputAmount || '');
      }
      return;
    }

    setCalculating(isLoadingAmountOut);

    if (amountOutError) {
      console.error('Error getting amount out:', amountOutError);
      setError('Error calculating swap amount');
      onAmountChange('');
      return;
    }

    // Clear previous errors
    setError(null);

    // Format and set output amount when calculation completes
    if (token && finalOutputAmount !== undefined && !isLoadingAmountOut) {
      try {
        if (finalOutputAmount > 0n) {
          const formatted = formatUnits(finalOutputAmount, token.decimals);
          onAmountChange(formatted);
        } else if (parsedAmountIn > 0n) {
          // If we have input but zero output, it's likely due to insufficient liquidity
          setError('Insufficient liquidity for this trade');
          onAmountChange('0');
        }
      } catch (error) {
        console.error('Error formatting output amount:', error);
        onAmountChange('');
      }
    } else if (!inputAmount || parsedAmountIn <= 0n) {
      // Clear output if input is empty
      onAmountChange('');
    }
  }, [
    amounts,
    token,
    isLoadingAmountOut,
    amountOutError,
    inputAmount,
    parsedAmountIn,
    isOutput,
    onAmountChange,
    isWrapUnwrap,
  ]);

  // Handle input change with validation
  const handleInputChange = (value: string) => {
    // Don't allow changes for output fields or during calculation
    if (isOutput || (isOutput && calculating)) return;

    // Only allow numbers and one decimal point
    if (value === '' || value === '0' || /^\d*\.?\d*$/.test(value)) {
      onAmountChange(value);
    }
  };

  // Handler for setting maximum amount
  const handleSetMaxAmount = () => {
    // Only allow setting max for input fields, not output fields
    if (isOutput || disabled) return;

    // Set the amount to the user's full balance
    onAmountChange(balance.raw);
  };

  return (
    <Box sx={{ p: 1 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
        <Typography color="text.secondary" variant="body1">
          {label}
        </Typography>
        {token && (
          <Link
            component="button"
            variant="body2"
            onClick={handleSetMaxAmount}
            underline="hover"
            sx={{
              cursor: isOutput || disabled ? 'default' : 'pointer',
              color: 'text.secondary',
              '&:hover': {
                color: isOutput || disabled ? 'text.secondary' : 'primary.main',
              },
            }}
          >
            Balance: {balance.formatted}
          </Link>
        )}
      </Stack>

      <Stack direction="row" spacing={1} alignItems="center">
        <input
          type="text"
          value={amount}
          onChange={(e) => handleInputChange(e.target.value)}
          placeholder="0.0"
          disabled={disabled || (isOutput && calculating)}
          style={{
            border: 'none',
            outline: 'none',
            fontSize: '24px',
            background: 'transparent',
            width: '100%',
            color: error ? 'red' : 'white',
          }}
        />
        <TokenSelector token={token} onClick={onSelectToken} />
      </Stack>

      {/* USD Value Display */}
      {token && amount && parseFloat(amount) > 0 && (
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{
            mt: 0.5,
            fontSize: '14px',
            display: 'block',
          }}
        >
          ≈ $
          {calculateUsdValue(amount, token).toLocaleString(undefined, {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          })}
        </Typography>
      )}

      {error && (
        <Typography variant="caption" color="error" sx={{ mt: 0.5, display: 'block' }}>
          {error}
        </Typography>
      )}
    </Box>
  );
};

export default TokenInputField;
