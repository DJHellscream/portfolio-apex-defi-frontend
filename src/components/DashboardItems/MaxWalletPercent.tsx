import { bifkn314Abi, burstFactoryAbi } from '@/config/abi';
import { Stack } from '@mui/material';
import { useEffect, useState } from 'react';
import { Address } from 'viem';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { client } from '@/client';
import { ThirdwebTransactionData } from '@/config/types';
import MaxWalletPercentWithInput from '../Custom/MaxWalletPercentWithInput';
import { generateMarks } from '@/functions/helpers';
import { ChainId } from '@/config/chains';
import { useChainId } from 'wagmi';
import ADDRESSES from '@/config/constants/contracts';

const MaxWalletPercent = ({
  tokenAddress,
  isConnectedOwner,
  maxWallet,
  isBurst,
  onMaxWalletUpdateComplete,
}: {
  tokenAddress: Address;
  isConnectedOwner: boolean;
  maxWallet?: number;
  isBurst?: boolean;
  onMaxWalletUpdateComplete?: () => void;
}) => {
  const activeChainId: ChainId = useChainId();
  const account = useActiveWalletContext();
  const [maxWalletPercent, setMaxWalletPercent] = useState(0);
  const contractAddress = isBurst ? ADDRESSES.BURST_FACTORY_ADDRESS[activeChainId] : tokenAddress;
  const contractAbi = isBurst ? burstFactoryAbi : bifkn314Abi;

  const setMaxWalletPercentage = (): ThirdwebTransactionData => {
    const rate = maxWalletPercent;

    const params = isBurst ? [tokenAddress, rate * 100] : [rate * 100];
    console.log(params);
    return {
      address: contractAddress,
      abi: contractAbi,
      chain: account.chain,
      method: 'setMaxWalletPercent',
      params: params,
      preparingMessage: 'Preparing max wallet percentage transaction...',
      pendingMessage: 'Setting max wallet percentage...',
      successMessage: 'Max wallet percentage set successfully!',
    };
  };

  const handleUpdateComplete = () => {
    if (onMaxWalletUpdateComplete) onMaxWalletUpdateComplete();
  };

  useEffect(() => {
    if (maxWallet || maxWallet === 0) {
      setMaxWalletPercent(maxWallet);
    }
  }, [maxWallet]);

  return (
    <Stack direction={'column'} spacing={1}>
      <MaxWalletPercentWithInput
        maxWallet={Number(maxWalletPercent)}
        step={null}
        min={0}
        max={5}
        marks={generateMarks()}
        onChange={(value) => setMaxWalletPercent(value)}
        disabled={!isConnectedOwner}
      />
      {isConnectedOwner && (
        <CustomTransactionButton
          disabled={maxWalletPercent === maxWallet}
          client={client}
          getTransactionData={setMaxWalletPercentage}
          buttonLabel="Submit"
          onTransactionConfirmed={handleUpdateComplete}
        />
      )}
    </Stack>
  );
};
export default MaxWalletPercent;
