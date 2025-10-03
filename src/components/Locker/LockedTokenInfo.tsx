import React, { useState } from 'react';
import {
  TableRow,
  TableCell,
  IconButton,
  Stack,
  Tooltip,
  Typography,
  Modal,
  Box,
  TextField,
  styled,
  Checkbox,
} from '@mui/material';
import { Address, formatEther } from 'viem';
import { formatNumber } from '@/functions/toDisplayValue';
import { MoreTimeOutlined, SoapOutlined, TransferWithinAStationOutlined } from '@mui/icons-material';
import useGetTokenAddressByLPAddress from '@/hooks/Core/useGetTokenAddressByLPAddress';
import useGetTokenNameSymbol from '@/hooks/Core/useGetTokenNameSymbol';
import TokenLogo from '../Custom/TokenLogo';
import { useChainId } from 'wagmi';
import { bifkn314lockerAbi } from '@/config/abi';
import ADDRESSES from '@/config/constants/contracts';
import { ChainId } from '@/config/chains';
import { isValidAddress } from '@/functions/helpers';
import { ThirdwebTransactionData } from '@/config/types';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { client } from '@/client';

interface LockedTokenInfoProps {
  token: Address;
  amount: bigint;
  unlockTime: bigint;
  totalDuration: bigint;
  lockId: bigint;
  claimed: boolean;
  logo?: string;
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const CustomModal = styled(Modal)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backdrop: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
}));

const ModalContent = styled(Box)(({ theme }) => ({
  padding: theme.spacing(4),
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.shape.borderRadius,
  border: '1px solid #1565c0',
  width: '80%',
  maxWidth: '500px',
  flexDirection: 'column',
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  boxShadow: theme.shadows[24],
}));

const LockedTokenInfo: React.FC<LockedTokenInfoProps> = ({
  token,
  amount,
  unlockTime,
  totalDuration,
  lockId,
  claimed,
  logo,
}) => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = useChainId();
  const [checkTransfer, setCheckTransfer] = useState(false);
  const [tokenAddress] = useGetTokenAddressByLPAddress(token);
  const [tokenNameAndSymbol, isTokenNameAndSymbolLoading, tokenNameAndSymbolError] = useGetTokenNameSymbol(
    tokenAddress ?? token,
  );

  const [extendDurationModalOpen, setExtendDurationModalOpen] = useState(false);
  const [transferOwnershipModalOpen, setTransferOwnershipModalOpen] = useState(false);
  const [additionalDuration, setAdditionalDuration] = useState<bigint>(0n);
  const [newOwner, setNewOwner] = useState<Address | ''>('');

  const handleExtendLockDuration = (): ThirdwebTransactionData => {
    return {
      address: ADDRESSES.LOCKER_ADDRESS[activeChainId] as Address,
      abi: bifkn314lockerAbi,
      chain: account.chain,
      method: 'extendLockDuration',
      params: [lockId, BigInt(additionalDuration)],
      preparingMessage: 'Preparing transaction...',
      pendingMessage: 'Extending lock duration...',
      successMessage: 'Lock duration extended successfully!',
    };
  };

  const handleClaimUnlockedTokens = (): ThirdwebTransactionData => {
    return {
      address: ADDRESSES.LOCKER_ADDRESS[activeChainId] as Address,
      abi: bifkn314lockerAbi,
      chain: account.chain,
      method: 'claimUnlockedTokens',
      params: [lockId],
      preparingMessage: 'Preparing transaction...',
      pendingMessage: 'Claiming unlocked tokens...',
      successMessage: 'Unlocked tokens claimed successfully!',
    };
  };

  const handleTransferOwnership = (): ThirdwebTransactionData => {
    if (!newOwner || !isValidAddress(newOwner)) throw new Error('Please enter a valid owner address');
    return {
      address: ADDRESSES.LOCKER_ADDRESS[activeChainId] as Address,
      abi: bifkn314lockerAbi,
      chain: account.chain,
      method: 'transferLockOwnership',
      params: [lockId, newOwner],
      preparingMessage: 'Preparing transaction...',
      pendingMessage: 'Transferring ownership...',
      successMessage: 'Ownership transferred successfully!',
    };
  };

  const handleExtendLockDurationConfirmed = () => {
    setExtendDurationModalOpen(false);
    setAdditionalDuration(0n);
  };

  const handleTransferOwnershipConfirmed = () => {
    setTransferOwnershipModalOpen(false);
    setNewOwner('');
  };

  const getUnlockDate = (unlockTime: bigint) => {
    const date = new Date(Number(unlockTime) * 1000);
    return date.toLocaleString();
  };

  const getTotalDuration = (totalDuration: bigint): string => {
    const daysInYear = 365n;
    const daysInMonth = 30n; // Assuming each month has 30 days for simplicity

    const years = totalDuration / daysInYear;
    const remainingDaysAfterYears = totalDuration % daysInYear;
    const months = remainingDaysAfterYears / daysInMonth;
    const days = remainingDaysAfterYears % daysInMonth;

    const yearsString = years > 0 ? `${years} year${years > 1 ? 's' : ''}` : '';
    const monthsString = months > 0 ? `${months} month${months > 1 ? 's' : ''}` : '';
    const daysString = days > 0 ? `${days} day${days > 1 ? 's' : ''}` : '';

    const parts = [yearsString, monthsString, daysString].filter(Boolean);
    return parts.join(', ');
  };

  const getUnlockTimeRemaining = (unlockTime: bigint): string => {
    const currentTime = new Date().getTime() / 1000;
    const timeRemaining = Number(unlockTime) - currentTime;

    if (claimed) return 'Claimed';
    if (timeRemaining < 0) return 'Unlocked';

    const days = Math.floor(timeRemaining / (60 * 60 * 24));
    const hours = Math.floor((timeRemaining % (60 * 60 * 24)) / (60 * 60));
    const minutes = Math.floor((timeRemaining % (60 * 60)) / 60);
    const seconds = Math.floor(timeRemaining % 60);

    const parts = [
      days > 0 ? `${days}d` : '',
      hours > 0 ? `${hours}h` : '',
      minutes > 0 ? `${minutes}m` : '',
      seconds > 0 ? `${seconds}s` : '',
    ].filter(Boolean);

    return parts.join(' ');
  };

  const unlockTimeRemaining = getUnlockTimeRemaining(unlockTime);

  if (isTokenNameAndSymbolLoading) {
    return (
      <TableRow>
        <TableCell colSpan={5}>Loading...</TableCell>
      </TableRow>
    );
  } else if (tokenNameAndSymbolError) {
    return (
      <TableRow>
        <TableCell colSpan={5}>Error getting lock info</TableCell>
      </TableRow>
    );
  }

  return (
    <>
      <TableRow>
        <TableCell>
          <Stack direction={'row'} sx={{ justifyContent: 'left', alignItems: 'center' }}>
            <TokenLogo tokenAddress={tokenAddress} alt="currency logo" url={logo} />
            <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center' }}>
              {tokenNameAndSymbol?.symbol} {tokenAddress ? 'LP' : ''}
            </Typography>
          </Stack>
        </TableCell>
        {/* Amount locked */}
        <TableCell>{formatNumber(formatEther(amount))}</TableCell>
        <TableCell>
          <Tooltip title={getUnlockDate(unlockTime)} placement="top-end" disableInteractive>
            <Typography variant="body2" sx={{ color: unlockTimeRemaining === 'Unlocked' ? 'green' : 'inherit' }}>
              {unlockTimeRemaining}
            </Typography>
          </Tooltip>
        </TableCell>
        <TableCell>{getTotalDuration(totalDuration)}</TableCell>
        <TableCell>
          <Stack direction="row" spacing={1} justifyContent={'space-evenly'}>
            {!claimed && (
              <Tooltip title="Extend lock duration" placement="top-end" disableInteractive>
                <IconButton
                  sx={{ height: '24px', width: '24px' }}
                  size="small"
                  onClick={() => setExtendDurationModalOpen(true)}
                >
                  <MoreTimeOutlined fontSize="small" color="primary" />
                </IconButton>
              </Tooltip>
            )}
            {unlockTimeRemaining == 'Unlocked' && (
              <Tooltip title="Claim" placement="top-end" disableInteractive>
                <CustomTransactionButton
                  client={client}
                  className="thirdweb-icon-button"
                  buttonLabel=""
                  getTransactionData={handleClaimUnlockedTokens}
                >
                  <SoapOutlined fontSize="small" color="primary" />
                </CustomTransactionButton>
              </Tooltip>
            )}
            {!claimed && (
              <Tooltip title="Transfer Lock" placement="top-end" disableInteractive>
                <IconButton
                  sx={{ height: '24px', width: '24px' }}
                  size="small"
                  onClick={() => setTransferOwnershipModalOpen(true)}
                >
                  <TransferWithinAStationOutlined fontSize="small" color="primary" />
                </IconButton>
              </Tooltip>
            )}
            {claimed && <Typography variant="body2">Claimed</Typography>}
          </Stack>
        </TableCell>
      </TableRow>

      <CustomModal open={extendDurationModalOpen} onClose={() => setExtendDurationModalOpen(false)}>
        <ModalContent
          sx={{
            maxWidth: '350px',
          }}
        >
          <Stack direction={'column'} spacing={2}>
            <Typography variant="h6" gutterBottom>
              Extend Lock Duration
            </Typography>
            <TextField
              placeholder="1"
              sx={{ mb: 1 }}
              label="Additional Duration (days)"
              fullWidth
              type="number"
              value={additionalDuration.toString()}
              onChange={(e) => setAdditionalDuration(BigInt(e.target.value))}
            />
            <Typography sx={{ fontStyle: 'italic' }} variant="body3" gutterBottom>
              There is a 0.5% fee for extending the lock duration.
            </Typography>
            <CustomTransactionButton
              client={client}
              disabled={additionalDuration <= 0n}
              getTransactionData={handleExtendLockDuration}
              buttonLabel="Submit"
              onTransactionConfirmed={handleExtendLockDurationConfirmed}
            />
          </Stack>
        </ModalContent>
      </CustomModal>

      <CustomModal open={transferOwnershipModalOpen} onClose={() => setTransferOwnershipModalOpen(false)}>
        <ModalContent>
          <Stack direction={'column'} spacing={2}>
            <Typography variant="h6" gutterBottom>
              Transfer Ownership
            </Typography>
            <TextField
              placeholder="0x..."
              label="New Owner Address"
              fullWidth
              value={newOwner}
              onChange={(e) => setNewOwner(e.target.value as Address)}
              error={!isValidAddress(newOwner) && newOwner !== ''}
              helperText={!isValidAddress(newOwner) && newOwner !== '' ? 'Invalid address' : ''}
            />
            <Typography variant="body2" fontStyle={'italic'} gutterBottom>
              Transferring lock ownership will give control of the locked tokens to the new owner.
            </Typography>
            <Typography variant="body2" fontStyle={'italic'} gutterBottom>
              This action cannot be undone.
            </Typography>
            <Typography variant="body2" fontStyle={'italic'} gutterBottom>
              Please ensure the new lock owner address is correct.
            </Typography>
            <Stack direction={'row'} alignItems={'center'}>
              <Checkbox
                color="primary"
                value={checkTransfer}
                onChange={(event) => setCheckTransfer(event.target.checked)}
              />
              <Typography variant="body2">I understand that this action is irreversible.</Typography>
            </Stack>
            <CustomTransactionButton
              style={{ marginTop: 2 }}
              client={client}
              disabled={!checkTransfer}
              getTransactionData={handleTransferOwnership}
              buttonLabel="Submit"
              onTransactionConfirmed={handleTransferOwnershipConfirmed}
            />
          </Stack>
        </ModalContent>
      </CustomModal>
    </>
  );
};

export default LockedTokenInfo;
