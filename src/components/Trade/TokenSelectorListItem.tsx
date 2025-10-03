import { Skeleton, Stack, Typography } from '@mui/material';
import { Address } from 'viem';
import TokenLogo from '@/components/Custom/TokenLogo';
import useGetWalletBalance from '@/hooks/Core/useGetWalletBalance';
import { bigIntToShortScale } from '@/functions/toDisplayValue';
import { useEffect, useState } from 'react';

const TokenSelectorListItem = ({ tokenAddress }: { tokenAddress: Address }) => {
  const [balance, setBalance] = useState<bigint | undefined>(undefined);
  const [symbol, setSymbol] = useState<string | undefined>(undefined);
  const [decimals, setDecimals] = useState<number | undefined>(undefined);

  const [fetchedBalance, fetchedSymbol, fetchedDecimals, isLoading, ,] = useGetWalletBalance(tokenAddress);

  const balanceString = balance && balance > 0 ? bigIntToShortScale(balance ?? 0n) : '';

  useEffect(() => {
    if (fetchedBalance !== balance) {
      setBalance(fetchedBalance);
    }
    if (fetchedSymbol !== symbol) {
      setSymbol(fetchedSymbol);
    }
    if (fetchedDecimals !== decimals) {
      setDecimals(fetchedDecimals);
    }
  }, [tokenAddress, fetchedBalance, fetchedSymbol, fetchedDecimals]);

  if (isLoading) {
    return <Skeleton variant="rectangular" width="50%" />;
  }

  return (
    <Stack direction={'row'} spacing={1} alignItems={'center'} justifyContent={'space-between'} width={'100%'}>
      <Stack direction={'row'} spacing={1} alignItems="center">
        <TokenLogo tokenAddress={tokenAddress} alt="currency logo" style={{ height: '38px' }} />
        <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center' }}>
          {symbol}
        </Typography>
      </Stack>
      <Typography variant="body3" sx={{ display: 'flex', alignItems: 'center', color: 'text.secondary' }}>
        {balanceString}
      </Typography>
    </Stack>
  );
};
export default TokenSelectorListItem;
