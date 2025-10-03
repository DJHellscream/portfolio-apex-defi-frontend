import { client } from '@/client';
import { bifkn314Abi } from '@/config/abi';
import { ChainId } from '@/config/chains';
import { NATIVE_TOKENS } from '@/config/constants/constants';
import { toDisplay } from '@/functions/toDisplayValue';
import useGetTokenDetails from '@/hooks/Core/useGetTokenDetails';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { Stack, Typography } from '@mui/material';
import { useEffect, useState } from 'react';
import { Address } from 'viem';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { ThirdwebTransactionData } from '@/config/types';

const ClaimFees = ({
  tokenAddress,
  accruedNative,
  accruedToken,
}: {
  tokenAddress: Address;
  accruedNative: bigint;
  accruedToken: bigint;
}) => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;
  const [accruedNativeFees, setAccruedNativeFees] = useState(accruedNative);
  const [accruedTokenFees, setAccruedTokenFees] = useState(accruedToken);
  const nativeText = NATIVE_TOKENS.SYMBOL[activeChainId];

  const [tokenInfo] = useGetTokenDetails(tokenAddress);

  const handleClaimFees = (): ThirdwebTransactionData => {
    return {
      address: tokenAddress,
      abi: bifkn314Abi,
      chain: account.chain,
      method: 'claimFees',
      params: [],
      preparingMessage: 'Preparing claim fees transaction...',
      pendingMessage: 'Claiming fees...',
      successMessage: 'Fees claimed successfully!',
    };
  };

  const handleClaimFeesConfirmed = () => {
    setAccruedNativeFees(0n);
    setAccruedTokenFees(0n);
  };

  useEffect(() => {
    setAccruedNativeFees(accruedNative);
    setAccruedTokenFees(accruedToken);
  }, [accruedNative, accruedToken]);

  function getTextColorNative() {
    return accruedNativeFees === 0n ? 'textPrimary' : 'green';
  }

  function getTextColorToken() {
    return accruedTokenFees === 0n ? 'textPrimary' : 'green';
  }

  return (
    <Stack direction={'column'} alignItems="center" gap={2}>
      <Typography variant="h4">Claim Accrued Fees</Typography>
      <Stack flexWrap={'wrap'} direction={'row'} alignItems="center" justifyContent={'center'} gap={2}>
        <Typography fontSize={'22px'} fontWeight={'bold'} color={getTextColorNative()}>
          {nativeText}: {toDisplay(accruedNativeFees)}
        </Typography>
        <Typography fontSize={'22px'} fontWeight={'bold'} color={getTextColorToken()}>
          {tokenInfo?.symbol}: {toDisplay(accruedTokenFees)}
        </Typography>
        <CustomTransactionButton
          style={{ whiteSpace: 'nowrap' }}
          client={client}
          disabled={accruedNativeFees === 0n && accruedTokenFees === 0n}
          getTransactionData={handleClaimFees}
          buttonLabel="Claim Fees"
          onTransactionConfirmed={handleClaimFeesConfirmed}
        />
      </Stack>
    </Stack>
  );
};
export default ClaimFees;
