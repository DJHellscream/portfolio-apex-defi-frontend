import React, { useEffect } from 'react';
import { Typography, Card, CardContent, Stack, useMediaQuery, useTheme } from '@mui/material';
import { Address, formatEther, getAddress } from 'viem';
import { truncate } from '@/features/truncateAddress';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import useMoralisBurstTokenHolders, { MoralisBurstTokenHolder } from '@/hooks/Burst/useMoralisBurstTokenHolders';
import { ChainId } from '@/config/chains';
import { useBalance, useChainId } from 'wagmi';
import { CommentBox } from '@/config/types';
import { formatNumberWithDecimals } from '@/functions/toDisplayValue';
import ADDRESSES from '@/config/constants/contracts';
import { ApexBurstIcon, PharaohIcon } from '@/config/svgIcons';
import useGetPairAddresses from '@/hooks/Core/useGetPairAddresses';
import { getDexName, getDexNumber } from '@/functions/burstHelpers';
import useGetDistributorAddress from '@/hooks/Burst/useGetDistributorAddress';
import {
  BURN_ADDRESS,
  DEAD_ADDRESS,
  defaultDexAllocations,
  defaultDexAllocationsBase,
} from '@/config/constants/constants';
import TableSkeleton from '../Skeletons/TableSkeleton';

interface BurstHoldersListProps {
  burstFactoryAddress: Address;
  tokenAddress: Address;
  totalSupply: bigint;
}

const BurstHoldersList: React.FC<BurstHoldersListProps> = ({ burstFactoryAddress, tokenAddress, totalSupply }) => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = useChainId();
  const isBase = activeChainId === ChainId.BASE;
  const factoryAddress = ADDRESSES.BURST_FACTORY_ADDRESS[activeChainId];
  const isSmall = useMediaQuery('(max-width: 320px)');
  const isMedium = useMediaQuery('(min-width: 321px) and (max-width:  424px)');
  const isLarge = useMediaQuery('(min-width: 425px) and (max-width: 480px)');
  const isFull = useMediaQuery('(min-width: 481px)');
  const theme = useTheme();
  const [holderData, setHolderData] = React.useState<MoralisBurstTokenHolder[]>([]);
  const secondaryColor = theme.palette.secondary.main;

  const { data: deadBalance, isLoading: deadLoading } = useBalance({
    address: DEAD_ADDRESS,
    chainId: activeChainId,
    token: tokenAddress,
  });

  const { data: burnBalance, isLoading: burnLoading } = useBalance({
    address: BURN_ADDRESS,
    chainId: activeChainId,
    token: tokenAddress,
  });

  const { holders, loading, error } = useMoralisBurstTokenHolders(tokenAddress, activeChainId);
  const [dexPairs] = useGetPairAddresses(tokenAddress);
  const [distributorAddress] = useGetDistributorAddress(burstFactoryAddress, tokenAddress);

  useEffect(() => {
    if (holders && holders.length > 0) {
      setHolderData(holders);
    }

    const supplyFloat = parseFloat(formatEther(totalSupply));

    if (deadBalance !== undefined && deadBalance.value > 0n) {
      const valueFloat = parseFloat(formatEther(deadBalance.value));

      const deadHolder: MoralisBurstTokenHolder = {
        balance: deadBalance.value.toString(),
        balance_formatted: formatEther(deadBalance.value),
        is_contract: false,
        owner_address: DEAD_ADDRESS,
        percentage_relative_to_total_supply: ((valueFloat / supplyFloat) * 100).toString(),
      };

      holders.push(deadHolder);
    }

    if (burnBalance !== undefined && burnBalance.value > 0n) {
      const valueFloat = parseFloat(formatEther(burnBalance.value));

      const burnHolder: MoralisBurstTokenHolder = {
        balance: burnBalance.value.toString(),
        balance_formatted: formatEther(burnBalance.value),
        is_contract: false,
        owner_address: BURN_ADDRESS,
        percentage_relative_to_total_supply: ((valueFloat / supplyFloat) * 100).toString(),
      };

      holders.push(burnHolder);
    }

    setHolderData(
      holders.sort(
        (a, b) => parseFloat(b.percentage_relative_to_total_supply) - parseFloat(a.percentage_relative_to_total_supply),
      ),
    );
  }, [deadBalance, burnBalance, holders]);

  function getTruncationSize(): { nPrefix: number; nSuffix: number } {
    if (isLarge) {
      return { nPrefix: 10, nSuffix: 10 };
    }
    if (isMedium) {
      return { nPrefix: 6, nSuffix: 6 };
    }
    if (isSmall) {
      return { nPrefix: 4, nSuffix: 4 };
    }
    return { nPrefix: 4, nSuffix: 4 }; // Default truncation size
  }

  const isFactoryAddress = (address: string) => address.toLowerCase() === factoryAddress.toLowerCase();
  const getColor = (address: string) => {
    if (isFactoryAddress(address)) {
      return secondaryColor;
    }
    if (account?.address === address) {
      return theme.palette.primary.main;
    }

    if (address === BURN_ADDRESS || address === DEAD_ADDRESS) {
      return theme.palette.secondary.main;
    }

    return 'text.secondary';
  };

  const getPercentHolding = (holder: MoralisBurstTokenHolder) => {
    const formatted = Number(holder.percentage_relative_to_total_supply);
    if (isNaN(formatted)) {
      return '0';
    }
    if (formatted < 0.1) {
      return '< 0.10';
    }
    return formatNumberWithDecimals(holder.percentage_relative_to_total_supply, 2);
  };

  function getPairDex(pairAddress: Address) {
    const checksumPairAddress = getAddress(pairAddress);
    // Apex LP
    if (checksumPairAddress === tokenAddress) {
      return (
        <>
          <Typography sx={{ alignItems: 'center', display: 'flex' }} variant="body2" color="text.primary">
            <img src={defaultDexAllocations[0].img} alt={`${defaultDexAllocations[0].dex} logo`} height={'15px'} />
          </Typography>
          <Typography sx={{ alignItems: 'center', display: 'flex' }} variant="body2" color="text.primary">
            {getDexName('0')}
          </Typography>
        </>
      );
    }
    // Staking
    if (checksumPairAddress === distributorAddress) {
      return (
        <Typography sx={{ alignItems: 'center', display: 'flex' }} variant="body2" color="text.primary">
          <ApexBurstIcon style={{ height: '15px', color: secondaryColor }} /> Staking
        </Typography>
      );
    }

    const pair = isDexPair(checksumPairAddress)
      ? dexPairs.find((pair) => pair.pairAddress === checksumPairAddress)
      : null;
    if (!pair) return null;
    console.log('pair', pair);
    const dexNumber = getDexNumber(pair?.dexId ?? '');
    return (
      <>
        <Typography sx={{ alignItems: 'center', display: 'flex' }} variant="body2" color="text.primary">
          {dexNumber === 2 ? (
            <PharaohIcon sx={{ height: '15px', width: 'auto' }} />
          ) : (
            <img
              src={isBase ? defaultDexAllocationsBase[dexNumber - 10].img : defaultDexAllocations[dexNumber].img}
              alt={`${isBase ? defaultDexAllocationsBase[dexNumber - 10].img : defaultDexAllocations[dexNumber].dex} logo`}
              height={'15px'}
            />
          )}{' '}
        </Typography>
        {/* Show dex name if not the first dex because LFJ is in the image*/}
        {dexNumber !== 1 && (
          <Typography sx={{ alignItems: 'center', display: 'flex' }} variant="body2" color="text.primary">
            {getDexName(pair?.dexId ?? '')}
          </Typography>
        )}
      </>
    );
  }

  function isDexPair(pairAddress: Address) {
    return dexPairs.some((pair) => pair.pairAddress === pairAddress);
  }

  if (error) {
    return <Typography>{error}</Typography>;
  }

  if (loading || deadLoading || burnLoading) {
    return <TableSkeleton />;
  }

  return (
    <Card
      sx={{
        contentVisibility: 'auto',
        maxHeight: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'visible',
        scrollbarWidth: 'auto',
        scrollbarColor: `${theme.palette.primary.main} transparent`,
      }}
    >
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Top Holders
        </Typography>
        <Stack spacing={1} sx={{ maxHeight: '400px', overflowY: 'auto' }}>
          {(holderData as MoralisBurstTokenHolder[]).map((holder, index) => (
            <Stack key={index} spacing={1}>
              <CommentBox>
                <Stack direction="row" spacing={1} justifyContent="space-between">
                  <Stack direction="row" spacing={1}>
                    <Typography variant="body2" color="text.primary">
                      {index + 1}
                    </Typography>
                    <Typography
                      variant="body2"
                      sx={{ alignItems: 'center', display: 'flex' }}
                      color={getColor(holder.owner_address)}
                    >
                      {isFactoryAddress(holder.owner_address) && <ApexBurstIcon style={{ height: '15px' }} />}
                      {isFactoryAddress(holder.owner_address) ? (
                        <>
                          {truncate(holder.owner_address, { nPrefix: 4, nSuffix: 4 })}
                          <ApexBurstIcon style={{ height: '15px' }} />
                          {' Bonding Curve'}
                        </>
                      ) : isFull ? (
                        holder.owner_address
                      ) : (
                        truncate(holder.owner_address, getTruncationSize())
                      )}
                      {holder.owner_address === BURN_ADDRESS && ' (Burned)'}
                      {holder.owner_address === DEAD_ADDRESS && ' (Burned)'}
                    </Typography>
                    {getPairDex(holder.owner_address as Address)}
                  </Stack>
                  <Typography variant="body2" color="text.primary">
                    {getPercentHolding(holder)}%
                  </Typography>
                </Stack>
              </CommentBox>
            </Stack>
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default BurstHoldersList;
