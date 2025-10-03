import {
  Card,
  CardHeader,
  Typography,
  CardContent,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  InputAdornment,
  TextField,
  Box,
  Skeleton,
} from '@mui/material';
import { useState } from 'react';
import TokenLogo from '../Custom/TokenLogo';
import ADDRESSES from '@/config/constants/contracts';
import { ChainId } from '@/config/chains';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { useChainId } from 'wagmi';
import useGetWalletBalance from '@/hooks/Core/useGetWalletBalance';
import { AccountBalanceWalletTwoTone, ArrowDownwardOutlined } from '@mui/icons-material';
import { toDisplay } from '@/functions/toDisplayValue';
import { Address, formatEther, parseEther } from 'viem';
import ApexConverterDeposit from './ApexConverterDeposit';
import CustomApproveButton from '../Custom/CustomApproveButton';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import useGetAllowance from '@/hooks/Core/useGetAllowance';
import { client } from '@/client';
import { ThirdwebTransactionData } from '@/config/types';
import { useTokenBalance } from '@/providers/TokenBalanceProvider';
import ApexConverterRedeem from './ApexConverterRedeem';
import { xBifkn314Abi } from '@/config/abi';
import ApexVaultStats from './ApexVaultStats';
import useGetVaultStakingUserStakedAmount from '@/hooks/xAPEX/useGetVaultStakingUserStakedAmount';

export interface ApexConverterToProps {
  inputAmount: string;
  tokenAddress: Address;
  tokenSymbol: string | undefined;
  tokenBalance: bigint | undefined;
  tokenBalanceLoading: boolean;
}

const ApexConverter: React.FC = () => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = useChainId();
  const [mode, setMode] = useState<'deposit' | 'withdraw'>('deposit');
  const [inputAmount, setInputAmount] = useState<string>('');
  const apexAddress = ADDRESSES.APEX_ADDRESS[activeChainId];
  const xApexAddress = ADDRESSES.xAPEX_ADDRESS[activeChainId];

  const {
    balance: xApexBalance,
    symbol: xApexSymbol,
    isLoading: isXApexBalanceLoading,
    error: isXApexBalanceError,
    refreshBalance: xApexBalanceRefresh,
  } = useTokenBalance();

  const [userStake, , , refreshStakedAmount] = useGetVaultStakingUserStakedAmount();
  const [apexBalance, apexSymbol, , apexBalanceLoading, , apexBalanceRefresh] = useGetWalletBalance(apexAddress);

  const [allowance] = useGetAllowance(apexAddress, xApexAddress);

  const totalBalance = (xApexBalance ?? 0n) + (userStake ?? 0n);

  const fromTokenAddress = mode === 'deposit' ? apexAddress : xApexAddress;
  const fromTokenBalance = mode === 'deposit' ? apexBalance ?? 0n : xApexBalance ?? 0n;
  const fromTokenSymbol = mode === 'deposit' ? apexSymbol ?? '' : xApexSymbol ?? '';
  const fromTokenLoading = mode === 'deposit' ? apexBalanceLoading : isXApexBalanceLoading;

  const toTokenAddress = mode === 'deposit' ? xApexAddress : apexAddress;
  const toTokenBalance = mode === 'deposit' ? xApexBalance ?? 0n : apexBalance ?? 0n;
  const toTokenSymbol = mode === 'deposit' ? xApexSymbol ?? '' : apexSymbol ?? '';
  const toTokenLoading = mode === 'deposit' ? isXApexBalanceLoading : apexBalanceLoading;

  const getTransactionData = (): ThirdwebTransactionData => {
    const amount = parseEther(inputAmount);
    const receiver = account.address as Address;
    const method = mode === 'deposit' ? 'deposit' : 'redeem';

    const params = mode === 'deposit' ? [amount, receiver] : [amount, receiver, receiver];

    const preparingMessage = mode === 'deposit' ? 'Preparing xAPEX...' : 'Preparing APEX...';
    const pendingMessage = mode === 'deposit' ? 'Converting APEX to xAPEX...' : 'Converting xAPEX to APEX...';
    const successMessage = mode === 'deposit' ? 'APEX converted successfully!' : 'xAPEX converted successfully!';

    return {
      address: xApexAddress,
      abi: xBifkn314Abi,
      chain: account.chain,
      method: method,
      params: params,
      preparingMessage: preparingMessage,
      pendingMessage: pendingMessage,
      successMessage: successMessage,
    };
  };

  const handleAmountChange = (value: string) => {
    setInputAmount(value);
  };

  const handleModeChange = (event: React.MouseEvent<HTMLElement>, newMode: 'deposit' | 'withdraw' | null) => {
    if (newMode !== null) setMode(newMode);
    setInputAmount('');
  };

  const handleBalanceClick = (balance: bigint) => {
    const formattedBalance = formatEther(balance);
    setInputAmount(formattedBalance);
  };

  function needsApproval(): boolean {
    if (mode === 'withdraw') return false;

    const txnAmount = inputAmount === '' ? 0n : parseEther(inputAmount);

    if (txnAmount === 0n) return false;

    return allowance !== undefined && allowance < txnAmount;
  }

  const displayApproval = needsApproval();

  const title = mode === 'deposit' ? 'Convert your APEX to xAPEX' : 'Convert your xAPEX to APEX';

  const refreshData = () => {
    apexBalanceRefresh();
    xApexBalanceRefresh();
    refreshStakedAmount();
    setInputAmount('');
  };

  return (
    <Card>
      <CardHeader
        title={
          <Stack direction={'row'}>
            <Typography variant="h2" color="text.main" textAlign={'left'}>
              {title}
            </Typography>
          </Stack>
        }
        subheader="xAPEX represents your share of the DEX generated revenue."
        subheaderTypographyProps={{ textAlign: 'left', variant: 'subtitle2' }}
        sx={{
          padding: 2,
        }}
      />
      <CardContent>
        <Stack spacing={1.1} direction={'column'}>
          <ApexVaultStats xAPEXBalance={totalBalance} />
          <ToggleButtonGroup color="primary" value={mode} exclusive onChange={handleModeChange} fullWidth>
            <ToggleButton value="deposit">Deposit</ToggleButton>
            <ToggleButton value="withdraw">Withdraw</ToggleButton>
          </ToggleButtonGroup>

          <TextField
            label={''}
            placeholder="0.0"
            variant="outlined"
            value={inputAmount}
            onChange={(event) => {
              // Use a regex to check if the input value is numeric or contains only a single decimal point
              const value = event.target.value;
              if (value === '' || value === '0' || /^\d*\.?\d*$/.test(value)) {
                handleAmountChange(value);
              }
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <TokenLogo tokenAddress={fromTokenAddress} alt="token logo" />
                  <Typography variant="body1" color={'text.primary'}>
                    {fromTokenSymbol}
                  </Typography>
                </InputAdornment>
              ),
            }}
            fullWidth
          />
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
            <AccountBalanceWalletTwoTone color="primary" sx={{ marginRight: 1 }} />
            {fromTokenLoading ? (
              <Skeleton width={'50px'} />
            ) : (
              <Typography
                sx={{
                  cursor: 'pointer',
                  '&:hover': { textDecoration: 'underline', color: 'primary.main' },
                  color: 'text.primary',
                }}
                variant="body2"
                onClick={() => handleBalanceClick(fromTokenBalance)}
              >
                {toDisplay(fromTokenBalance)}
              </Typography>
            )}
          </Box>

          <Box sx={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
            <ArrowDownwardOutlined color="primary" fontSize="medium" />
          </Box>

          {mode === 'deposit' ? (
            <ApexConverterDeposit
              inputAmount={inputAmount}
              tokenAddress={toTokenAddress}
              tokenSymbol={toTokenSymbol}
              tokenBalance={toTokenBalance}
              tokenBalanceLoading={toTokenLoading}
            />
          ) : (
            <ApexConverterRedeem
              inputAmount={inputAmount}
              tokenAddress={toTokenAddress}
              tokenSymbol={toTokenSymbol}
              tokenBalance={toTokenBalance}
              tokenBalanceLoading={toTokenLoading}
            />
          )}

          {account.isConnected && displayApproval && (
            <CustomApproveButton
              tokenAddress={apexAddress}
              tokenSymbol={apexSymbol ?? ''}
              tokenDecimals={18}
              contractAddress={xApexAddress}
              amount={inputAmount}
            />
          )}
          {account.isConnected && !displayApproval && (
            <CustomTransactionButton
              client={client}
              getTransactionData={getTransactionData}
              buttonLabel={mode === 'deposit' ? 'Deposit' : 'Withdraw'}
              disabled={inputAmount === '' || inputAmount === '0' || !account.isConnected}
              onTransactionConfirmed={refreshData}
            />
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default ApexConverter;
