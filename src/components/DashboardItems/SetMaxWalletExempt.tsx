import { Address, zeroAddress } from 'viem';
import { bifkn314Abi } from '@/config/abi';
import { Stack, Typography, TextField, ToggleButtonGroup, ToggleButton } from '@mui/material';
import { useState } from 'react';
import { isValidAddress } from '@/functions/helpers';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { client } from '@/client';
import { ThirdwebTransactionData } from '@/config/types';

const SetMaxWalletExempt = ({
  tokenAddress,
  isConnectedOwner,
}: {
  tokenAddress: Address;
  isConnectedOwner: boolean;
}) => {
  const account = useActiveWalletContext();
  const [isExempt, setIsExempt] = useState('true');
  const [addressToModify, setAddressToModify] = useState<Address>(zeroAddress);

  const setMaxWalletExemption = (): ThirdwebTransactionData => {
    const isExemptBool = isExempt === 'true';
    return {
      address: tokenAddress,
      abi: bifkn314Abi,
      chain: account.chain,
      method: 'setMaxWalletExempt',
      params: [addressToModify, isExemptBool],
      preparingMessage: 'Preparing max wallet exempt transaction...',
      pendingMessage: 'Setting max wallet exempt...',
      successMessage: 'Max wallet exempt set successfully!',
    };
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleChangeExemptionStatus = (event: any, newAction: React.SetStateAction<string>) => {
    if (newAction === null) return;
    setIsExempt(newAction);
  };

  const setMaxWalletExemptionConfirmed = () => {
    setAddressToModify(zeroAddress);
  };

  return (
    <Stack direction={'column'} spacing={1}>
      <Typography variant="body2" gutterBottom>
        Max Wallet Exemption
      </Typography>
      <Stack direction={'row'} spacing={1}>
        <TextField
          placeholder="Address to modify"
          label=""
          fullWidth
          value={addressToModify === zeroAddress ? '' : addressToModify}
          onChange={(e) => setAddressToModify(e.target.value as Address)}
          error={!isValidAddress(addressToModify) && addressToModify !== zeroAddress}
          helperText={
            !isValidAddress(addressToModify) && addressToModify !== zeroAddress
              ? 'Invalid address'
              : 'Must be a valid address'
          }
        />
        <ToggleButtonGroup color="primary" exclusive value={isExempt} onChange={handleChangeExemptionStatus}>
          <ToggleButton value="true">True</ToggleButton>
          <ToggleButton value="false">False</ToggleButton>
        </ToggleButtonGroup>
      </Stack>
      {isConnectedOwner && (
        <CustomTransactionButton
          client={client}
          disabled={addressToModify === zeroAddress || !isValidAddress(addressToModify) || !account.isConnected}
          getTransactionData={setMaxWalletExemption}
          buttonLabel="Submit"
          onTransactionConfirmed={setMaxWalletExemptionConfirmed}
        />
      )}
    </Stack>
  );
};

export default SetMaxWalletExempt;
