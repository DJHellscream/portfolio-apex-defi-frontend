import { Address } from 'viem';
import { bifkn314Abi } from '@/config/abi';
import { Stack, Typography, Slider } from '@mui/material';
import { useEffect, useState } from 'react';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { ThirdwebTransactionData } from '@/config/types';
import { client } from '@/client';

const SetTradingFees = ({
  tokenAddress,
  isConnectedOwner,
  tradingFee,
}: {
  tokenAddress: Address;
  isConnectedOwner: boolean;
  tradingFee?: bigint;
}) => {
  const account = useActiveWalletContext();
  const [tradingFees, setTradingFees] = useState(0n);

  const setTradingFeeRate = (): ThirdwebTransactionData => {
    const rate = tradingFees;
    return {
      address: tokenAddress,
      abi: bifkn314Abi,
      chain: account.chain,
      method: 'setTradingFeeRate',
      params: [rate],
      preparingMessage: 'Preparing trading fee transaction...',
      pendingMessage: 'Setting trading fee...',
      successMessage: 'Trading fee set successfully!',
    };
  };

  useEffect(() => {
    if (tradingFee || tradingFee === 0n) {
      setTradingFees(tradingFee);
    }
  }, [tradingFee]);

  return (
    <Stack direction={'column'}>
      <Typography variant="body2" gutterBottom>
        Trading Fee: {(tradingFees / 100n).toString()}%
      </Typography>
      <Slider
        min={0}
        max={5}
        marks
        valueLabelDisplay="auto"
        value={Number(tradingFees / 100n)}
        onChange={(_, value) => setTradingFees(BigInt((value as number) * 100))}
        disabled={!isConnectedOwner}
      />
      {isConnectedOwner && (
        <CustomTransactionButton client={client} getTransactionData={setTradingFeeRate} buttonLabel="Submit" />
      )}
    </Stack>
  );
};

export default SetTradingFees;
