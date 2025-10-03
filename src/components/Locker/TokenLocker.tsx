import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  TextField,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  Skeleton,
  Typography,
  Stack,
  Checkbox,
  Switch,
  useTheme,
} from '@mui/material';
import { Address, formatEther, parseUnits } from 'viem';
import TokenLockerSelector from '@/components/Locker/TokenLockerLPSelector';
import useGetLockedTokens from '@/hooks/Core/useGetLockedTokens';
import { bifkn314lockerAbi } from '@/config/abi';
import { ChainId } from '@/config/chains';
import ADDRESSES from '@/config/constants/contracts';
import LockedTokenInfo from '@/components/Locker/LockedTokenInfo';
import { toDisplay } from '@/functions/toDisplayValue';
import { AccountBalanceWalletTwoTone } from '@mui/icons-material';
import useGetLPBalance from '@/hooks/Core/useGetLPBalance';
import useGetAllowance from '@/hooks/Core/useGetAllowance';
import useMoralisTokenBalances from '@/hooks/Core/useMoralisTokenBalances';
import TokenLockerTokenSelector from './TokenLockerTokenSelector';
import { useNavigate } from 'react-router-dom';
import CustomApproveButton from '../Custom/CustomApproveButton';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { ThirdwebTransactionData } from '@/config/types';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { client } from '@/client';

const TokenLocker = () => {
  const navigate = useNavigate();
  const account = useActiveWalletContext();
  const theme = useTheme();
  const secondaryColor = theme.palette.secondary.main;
  const accountAddress = account.address as Address;
  const activeChainId: ChainId = account.chainId;
  const [checkLockedTokens, setCheckLockedTokens] = useState(false);
  const [checkNoRewards, setCheckNoRewards] = useState(false);
  const [selectedToken, setSelectedToken] = useState<Address | undefined>(undefined);
  const [selectedLPAddress, setSelectedLPAddress] = useState<Address | undefined>(undefined);
  const [lockAmount, setLockAmount] = useState('');
  const [lockDuration, setLockDuration] = useState('');
  const [showLP, setShowLP] = useState(true);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [lpAddress, lpBalance, isLPBalanceLoading] = useGetLPBalance(selectedToken);
  const [lockedTokensInfo] = useGetLockedTokens();

  const [allowance] = useGetAllowance(lpAddress, ADDRESSES.LOCKER_ADDRESS[activeChainId]);
  const [tokenAllowance] = useGetAllowance(selectedToken, ADDRESSES.LOCKER_ADDRESS[activeChainId]);
  const { balances } = useMoralisTokenBalances(accountAddress, activeChainId);

  const handleNavigation = (path: string) => {
    navigate('/' + path);
  };

  const handleLockTokens = (): ThirdwebTransactionData => {
    const address = showLP ? selectedLPAddress : selectedToken;
    const decimals = balances.find((b) => b.token_address === address)?.decimals ?? 18;
    const lockValue = parseUnits(lockAmount, decimals);
    const lockTime = BigInt(lockDuration);

    return {
      address: ADDRESSES.LOCKER_ADDRESS[activeChainId],
      abi: bifkn314lockerAbi,
      chain: account.chain,
      method: 'lockTokens',
      params: [address as Address, lockValue, lockTime],
      preparingMessage: 'Preparing lock transaction...',
      pendingMessage: 'Locking tokens...',
      successMessage: 'Locked tokens successfully!',
    };
  };

  const handleClaimAllUnlockedTokens = (): ThirdwebTransactionData => {
    return {
      address: ADDRESSES.LOCKER_ADDRESS[activeChainId],
      abi: bifkn314lockerAbi,
      chain: account.chain,
      method: 'claimAllUnlockedTokens',
      params: [],
      preparingMessage: 'Preparing claim all unlocked tokens transaction...',
      pendingMessage: 'Claiming all unlocked tokens...',
      successMessage: 'Claimed all unlocked tokens successfully!',
    };
  };

  const handleBalanceClick = () => {
    const balance = showLP
      ? lpBalance ?? 0n
      : BigInt(balances.find((b) => b.token_address === selectedToken)?.balance ?? 0n);
    const formattedBalance = formatEther(balance);
    setLockAmount(formattedBalance);
  };

  const getWalletTokenBalance = () => {
    if (showLP) {
      return lpBalance === undefined ? '0' : toDisplay(lpBalance, 4);
    }

    const token = balances.find((b) => b.token_address === selectedToken);
    return token ? toDisplay(BigInt(token.balance ?? 0n), 4) : '0';
  };

  function needsApproval(): boolean {
    const amount = lockAmount === '' ? 0n : parseUnits(lockAmount, 18);

    if (amount === 0n) return false;

    return allowance !== undefined && allowance < amount;
  }

  function needsTokenApproval(): boolean {
    const amount = lockAmount === '' ? 0n : parseUnits(lockAmount, 18);

    if (amount === 0n) return false;

    return tokenAllowance !== undefined && tokenAllowance < amount;
  }

  const handleLockTokensConfirmed = () => {
    setLockAmount('');
    setLockDuration('');
    setCheckLockedTokens(false);
    setCheckNoRewards(false);
  };

  const setSelectedOption = (address: Address, lpAddress?: Address) => {
    setSelectedToken(address);
    setSelectedLPAddress(lpAddress);
    setLockAmount('');
    setLockDuration('');
  };

  const setSelectedTokenOption = (address: Address) => {
    setSelectedToken(address);
    setSelectedLPAddress(undefined);
    setLockAmount('');
    setLockDuration('');
  };

  const isLockDisabled =
    lockAmount === '' ||
    lockAmount === '0' ||
    lockDuration === '0' ||
    lockDuration === '' ||
    (showLP ? needsApproval() : needsTokenApproval()) ||
    !checkLockedTokens ||
    !checkNoRewards;

  const displayApproval =
    (showLP ? needsApproval() : needsTokenApproval()) && lockDuration !== '' && lockDuration !== '0';

  const isClaimAllDisabled = () => {
    // Check if there are any unlocked tokens to claim
    const currentTimestamp = Date.now() / 1000;
    if (lockedTokensInfo.some((token) => !token.claimed && currentTimestamp >= Number(token.unlockTime))) {
      return false;
    }

    return true;
  };

  // Pagination state
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%' }}>
      <Grid container spacing={1}>
        {/* Lock Tokens Card */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader
              title="Lock Tokens"
              subheader="Please choose between ERC314 liquidity tokens or 'Tokens' (ERC20/ERC314) by toggling the switch below"
              subheaderTypographyProps={{ variant: 'body2' }}
            />
            <CardContent>
              <Box display="flex" alignItems="center" marginBottom={1}>
                <Typography
                  sx={{
                    cursor: 'pointer',
                    '&:hover': { textDecoration: 'underline', color: 'secondary.main' },
                    color: showLP ? 'primary.main' : 'text.secondary',
                  }}
                  onClick={() => setShowLP(true)}
                >
                  314 LP
                </Typography>
                <Switch
                  checked={!showLP}
                  onChange={() => setShowLP(!showLP)}
                  inputProps={{ 'aria-label': 'controlled' }}
                />
                <Typography
                  sx={{
                    cursor: 'pointer',
                    '&:hover': { textDecoration: 'underline', color: 'secondary.main' },
                    color: !showLP ? 'primary.main' : 'text.secondary',
                  }}
                  onClick={() => setShowLP(false)}
                >
                  Tokens
                </Typography>
              </Box>
              {showLP && <TokenLockerSelector onMenuItemClick={setSelectedOption} />}
              {!showLP && (
                <TokenLockerTokenSelector tokenWalletBalances={balances} onMenuItemClick={setSelectedTokenOption} />
              )}
              <TextField
                fullWidth
                label="Amount to Lock"
                value={lockAmount}
                onChange={(e) => setLockAmount(e.target.value)}
                margin="normal"
                type="number"
              />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
                <AccountBalanceWalletTwoTone color="primary" sx={{ marginRight: 1 }} />
                {isLPBalanceLoading ? (
                  <Skeleton width={'50px'} />
                ) : (
                  <Typography
                    sx={{
                      cursor: 'pointer',
                      '&:hover': { textDecoration: 'underline', color: 'primary.main' },
                      color: 'text.primary',
                    }}
                    variant="body2"
                    onClick={() => handleBalanceClick()}
                  >
                    {getWalletTokenBalance()}
                  </Typography>
                )}
              </Box>
              <TextField
                fullWidth
                label="Days to Lock"
                value={lockDuration.toString()}
                onChange={(e) => setLockDuration(e.target.value)}
                margin="normal"
                type="number"
              />
              <Stack direction="column" spacing={1} justifyContent={'space-between'}>
                {displayApproval && (
                  <CustomApproveButton
                    tokenAddress={(showLP ? selectedLPAddress : selectedToken) as Address}
                    tokenSymbol={showLP ? 'LP' : balances.find((b) => b.token_address === selectedToken)?.symbol ?? ''}
                    tokenDecimals={
                      showLP ? 18 : balances.find((b) => b.token_address === selectedToken)?.decimals ?? 18
                    }
                    contractAddress={ADDRESSES.LOCKER_ADDRESS[activeChainId]}
                    amount={lockAmount}
                  />
                )}
                <Stack direction="row" justifyContent={'left'} alignItems={'center'}>
                  <Checkbox checked={checkLockedTokens} onChange={(e) => setCheckLockedTokens(e.target.checked)} />
                  <Typography
                    variant="body2"
                    onClick={() => setCheckLockedTokens(!checkLockedTokens)}
                    sx={{
                      '&:hover': { cursor: 'pointer' },
                    }}
                  >
                    I understand that locking tokens is irreversible and that I can not claim until the lock duration
                    has expired and that there is a cost of a <u style={{ color: secondaryColor }}>1% fee</u> on locking
                    your tokens.
                  </Typography>
                </Stack>
                <Stack direction="row" justifyContent={'left'} alignItems={'center'}>
                  <Checkbox checked={checkNoRewards} onChange={(e) => setCheckNoRewards(e.target.checked)} />
                  <Typography
                    variant="body2"
                    color={secondaryColor}
                    onClick={() => setCheckNoRewards(!checkNoRewards)}
                    sx={{
                      '&:hover': { cursor: 'pointer' },
                    }}
                  >
                    I understand that locked tokens are not eligible for rewards and can not be staked. Locking tokens
                    does not earn rewards. To stake and earn rewards, please visit the{' '}
                    <Typography
                      component="span"
                      onClick={() => handleNavigation('earn')}
                      sx={{
                        textDecoration: 'underline',
                        cursor: 'pointer',
                        color: 'primary.main',
                        '&:hover': { color: secondaryColor },
                      }}
                    >
                      Earn
                    </Typography>{' '}
                    page.
                  </Typography>
                </Stack>
                <CustomTransactionButton
                  client={client}
                  disabled={isLockDisabled}
                  getTransactionData={handleLockTokens}
                  buttonLabel="Lock"
                  onTransactionConfirmed={handleLockTokensConfirmed}
                />
              </Stack>
            </CardContent>
          </Card>
        </Grid>
        {/* Locked Tokens Card */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardHeader title="Locked Tokens" />
            <CardContent>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Token</TableCell>
                      <TableCell>Amount</TableCell>
                      <TableCell>Remaining</TableCell>
                      <TableCell>Total Duration</TableCell>
                      <TableCell sx={{ textAlign: 'center' }}>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {lockedTokensInfo
                      .toSorted((a, b) => {
                        if (a.claimed !== b.claimed) {
                          return a.claimed ? 1 : -1;
                        }
                        // If both are unclaimed or claimed, sort by unlockTime if unclaimed
                        if (!a.claimed) {
                          return a.unlockTime < b.unlockTime ? -1 : 1;
                        }
                        // If both are claimed, no further sorting criteria provided, but you could sort by unlockTime or other
                        return 0;
                      })
                      .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                      .map((lock, index) => (
                        <LockedTokenInfo
                          key={index}
                          token={lock.token}
                          amount={lock.amount}
                          unlockTime={lock.unlockTime}
                          totalDuration={lock.totalLockDuration}
                          lockId={lock.lockId}
                          claimed={lock.claimed}
                          logo={lock.logo}
                        />
                      ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <TablePagination
                rowsPerPageOptions={[5, 10, 25]}
                component="div"
                count={lockedTokensInfo.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
              />
              <CustomTransactionButton
                client={client}
                disabled={isClaimAllDisabled()}
                getTransactionData={handleClaimAllUnlockedTokens}
                buttonLabel="Claim All Unlocked"
              />
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default TokenLocker;
