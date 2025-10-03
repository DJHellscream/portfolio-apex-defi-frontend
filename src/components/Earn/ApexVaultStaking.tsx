import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  CardMedia,
  InputAdornment,
  Skeleton,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useState } from 'react';
import TokenLogo from '../Custom/TokenLogo';
import { AccountBalanceWalletTwoTone, PoolOutlined } from '@mui/icons-material';
import { formatEther, parseEther } from 'viem';
import { toDisplay } from '@/functions/toDisplayValue';
import CustomApproveButton from '../Custom/CustomApproveButton';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { client } from '@/client';
import { ThirdwebTransactionData } from '@/config/types';
import ADDRESSES from '@/config/constants/contracts';
import { useChainId } from 'wagmi';
import { ChainId } from '@/config/chains';
import { useTokenBalance } from '@/providers/TokenBalanceProvider';
import useGetAllowance from '@/hooks/Core/useGetAllowance';
import ApexRevenueStats from './ApexRevenueStats';
import useGetVaultStakingPendingRewards from '@/hooks/xAPEX/useGetVaultStakingPendingRewards';
import useGetVaultStakingUserStakedAmount from '@/hooks/xAPEX/useGetVaultStakingUserStakedAmount';
import { xApexStakingAbi } from '@/config/abi';

const ApexVaultStaking: React.FC = () => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = useChainId();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down(481));
  const [mode, setMode] = useState<'stake' | 'unstake'>('stake');
  const [amount, setAmount] = useState<string>('');
  const xApexAddress = ADDRESSES.xAPEX_ADDRESS[activeChainId];
  const stakingAddress = ADDRESSES.xAPEX_STAKING_ADDRESS[activeChainId];

  const {
    balance: xApexBalance,
    symbol: xApexSymbol,
    isLoading: isXApexBalanceLoading,
    error: isXApexBalanceError,
    refreshBalance: xApexBalanceRefresh,
  } = useTokenBalance();

  const [allowance] = useGetAllowance(xApexAddress, stakingAddress);
  const [pendingRewards, isPendingLoading, , refreshPendingRewards] = useGetVaultStakingPendingRewards();
  const [userStake, isUserStakeLoading, , refreshStakedAmount] = useGetVaultStakingUserStakedAmount();

  const balance = xApexBalance ?? 0n;
  const stakedAmount = userStake ?? 0n;
  const hasPendingRewards = (pendingRewards ?? 0n) > 0n;

  const handleStakeUnstake = (): ThirdwebTransactionData => {
    const method = mode === 'stake' ? 'stake' : 'unstake';
    const params = [parseEther(amount)];

    const preparingMessage = mode === 'stake' ? 'Preparing stake transaction...' : 'Preparing unstake transaction...';
    const pendingMessage = mode === 'stake' ? 'Staking...' : 'Unstaking...';
    const successMessage = mode === 'stake' ? 'Staked successfully!' : 'Unstaked successfully!';

    return {
      address: stakingAddress,
      abi: xApexStakingAbi,
      chain: account.chain,
      method: method,
      params: params,
      preparingMessage: preparingMessage,
      pendingMessage: pendingMessage,
      successMessage: successMessage,
    };
  };

  const handleClaimRewards = (): ThirdwebTransactionData => {
    return {
      address: stakingAddress,
      abi: xApexStakingAbi,
      chain: account.chain,
      method: 'claimRewards',
      params: [],
      preparingMessage: 'Preparing claim rewards transaction...',
      pendingMessage: 'Claiming rewards...',
      successMessage: 'Rewards claimed successfully!',
    };
  };

  const handleAmountChange = (value: string) => {
    setAmount(value);
  };

  const handleModeChange = (event: React.MouseEvent<HTMLElement>, newMode: 'stake' | 'unstake' | null) => {
    if (newMode !== null) setMode(newMode);
    setAmount('');
  };

  const refreshData = () => {
    xApexBalanceRefresh();
    refreshStakedAmount();
    refreshPendingRewards();
    setAmount('');
  };

  function needsApproval(): boolean {
    if (mode === 'unstake') return false;

    const txnAmount = amount === '' ? 0n : parseEther(amount);

    if (txnAmount === 0n) return false;

    return allowance !== undefined && allowance < txnAmount;
  }

  const displayApproval = needsApproval();

  const isLoading = isXApexBalanceLoading || isPendingLoading || isUserStakeLoading;

  return (
    <Card>
      <CardHeader
        title={
          <Typography variant="h2" color="text.main" textAlign={'left'}>
            Stake xAPEX to earn AVAX
          </Typography>
        }
        subheader="stake xAPEX to earn Avax from DEX, Burst, and Premier revenue."
        subheaderTypographyProps={{ textAlign: 'left', variant: 'subtitle2' }}
      />
      <CardContent sx={{ paddingBottom: '0px !important' }}>
        <Stack spacing={1} direction={'column'}>
          <ApexRevenueStats pendingRewards={pendingRewards} stakedAmount={stakedAmount} isLoading={isLoading} />
          <ToggleButtonGroup color="primary" value={mode} exclusive onChange={handleModeChange} fullWidth>
            <ToggleButton value="stake">Stake</ToggleButton>
            <ToggleButton value="unstake">Unstake</ToggleButton>
          </ToggleButtonGroup>

          {/* Amount Input */}
          <TextField
            label={``}
            placeholder="0.0"
            value={amount}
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
                  <TokenLogo tokenAddress={xApexAddress} alt="token logo" />
                  <Typography variant="body1" color={'text.primary'}>
                    {xApexSymbol}
                  </Typography>
                </InputAdornment>
              ),
            }}
            fullWidth
          />

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
            {mode === 'stake' ? (
              <AccountBalanceWalletTwoTone color="primary" sx={{ marginRight: 1 }} />
            ) : (
              <PoolOutlined color="primary" sx={{ marginRight: 1 }} />
            )}
            {isXApexBalanceLoading ? (
              <Skeleton width={'50px'} />
            ) : (
              <Typography
                sx={{
                  cursor: 'pointer',
                  '&:hover': { textDecoration: 'underline', color: 'primary.main' },
                  color: 'text.primary',
                }}
                variant="body2"
                onClick={() => setAmount(formatEther(mode === 'stake' ? balance : stakedAmount) ?? '')}
              >
                {toDisplay(mode === 'stake' ? balance : stakedAmount)}
              </Typography>
            )}
          </Box>
          {account.isConnected && displayApproval && (
            <CustomApproveButton
              tokenAddress={xApexAddress}
              tokenSymbol={xApexSymbol ?? ''}
              tokenDecimals={18}
              contractAddress={stakingAddress}
              amount={amount}
            />
          )}
          {account.isConnected && !displayApproval && (
            <CustomTransactionButton
              client={client}
              getTransactionData={handleStakeUnstake}
              buttonLabel={mode === 'stake' ? 'Stake' : 'Unstake'}
              disabled={amount === '' || amount === '0' || !account.isConnected}
              onTransactionConfirmed={refreshData}
            />
          )}
          {account.isConnected && hasPendingRewards && (
            <CustomTransactionButton
              client={client}
              getTransactionData={handleClaimRewards}
              buttonLabel="Claim"
              onTransactionConfirmed={refreshData}
            />
          )}
          <Stack justifyContent={'center'} spacing={1} direction={'row'} marginTop={'0px !important'}>
            <CardMedia
              sx={{
                objectFit: 'cover', // Ensures proper scaling
                height: '150px',
                width: '150px',
              }}
              component="img"
              src="/videos/apex_eat_v3.gif"
              title="Apex Vault Staking"
            />
            <CardMedia
              sx={{
                objectFit: 'cover', // Ensures proper scaling
                height: '150px',
                width: '150px',
              }}
              component="img"
              src="/videos/apex_eat_v3.gif"
              title="Apex Vault Staking"
            />
            {!isMobile && (
              <CardMedia
                sx={{
                  objectFit: 'cover', // Ensures proper scaling
                  height: '150px',
                  width: '150px',
                }}
                component="img"
                src="/videos/apex_eat_v3.gif"
                title="Apex Vault Staking"
              />
            )}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default ApexVaultStaking;
