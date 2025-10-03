import { bifkn314Abi } from '@/config/abi';
import { ThirdwebTransactionData } from '@/config/types';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { Address } from 'viem';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { client } from '@/client';

const EnableTrading = ({ tokenAddress, isTradingEnabled }: { tokenAddress: Address; isTradingEnabled?: boolean }) => {
  const account = useActiveWalletContext();
  const [tradingEnabled, setTradingEnabled] = useState<boolean | undefined>(isTradingEnabled);

  const enableTrading = (): ThirdwebTransactionData => {
    return {
      abi: bifkn314Abi,
      address: tokenAddress,
      params: [],
      chain: account.chain,
      method: 'setTradingEnabled',
      preparingMessage: 'Preparing to enable trading...',
      pendingMessage: 'Enabling trading ...!',
      successMessage: 'Trading enabled successfully!',
    };
  };

  const tradingButtonText = tradingEnabled ? 'Active' : 'Enable';

  const handleEnableTradingConfirmed = () => {
    setTradingEnabled(true);
  };

  useEffect(() => {
    if (isTradingEnabled !== undefined) {
      setTradingEnabled(isTradingEnabled);
    }
  }, [isTradingEnabled]);

  return (
    <Stack gap={1} direction={'row'} alignItems="center">
      <Typography variant="body1">Trading </Typography>
      <CustomTransactionButton
        style={{ width: 'auto' }}
        client={client}
        disabled={tradingEnabled}
        getTransactionData={enableTrading}
        onTransactionConfirmed={handleEnableTradingConfirmed}
        buttonLabel={tradingButtonText}
      />
    </Stack>
  );
};
export default EnableTrading;
