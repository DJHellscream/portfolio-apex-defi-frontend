import React, { useState, useEffect } from 'react';
import {
  TextField,
  Button,
  CircularProgress,
  Stack,
  Typography,
  Card,
  CardContent,
  InputLabel,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import useCalculateSalt from '@/hooks/Core/useCalculateSalt';
import { Address, toHex } from 'viem';
import useGetDeterministicAddress from '@/hooks/Core/useGetDeterministicAddress';
import { red } from '@mui/material/colors';

interface DeterministicAddressProps {
  isBurst: boolean;
  onCalculationComplete: (calculatedSalt: Address) => void;
}

const generateRandomEVMAddress = () => {
  const chars = '0123456789abcdef';
  return '0x' + Array.from({ length: 40 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
};

const DeterministicAddress: React.FC<DeterministicAddressProps> = ({ isBurst, onCalculationComplete }) => {
  const [bytesDesired, setBytesDesired] = useState<number>(0);
  const [desiredPrefix, setDesiredPrefix] = useState<string>('');
  const [salt, setSalt] = useState(toHex('314', { size: 32 }));
  const [inputError, setInputError] = useState<string | null>(null); // Track input errors
  const [indefinite, setIndefinite] = useState<boolean>(false); // Track indefinite mode

  const formattedDesiredPrefix = '0x' + desiredPrefix.padEnd(40, '0');
  const [calculatedSalt, isLoading, error] = useCalculateSalt(
    formattedDesiredPrefix as `0x${string}`,
    bytesDesired,
    salt,
    isBurst,
  );
  const [calculatedAddress, isCalculatedAddressLoading, calculatedAddressError] = useGetDeterministicAddress(
    calculatedSalt,
    isBurst,
  );
  const [displayedAddress, setDisplayedAddress] = useState<string>('Calculating...');
  const [isAnimating, setIsAnimating] = useState<boolean>(true);
  const isMatch = displayedAddress.toLowerCase().startsWith('0x' + desiredPrefix.toLowerCase());

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isLoading || isCalculatedAddressLoading) {
      setIsAnimating(true);
      interval = setInterval(() => {
        setDisplayedAddress(generateRandomEVMAddress());
      }, 200); // Change every 200ms for a loading effect
    } else {
      setIsAnimating(false);
      if (error || calculatedAddressError) {
        setDisplayedAddress('Could not calculate...retry?');
      } else if (calculatedAddress) {
        if (calculatedAddress.toLowerCase().startsWith('0x' + desiredPrefix.toLowerCase())) {
          onCalculationComplete(calculatedSalt);
        }
        setDisplayedAddress(calculatedAddress);
      }
    }

    return () => {
      clearInterval(interval);
    };
  }, [isLoading, isCalculatedAddressLoading, error, calculatedAddressError, calculatedAddress]);

  useEffect(() => {
    let indefiniteInterval: NodeJS.Timeout;

    if (indefinite && !isLoading && !isCalculatedAddressLoading) {
      indefiniteInterval = setInterval(() => {
        if (!isMatch) {
          handleRetry();
        } else {
          clearInterval(indefiniteInterval);
        }
      }, 100); // Continuously retry without delay
    }

    return () => {
      clearInterval(indefiniteInterval);
    };
  }, [indefinite, isLoading, isCalculatedAddressLoading, isMatch]);

  const handleRetry = () => {
    const currentSaltValue = BigInt(salt);
    const incrementedSalt = currentSaltValue + BigInt(60000);
    setSalt(toHex(incrementedSalt, { size: 32 }));
  };

  const handlePrefixChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const prefix = e.target.value;

    // Reset error and bytesDesired if prefix is empty
    if (prefix === '') {
      setInputError(null);
      setBytesDesired(0);
      setDesiredPrefix(prefix);
      return;
    }

    const length = prefix.length;

    // Ensure prefix length is even and within range for bytesDesired (4, 6, 8, or 10 characters)
    if (length % 2 !== 0 || length < 4 || length > 10) {
      setInputError('Prefix must be 4, 6, 8, or 10 characters long.');
      setBytesDesired(0); // Reset bytesDesired if invalid
      setDesiredPrefix(prefix);
    } else {
      setInputError(null);
      setDesiredPrefix(prefix);

      // Set bytesDesired based on valid length
      switch (length) {
        case 4:
          setBytesDesired(2);
          break;
        case 6:
          setBytesDesired(3);
          break;
        case 8:
          setBytesDesired(4);
          break;
        case 10:
          setBytesDesired(5);
          break;
      }
    }
  };

  const isDisabled =
    desiredPrefix.length < 4 || // Disable if prefix length is less than 4
    isLoading || // Disable if loading
    isCalculatedAddressLoading || // Disable if address calculation is loading
    (!error && !calculatedAddressError && isMatch); // Disable if there's no error and it's a match

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <Stack direction="column" spacing={2} width={'100%'}>
        <InputLabel sx={{ color: 'text.primary' }} id="burst-amount-label">
          Custom Contract Prefix
        </InputLabel>
        <Stack direction="row" spacing={1} justifyContent="left" alignItems={'center'}>
          <TextField
            sx={{ width: 'fit-content' }}
            label=""
            placeholder="Desired Prefix"
            value={desiredPrefix}
            variant="outlined"
            onChange={handlePrefixChange}
            error={!!inputError}
            helperText={'Prefix must be 4, 6, 8, or 10 characters long.'} // Show error message if input is invalid
          />
          <Button onClick={handleRetry} variant="contained" color="primary" disabled={isDisabled}>
            Retry
          </Button>
          <FormControlLabel
            control={<Checkbox checked={indefinite} onChange={() => setIndefinite((prev) => !prev)} color="primary" />}
            label="until match is found"
          />
        </Stack>

        <TextField
          label="Deterministic Address"
          placeholder="Deterministic Address"
          value={displayedAddress}
          variant="outlined"
          sx={{
            '& .MuiInputBase-input.Mui-disabled': {
              WebkitTextFillColor: isMatch ? 'green' : red[700],
              fontWeight: 'bold',
            },
          }}
          fullWidth
          disabled
          InputProps={{
            endAdornment: isAnimating && <CircularProgress size={20} />,
          }}
        />
        <Card>
          <CardContent>
            <Stack direction={'column'} gap={1}>
              <Typography variant="body2" color="text.secondary">
                Optionally choose the prefix you would like to have for your token address.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Allowable characters are 0-9 and a-f.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Example: An input of 1a2b will generate a token address that starts with 0x1a2b.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                The more characters you provide, the harder it will be to find a match.
              </Typography>
              <Typography variant="body2" color="text.secondary">
                You can retry as many times as you like to find a match.
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      </Stack>
    </div>
  );
};

export default DeterministicAddress;
