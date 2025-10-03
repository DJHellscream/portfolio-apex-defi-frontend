import React, { useEffect, useState } from 'react';
import { Card, CardContent, Typography, Stack, Avatar, CardHeader } from '@mui/material';
import useGetTokenInfo from '@/hooks/Core/useGetTokenInfo';
import useGetTokenLogoUrl from '@/hooks/Core/useGetTokenLogoUrl';
import useGetBinDetails from '@/hooks/Burst/useGetBinDetails';
import { Address, formatEther } from 'viem';
import { useHandleNavigation } from '@/hooks/Core/useHandleNavigation';
import { useChainId } from 'wagmi';
import { ChainId } from '@/config/chains';
import ADDRESSES from '@/config/constants/contracts';
import TokenLogo from '../Custom/TokenLogo';
import { green, red } from '@mui/material/colors';
import useBurstFactoryTokens from '@/providers/hooks/useBurstFactoryTokens';
import { distributionForChart } from '@/functions/helpers';
import CurveChart from '../Custom/CurveChart';
import CustomBurstProgressBar from '../Custom/CustomBurstProgressBar';

import { BurstSwapDetails, BurstTokenInfo } from '@/config/types';
import { fillPercentage } from '@/functions/burstHelpers';

interface BurstTokenCardProps {
  burstSwapDetails: BurstSwapDetails;
}

const BurstTokenMarqueeCard: React.FC<BurstTokenCardProps> = ({ burstSwapDetails }) => {
  const activeChainId: ChainId = useChainId();
  const burstFactoryAddress = ADDRESSES.BURST_FACTORY_ADDRESS[activeChainId];
  const nativeTokenAddress = ADDRESSES.WNATIVE_ADDRESS[activeChainId];
  const navigate = useHandleNavigation();
  const { burstTokenInfo } = useBurstFactoryTokens();
  const tokenAddress = burstSwapDetails.token as Address;
  const amountAvax =
    burstSwapDetails.type.toLowerCase() === 'buy' ? burstSwapDetails.amount1In : burstSwapDetails.amount1Out;
  const type = burstSwapDetails.type.toLowerCase();
  const currentTokenInfo = burstTokenInfo.find((token) => token?.burstTokenAddress === tokenAddress);

  const [tokenInfo] = useGetTokenInfo(tokenAddress);
  const [binDetails] = useGetBinDetails(burstFactoryAddress, tokenAddress);
  const initialSupply = currentTokenInfo?.initialSupply ?? BigInt(0);
  const curveIndex = currentTokenInfo?.curveIndex ?? 0;

  const tokenLogoUrl = useGetTokenLogoUrl(tokenAddress);

  const [glow, setGlow] = useState<boolean>(false);

  // Set the inset box shadow color to glow for 2 seconds on first render
  useEffect(() => {
    setGlow(true);
    const timer = setTimeout(() => setGlow(false), 2000);
    return () => clearTimeout(timer); // Cleanup timer on unmount
  }, []);

  return (
    <Card
      sx={{
        contentVisibility: 'auto',
        height: '102px',
        display: 'flex',
        flexDirection: 'row',
        cursor: 'pointer',
        minWidth: '299px',
        marginRight: 1,
        marginY: 1,
        flex: '0 0 auto',
        transition: 'box-shadow 0.3s ease-in-out',
        boxShadow: glow
          ? 'inset 0 0 10px 5px orange' // Inner glow effect when 'glow' is true
          : '0 2px 8px black', // Reduced shadow, // No glow otherwise
      }}
      onClick={() => navigate('burst', tokenAddress)}
    >
      <CardHeader
        title={
          <Typography fontSize="24px" fontWeight="600">
            {tokenInfo?.symbol ?? 'Burst'}
          </Typography>
        }
        subheader={tokenInfo?.name}
        subheaderTypographyProps={{ maxHeight: '40px', overflow: 'hidden', textOverflow: 'ellipsis' }}
        avatar={<Avatar sx={{ width: 56, height: 56 }} src={tokenLogoUrl} />}
      />
      <CardContent sx={{ flex: 1 }}>
        <Stack direction="column" justifyContent="center" spacing={1}>
          <Stack direction="row" spacing={1} alignItems="center" justifyContent={'right'}>
            <CurveChart distribution={distributionForChart(curveIndex)} height={32} width={32} />
            <Typography variant="body1" color={type === 'buy' ? green[400] : red[400]} fontWeight={'bold'}>
              {type === 'buy' ? 'Buy ' : 'Sell '}
            </Typography>
            <Typography variant="body1" color={type === 'buy' ? green[400] : red[400]} fontWeight={'bold'}>
              {parseFloat(formatEther(amountAvax)).toLocaleString(undefined, { maximumFractionDigits: 4 })}
            </Typography>
            <TokenLogo style={{ width: '16px', height: '16px' }} tokenAddress={nativeTokenAddress} alt="token logo" />
          </Stack>
          <CustomBurstProgressBar
            sx={{ border: 'none' }}
            hideTitle
            hideNativeAmount
            amount={fillPercentage({ initialSupply: initialSupply } as BurstTokenInfo, binDetails)}
          />
        </Stack>
      </CardContent>
    </Card>
  );
};

export default BurstTokenMarqueeCard;
