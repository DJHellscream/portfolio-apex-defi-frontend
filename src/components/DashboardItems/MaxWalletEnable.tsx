import { bifkn314Abi } from '@/config/abi';
import { Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { Address } from 'viem';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { ThirdwebTransactionData } from '@/config/types';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { client } from '@/client';

const MaxWalletEnable = ({ tokenAddress, maxWalletEnabled }: { tokenAddress: Address; maxWalletEnabled?: boolean }) => {
  const account = useActiveWalletContext();
  const [enableMaxWallet, setEnableMaxWallet] = useState<boolean | undefined>(maxWalletEnabled);

  const setMaxWalletEnabled = (): ThirdwebTransactionData => {
    return {
      address: tokenAddress,
      abi: bifkn314Abi,
      chain: account.chain,
      method: 'setMaxWalletEnabled',
      params: [!enableMaxWallet],
      preparingMessage: 'Preparing max wallet enabled transaction...',
      pendingMessage: 'Setting max wallet enabled...',
      successMessage: 'Max wallet enabled successfully!',
    };
  };

  const setMaxWalletEnabledConfirmed = () => {
    setEnableMaxWallet(!enableMaxWallet);
  };

  useEffect(() => {
    if (maxWalletEnabled !== undefined) {
      setEnableMaxWallet(maxWalletEnabled);
    }
  }, [maxWalletEnabled]);

  const maxWalletButtonText = enableMaxWallet ? 'Disable' : 'Enable';

  return (
    <Stack gap={1} direction={'row'} alignItems="center">
      <Typography variant="body1">Max Wallet </Typography>
      <CustomTransactionButton
        style={{ width: 'auto' }}
        client={client}
        getTransactionData={setMaxWalletEnabled}
        buttonLabel={maxWalletButtonText}
        onTransactionConfirmed={setMaxWalletEnabledConfirmed}
      />
    </Stack>
  );
};
export default MaxWalletEnable;
