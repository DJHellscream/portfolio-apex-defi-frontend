import { client } from '@/client';
import { MenuItem, Select, Typography } from '@mui/material';
import { FormControl, TextField } from '@mui/material';
import { PremierInfo, PremierPhase, ThirdwebTransactionData } from '@/config/types';
import { CardContent } from '@mui/material';
import { Card } from '@mui/material';
import { Stack } from '@mui/material';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { PREMIER_ABI } from '@/config/abi';
import { useState } from 'react';
import { Address } from 'viem';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { toWei } from 'thirdweb/utils';

interface ApexPremierManageAdminSettingsProps {
  premierInfo: PremierInfo;
  refetchPremierInfo: () => void;
}

const ApexPremierManageAdminSettings = ({ premierInfo, refetchPremierInfo }: ApexPremierManageAdminSettingsProps) => {
  const account = useActiveWalletContext();
  const [phase, setPhase] = useState<PremierPhase>(PremierPhase.Whitelist);
  const [launchFee, setLaunchFee] = useState<string>('');

  const getChangePhaseData = async (): Promise<ThirdwebTransactionData> => {
    return {
      address: premierInfo?.premierAddress as Address,
      abi: PREMIER_ABI,
      chain: account.chain,
      method: 'setPhase',
      params: [phase],
      preparingMessage: 'Preparing change phase transaction for Premier...',
      pendingMessage: 'Changing phase...',
      successMessage: 'Phase changed successfully!',
    };
  };

  const getChangeLaunchFeeData = async (): Promise<ThirdwebTransactionData> => {
    const launchFeeBigInt = toWei(launchFee);

    return {
      address: premierInfo?.premierAddress as Address,
      abi: PREMIER_ABI,
      chain: account.chain,
      method: 'updateLaunchFee',
      params: [launchFeeBigInt],
      preparingMessage: 'Preparing change launch fee transaction for Premier...',
      pendingMessage: 'Changing launch fee...',
      successMessage: 'Launch fee changed successfully!',
    };
  };

  return (
    <Card sx={{ '&:hover': { boxShadow: 'none' } }}>
      <CardContent>
        <Stack direction="column" spacing={2}>
          <Typography variant="h6">Change Phase</Typography>
          <FormControl fullWidth>
            <Select
              labelId="phase-select-label"
              placeholder="Select Phase"
              variant="standard"
              value={phase}
              onChange={(e) => setPhase(e.target.value as PremierPhase)}
            >
              <MenuItem value={PremierPhase.Whitelist}>Whitelist</MenuItem>
              <MenuItem value={PremierPhase.Staking}>Staking</MenuItem>
              <MenuItem value={PremierPhase.Public}>Public</MenuItem>
            </Select>
          </FormControl>
          <CustomTransactionButton
            client={client}
            getTransactionData={getChangePhaseData}
            buttonLabel="Change Phase"
            disabled={!premierInfo}
            onTransactionConfirmed={refetchPremierInfo}
          />
          <Typography variant="h6">Change Launch Fee</Typography>
          <FormControl fullWidth>
            <TextField
              label="Launch Fee"
              placeholder="Enter Launch Fee"
              variant="filled"
              value={launchFee}
              onChange={(e) => setLaunchFee(e.target.value)}
            />
          </FormControl>
          <CustomTransactionButton
            client={client}
            getTransactionData={getChangeLaunchFeeData}
            buttonLabel="Change Launch Fee"
            disabled={!premierInfo}
            onTransactionConfirmed={refetchPremierInfo}
          />
        </Stack>
      </CardContent>
    </Card>
  );
};

export default ApexPremierManageAdminSettings;
