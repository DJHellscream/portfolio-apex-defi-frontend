import { ChainId } from '@/config/chains';
import { useStakingPoolInfo } from '@/providers/StakingPoolInfoProvider';
import {
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useTheme,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { Address, formatEther, parseUnits, zeroAddress } from 'viem';
import { useReadContract } from 'wagmi';
import { SelectChangeEvent } from '@mui/material';
import StakingPoolListItem from './StakingPoolListItem';
import { PoolInfo, ThirdwebTransactionData } from '@/config/types';
import { isValidAddress } from '@/functions/helpers';
import { bifknchefv2Abi } from '@/config/abi';
import { DEAD_ADDRESS } from '@/config/constants/constants';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { client } from '@/client';

const ChefManagement = ({ chefAddress }: { chefAddress: Address }) => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;
  const theme = useTheme();
  const { stakingPoolInfo, isLoading, error, refreshPoolInfo } = useStakingPoolInfo();
  const [selectedPoolId, setSelectedPoolId] = useState<string>('');
  const [selectedPoolInfo, setSelectedPoolInfo] = useState<PoolInfo | null>(null);
  const [allocationPoints, setAllocationPoints] = useState<string>('');
  const [bonusMultiplier, setBonusMultiplier] = useState<string>('');
  const [rewarder, setRewarder] = useState<Address | ''>('');
  const [changeRewarder, setChangeRewarder] = useState<string>('false');

  const hasRole = useReadContract({
    abi: bifknchefv2Abi,
    chainId: activeChainId,
    address: chefAddress,
    functionName: 'hasRole',
    args: ['0x241ecf16d79d0f8dbfb92cbc07fe17840425976cf0667f022fe9877caa831b08', account.address as Address],
  });

  const handleUpdatePool = (): ThirdwebTransactionData => {
    const poolId = parseUnits(selectedPoolId, 0);
    const points = parseUnits(allocationPoints, 0);
    const bonus = parseUnits(bonusMultiplier, 0);
    const rewarderAddress = rewarder === '' ? zeroAddress : rewarder;
    const changeRewarderBool = changeRewarder === 'true';
    return {
      address: chefAddress,
      abi: bifknchefv2Abi,
      chain: account.chain,
      method: 'updatePoolSettings',
      params: [poolId, points, bonus, rewarderAddress, changeRewarderBool],
      preparingMessage: 'Preparing update pool transaction...',
      pendingMessage: 'Updating pool...',
      successMessage: 'Updated pool successfully!',
    };
  };

  const handleUpdatePoolConfirmed = () => {
    refreshPoolInfo();
  };

  const handlePoolIdChange = (event: SelectChangeEvent<string>) => {
    setSelectedPoolId(event.target.value);
    const poolInfo = stakingPoolInfo.find((pool) => (pool?.poolId ?? 0n).toString() === event.target.value);
    setSelectedPoolInfo(poolInfo ?? null);
    setAllocationPoints(poolInfo?.allocationPoints?.toString() ?? '');
    setBonusMultiplier(poolInfo?.bonusMultiplier?.toString() ?? '');
    setRewarder(poolInfo?.rewarder ?? '');
    setChangeRewarder('false');
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleChangeRewarder = (event: any, newAction: React.SetStateAction<string>) => {
    if (newAction === null) return;
    setChangeRewarder(newAction);
  };

  const menuItems = useMemo(
    () =>
      stakingPoolInfo.map((pool) => (
        <MenuItem
          sx={{ paddingLeft: 0, paddingRight: '5px' }}
          key={(pool?.poolId ?? 0n).toString()}
          value={(pool?.poolId ?? 0n).toString()}
        >
          <StakingPoolListItem poolInfo={pool} />
        </MenuItem>
      )),
    [stakingPoolInfo],
  );

  const rewarderInvalid =
    (!isValidAddress(rewarder) && rewarder !== '') ||
    (changeRewarder === 'true' && (rewarder === '' || rewarder === zeroAddress || rewarder === DEAD_ADDRESS));

  const isDisabled = () => {
    if (allocationPoints === '' && bonusMultiplier === '' && rewarder === '') {
      return true;
    }
    return !hasRole.data;
  };

  useEffect(() => {
    if (selectedPoolId === '') {
      setSelectedPoolInfo(null);
      setAllocationPoints('');
      setBonusMultiplier('');
      setRewarder('');
      setChangeRewarder('false');
    } else {
      const poolInfo = stakingPoolInfo.find((pool) => (pool?.poolId ?? 0n).toString() === selectedPoolId);
      setSelectedPoolInfo(poolInfo ?? null);
      setAllocationPoints(poolInfo?.allocationPoints?.toString() ?? '');
      setBonusMultiplier(poolInfo?.bonusMultiplier?.toString() ?? '');
      setRewarder(poolInfo?.rewarder ?? '');
      setChangeRewarder('false');
    }
  }, [selectedPoolId]);

  if (isLoading || hasRole.isLoading) {
    return (
      <Card>
        <CardHeader title="Chef Management" />
        <CardContent>
          <CircularProgress />
        </CardContent>
      </Card>
    );
  }

  if (error || hasRole.error || (!hasRole.data && !hasRole.isLoading)) {
    return (
      <Card sx={{ minHeight: '223px' }}>
        <CardHeader title="Chef Management" />
        <CardContent>
          <Typography color="error">Failed to load data or you do not have the required permissions.</Typography>
        </CardContent>
      </Card>
    );
  }

  if (!hasRole.data) {
    return (
      <Card>
        <CardHeader title="Chef Management" />
        <CardContent>
          <Typography color="error">You do not have the required permissions to manage this chef.</Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader title="Chef Management" />
      <CardContent>
        <Stack direction={'column'} spacing={2}>
          <FormControl sx={{ width: '25%' }} variant="outlined">
            <InputLabel id="pool-id-label">Select Pool ID</InputLabel>
            <Select
              labelId="pool-id-label"
              id="pool-id-select"
              value={selectedPoolId}
              onChange={handlePoolIdChange}
              label="Select Pool ID"
              MenuProps={{
                PaperProps: {
                  style: {
                    maxHeight: '50vh',
                    scrollbarWidth: 'thin',
                    scrollbarColor: `${theme.palette.primary.main} transparent`,
                  },
                },
              }}
            >
              {menuItems}
            </Select>
          </FormControl>
          {selectedPoolInfo && (
            <Stack direction={'column'} spacing={2}>
              <Stack direction={'column'} spacing={1}>
                <Typography variant="body1">Pool ID: {selectedPoolInfo?.poolId?.toString()}</Typography>
                <Typography variant="body1">
                  Apex Per Second: {Number(formatEther(selectedPoolInfo?.apexPerSecond ?? 0n)).toFixed(4)}
                </Typography>
              </Stack>
              <TextField
                label="Allocation Points"
                variant="outlined"
                value={allocationPoints}
                onChange={(e) => setAllocationPoints(e.target.value)}
                required
                placeholder={selectedPoolInfo?.allocationPoints?.toString()}
              />
              <TextField
                label="Bonus Multiplier"
                variant="outlined"
                value={bonusMultiplier}
                onChange={(e) => setBonusMultiplier(e.target.value)}
                required
                placeholder={selectedPoolInfo?.bonusMultiplier?.toString()}
              />
              <TextField
                label="Rewarder"
                variant="outlined"
                value={rewarder}
                onChange={(e) => setRewarder(e.target.value as Address)}
                required
                placeholder={selectedPoolInfo?.rewarder?.toString()}
                error={rewarderInvalid}
                helperText={rewarderInvalid ? 'Invalid address' : ''}
              />
              <ToggleButtonGroup
                color="primary"
                exclusive
                value={changeRewarder}
                onChange={handleChangeRewarder}
                sx={{ width: '20%' }}
              >
                <ToggleButton value="true">True</ToggleButton>
                <ToggleButton value="false">False</ToggleButton>
              </ToggleButtonGroup>
              <CustomTransactionButton
                client={client}
                disabled={isDisabled()}
                getTransactionData={handleUpdatePool}
                buttonLabel="Update Pool"
                onTransactionConfirmed={handleUpdatePoolConfirmed}
              />
            </Stack>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default ChefManagement;
