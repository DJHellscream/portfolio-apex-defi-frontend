import { Stack, Typography } from '@mui/material';
import { Address } from 'viem';
import TokenLogo from '@/components/Custom/TokenLogo';
import { PoolInfo } from '@/config/types';
import useGetTokenNameSymbol from '@/hooks/Core/useGetTokenNameSymbol';
import useGetTokenAddressByLPAddress from '@/hooks/Core/useGetTokenAddressByLPAddress';
import { useEffect, useState } from 'react';

const StakingPoolListItem = ({ poolInfo }: { poolInfo: PoolInfo }) => {
  const [tokenAddress, setTokenAddress] = useState<Address | undefined>(undefined);
  const [nameAndSymbol, setNameAndSymbol] = useState<{ name: string; symbol: string } | undefined>(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);
  const [errorName, setErrorName] = useState<string | undefined>(undefined);
  const [poolInfoState, setPoolInfoState] = useState<PoolInfo | undefined>(poolInfo);

  const [fetchedTokenAddress, tokenAddressLoading, tokenAddressError] = useGetTokenAddressByLPAddress(
    poolInfoState?.stakeToken,
  );
  const [fetchedNameAndSymbol, nameAndSymbolLoading, nameAndSymbolError] = useGetTokenNameSymbol(
    tokenAddress ?? poolInfoState?.stakeToken,
  );

  useEffect(() => {
    if (poolInfoState?.stakeToken !== poolInfo?.stakeToken) {
      setPoolInfoState(poolInfo);
    }
    if (fetchedTokenAddress !== tokenAddress) {
      setTokenAddress(fetchedTokenAddress);
    }
    if (fetchedNameAndSymbol !== nameAndSymbol) {
      setNameAndSymbol({ name: fetchedNameAndSymbol?.name ?? '', symbol: fetchedNameAndSymbol?.symbol ?? '' });
    }
    if (isLoading !== (tokenAddressLoading || nameAndSymbolLoading)) {
      setIsLoading(tokenAddressLoading || nameAndSymbolLoading);
    }
  }, [
    fetchedTokenAddress,
    tokenAddressLoading,
    tokenAddressError,
    fetchedNameAndSymbol,
    nameAndSymbolLoading,
    nameAndSymbolError,
    poolInfoState?.stakeToken,
    poolInfo?.stakeToken,
  ]);

  const isSingleSided = tokenAddress === undefined;
  const symbolText = nameAndSymbol?.symbol + (isSingleSided ? '' : ' LP');
  const tokenAddressText: Address = (isSingleSided ? poolInfoState?.stakeToken : tokenAddress) as Address;

  return (
    <Stack direction={'row'} spacing={1} alignItems={'center'} justifyContent={'space-between'} width={'100%'}>
      <Stack direction={'row'} spacing={0} alignItems="center">
        <TokenLogo tokenAddress={tokenAddressText} alt="currency logo" />
        <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center' }}>
          {symbolText}
        </Typography>
      </Stack>
    </Stack>
  );
};
export default StakingPoolListItem;
