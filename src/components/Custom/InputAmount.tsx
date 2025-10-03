import { Skeleton, Typography } from '@mui/material';
import { InputAdornment } from '@mui/material';
import { Box } from '@mui/material';
import { TextField } from '@mui/material';
import TokenLogo from './TokenLogo';
import { AccountBalanceWalletTwoTone } from '@mui/icons-material';
import { Address } from 'viem';
import { toDisplay } from '@/functions/toDisplayValue';
import { toEther, toWei } from 'thirdweb';

interface InputAmountProps {
  value: string;
  onChange: (value: string) => void;
  tokenAddress: Address;
  tokenSymbol?: string;
  balance?: bigint;
  isLoadingBalance?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  helperText?: string;
  error?: boolean;
  color?: string;
}

const InputAmount = ({
  value,
  onChange,
  tokenAddress,
  tokenSymbol,
  balance,
  isLoadingBalance,
  disabled,
  readOnly,
  helperText,
  error,
  color,
}: InputAmountProps) => {
  function validateInput(value: string) {
    if (value === '' || value === '0' || /^\d*\.?\d*$/.test(value)) {
      onChange(value);
    }
  }

  function isANumber(value: string) {
    return !isNaN(Number(value));
  }

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
      <TextField
        label=""
        variant="outlined"
        value={value}
        fullWidth
        placeholder="0.0"
        onChange={(event) => {
          const value = event.target.value;
          validateInput(value);
        }}
        InputProps={{
          sx: {
            color: color ?? 'text.primary',
          },
          endAdornment: (
            <InputAdornment position="end">
              <TokenLogo tokenAddress={tokenAddress} alt="token logo" />
              <Typography variant="body1" color={'text.primary'}>
                {tokenSymbol}
              </Typography>
            </InputAdornment>
          ),
          readOnly: readOnly,
        }}
        error={value !== '' && isANumber(value) && balance ? toWei(value) > balance || error : false}
        helperText={
          value !== '' && isANumber(value) && balance && toWei(value) > balance ? 'Insufficient balance' : helperText
        }
        FormHelperTextProps={{
          sx: {
            fontSize: '1rem',
            fontWeight: 400,
          },
        }}
        disabled={disabled}
      />

      <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
        <AccountBalanceWalletTwoTone color="primary" sx={{ marginRight: 1 }} />
        {isLoadingBalance ? (
          <Skeleton width={'50px'} />
        ) : (
          <Typography
            sx={{
              cursor: 'pointer',
              '&:hover': { textDecoration: 'underline', color: 'primary.main' },
              color: 'text.primary',
            }}
            variant="body2"
            onClick={() => onChange(toEther(balance ?? 0n))}
          >
            {toDisplay(balance ?? 0n)}
          </Typography>
        )}
      </Box>
    </Box>
  );
};

export default InputAmount;
