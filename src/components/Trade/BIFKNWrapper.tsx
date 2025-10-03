import React, { SetStateAction } from 'react';
import { Box, Skeleton, Stack, TextField, ToggleButton, ToggleButtonGroup, Tooltip, Typography } from '@mui/material';
import { Address, formatUnits, parseUnits } from 'viem';
import useGetAllowance from '@/hooks/Core/useGetAllowance';
import useGetWalletBalance from '@/hooks/Core/useGetWalletBalance';
import useGetWrapperFor314Token from '@/hooks/Core/useGetWrapperFor314Token';
import { AccountBalanceWalletTwoTone } from '@mui/icons-material';
import { toDisplay, toDisplayUnits } from '@/functions/toDisplayValue';
import { bifkn314WrapperAbi } from '@/config/abi';
import useGetOriginalTokenAddress from '@/hooks/Core/useGetOriginalTokenAddress';
import CustomApproveButton from '../Custom/CustomApproveButton';
import { ThirdwebTransactionData } from '@/config/types';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { client } from '@/client';

interface BIFKNWrapperProps {
  wrappedTokenAddress: Address; // Address of the BIFKN314 token
}

const BIFKNWrapper: React.FC<BIFKNWrapperProps> = ({ wrappedTokenAddress }) => {
  const account = useActiveWalletContext();
  const wrapText = 'APEX-IT';
  const unwrapText = 'UNWRAP';
  const [wrapMode, setWrapMode] = React.useState<'wrap' | 'unwrap'>('wrap');
  const [amount, setAmount] = React.useState<string>('');

  const [erc314balance, erc314symbol, erc314decimals, erc314isLoading, , erc314refreshBalance] =
    useGetWalletBalance(wrappedTokenAddress);

  const [wrapperAddress] = useGetWrapperFor314Token(wrappedTokenAddress);
  const [originalTokenAddress] = useGetOriginalTokenAddress(wrapperAddress);
  const [erc20Allowance] = useGetAllowance(originalTokenAddress, wrapperAddress);
  const [erc314Allowance] = useGetAllowance(wrappedTokenAddress, wrapperAddress);

  const [erc20balance, erc20symbol, erc20decimals, erc20isLoading, , erc20refreshBalance] =
    useGetWalletBalance(originalTokenAddress);

  const erc20decimalsFormatted = erc20decimals ?? 18;
  const erc314decimalsFormatted = erc314decimals ?? 18;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleWrapModeChange = (_: any, newMode: SetStateAction<'wrap' | 'unwrap'> | null) => {
    if (newMode !== null) {
      setWrapMode(newMode);
    }
  };

  function handleBalanceClick(): void {
    if (wrapMode === 'wrap') {
      setAmount(formatUnits(erc20balance ?? 0n, erc20decimalsFormatted));
    } else {
      setAmount(formatUnits(erc314balance ?? 0n, erc314decimalsFormatted));
    }
  }

  const handleWrapUnwrap = (): ThirdwebTransactionData => {
    const decimals = wrapMode === 'wrap' ? erc20decimalsFormatted : erc314decimalsFormatted;
    const value = parseUnits(amount, decimals);

    return {
      address: wrapperAddress as Address,
      abi: bifkn314WrapperAbi,
      chain: account.chain,
      method: wrapMode === 'wrap' ? 'wrap' : 'unwrap',
      params: [value],
      preparingMessage: wrapMode === 'wrap' ? 'Preparing wrap transaction...' : 'Preparing unwrap transaction...',
      pendingMessage: wrapMode === 'wrap' ? 'Wrapping tokens...' : 'Unwrapping tokens...',
      successMessage: wrapMode === 'wrap' ? 'Wrapped tokens successfully!' : 'Unwrapped tokens successfully!',
    };
  };

  function erc20NeedsApproval(): boolean {
    const approveAmount = amount === '' ? 0n : parseUnits(amount, erc20decimalsFormatted);

    if (approveAmount === 0n) return false;

    return erc20Allowance !== undefined && erc20Allowance < approveAmount;
  }

  function erc314NeedsApproval(): boolean {
    const approveAmount = amount === '' ? 0n : parseUnits(amount, erc314decimalsFormatted);

    if (approveAmount === 0n) return false;

    return erc314Allowance !== undefined && erc314Allowance < approveAmount;
  }

  const isWrapUnwrapDisabled =
    amount === '' ||
    amount === '0' ||
    (wrapMode === 'wrap' ? erc20Allowance === undefined : erc314Allowance === undefined) ||
    (wrapMode === 'wrap' ? erc20NeedsApproval() : erc314NeedsApproval());

  const displayApproval = wrapMode === 'wrap' ? erc20NeedsApproval() : erc314NeedsApproval();

  const handleWrapUnwrapConfirmed = () => {
    erc20refreshBalance();
    erc314refreshBalance();
    setAmount('');

    // play sound
    const audioSource = new Audio('/sounds/nooice.mp3');
    audioSource.play();
  };

  return (
    <>
      <Stack direction={'column'} spacing={2}>
        <Box>
          {erc20isLoading || erc314isLoading ? (
            <Skeleton width={'50px'} />
          ) : (
            <Typography variant="h5" color="textPrimary">
              {wrapMode === 'wrap' ? `${erc20symbol} to ${erc314symbol}` : `${erc314symbol} to ${erc20symbol}`}
            </Typography>
          )}
          <Typography variant="body2" color="textSecondary">
            Convert your tokens between ERC20 and ERC314
          </Typography>
        </Box>
        <ToggleButtonGroup color="primary" value={wrapMode} exclusive onChange={handleWrapModeChange} fullWidth>
          <Tooltip
            title="Wrap your tokens to Apex ERC314."
            PopperProps={{
              modifiers: [
                {
                  name: 'offset',
                  options: {
                    offset: [-5, -5], // Change the offset values as needed
                  },
                },
              ],
            }}
          >
            <ToggleButton value="wrap">{wrapText}</ToggleButton>
          </Tooltip>
          <Tooltip
            title="Unwrap your tokens from Apex ERC314."
            PopperProps={{
              modifiers: [
                {
                  name: 'offset',
                  options: {
                    offset: [-5, -5], // Change the offset values as needed
                  },
                },
              ],
            }}
          >
            <ToggleButton value="unwrap">{unwrapText}</ToggleButton>
          </Tooltip>
        </ToggleButtonGroup>
        <TextField
          fullWidth
          label={''}
          value={amount}
          placeholder="0.0"
          onChange={(e) => setAmount(e.target.value)}
          margin="normal"
          type="number"
        />
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
          }}
        >
          <AccountBalanceWalletTwoTone color="primary" sx={{ marginRight: 1 }} />
          {erc20isLoading || erc314isLoading ? (
            <Skeleton width={'50px'} />
          ) : (
            <Typography
              sx={{
                cursor: 'pointer',
                '&:hover': {
                  textDecoration: 'underline',
                  color: 'primary.main',
                },
                color: 'text.primary',
              }}
              variant="body2"
              onClick={() => handleBalanceClick()}
            >
              {wrapMode === 'wrap'
                ? toDisplayUnits(erc20balance ?? 0n, erc20decimalsFormatted)
                : toDisplay(erc314balance ?? 0n)}
            </Typography>
          )}
        </Box>
        {displayApproval && (
          <CustomApproveButton
            tokenAddress={(wrapMode === 'wrap' ? originalTokenAddress : wrappedTokenAddress) as Address}
            tokenSymbol={(wrapMode === 'wrap' ? erc20symbol : erc314symbol) ?? ''}
            tokenDecimals={wrapMode === 'wrap' ? erc20decimalsFormatted : erc314decimalsFormatted}
            amount={amount}
            contractAddress={wrapperAddress as Address}
          />
        )}
        <CustomTransactionButton
          style={{ textTransform: 'none' }}
          client={client}
          disabled={isWrapUnwrapDisabled}
          getTransactionData={handleWrapUnwrap}
          buttonLabel={wrapMode === 'wrap' ? `${wrapText} ${erc20symbol}` : `${unwrapText} ${erc314symbol}`}
          onTransactionConfirmed={handleWrapUnwrapConfirmed}
        />
      </Stack>
    </>
  );
};

export default BIFKNWrapper;
