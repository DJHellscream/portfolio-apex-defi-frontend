import React from 'react';
import {
  Box,
  Divider,
  LinearProgress,
  linearProgressClasses,
  Stack,
  styled,
  SxProps,
  Theme,
  Typography,
} from '@mui/material';
import { keyframes } from '@emotion/react';
import { InfoBox, InfoBoxNoBorder } from '@/config/types';
import { NATIVE_TOKENS } from '@/config/constants/constants';
import { useChainId } from 'wagmi';
import { ChainId } from '@/config/chains';

// Styled progress bar with gradient
const StyledLinearProgress = styled(LinearProgress)(({ theme }) => ({
  height: 24,
  borderRadius: 12,
  backgroundColor: theme.palette.grey[300],
  [`& .${linearProgressClasses.bar}`]: {
    borderRadius: 12,
    background: 'linear-gradient(to left, green, yellow, red)',
    width: '100%',
  },
}));

// Wiggle animation
const wiggleWithPause = keyframes`
  0%, 15% { transform: translateX(0); }
  1% { transform: translateX(-3px); }
  2% { transform: translateX(3px); }
  3% { transform: translateX(-2px); }
  4% { transform: translateX(2px); }
`;

// Rotation animation
const rotateBackAndForth = keyframes`
  0%, 15% { transform: rotate(0deg); }
  1% { transform: rotate(-2deg); }
  2% { transform: rotate(2deg); }
  3% { transform: rotate(-2deg); }
  4% { transform: rotate(2deg); }
`;

// Shatter animation
const shatterEffect = keyframes`
  0% { transform: scale(1) rotate(0deg); opacity: 1; }
  99% { transform: scale(1.5) rotate(0deg); opacity: 0; }
  100% { transform: scale(1) rotate(0deg); opacity: 1; }
`;

interface CustomBurstProgressBarProps {
  amount: number;
  currentNativeAmount?: number;
  totalNativeAmount?: number;
  hideTitle?: boolean;
  hideNativeAmount?: boolean;
  animate?: boolean;

  sx?: SxProps<Theme>;
}

const CustomBurstProgressBar: React.FC<CustomBurstProgressBarProps> = ({
  amount,
  currentNativeAmount,
  totalNativeAmount,
  hideTitle,
  hideNativeAmount,
  animate = true,

  sx,
}) => {
  const activeChainId: ChainId = useChainId(); // Avalanche Fuji C-Chain
  const safeAmount = Math.min(100, Math.max(0, amount)); // Ensure value is between 0-100
  const currentNativeAmountText =
    currentNativeAmount?.toLocaleString(undefined, { maximumFractionDigits: 1 }) ?? '0.00';
  const totalNativeAmountText = totalNativeAmount?.toLocaleString(undefined, { maximumFractionDigits: 1 }) ?? '0.00';

  const getAnimation = () => {
    if (safeAmount === 100) {
      return `${shatterEffect} 1s ease-in-out forwards`; // Shatter animation at 100%
    } else if (safeAmount > 90) {
      return `${rotateBackAndForth} 5.5s infinite`; // Rotation animation
    } else if (safeAmount > 75) {
      return `${wiggleWithPause} 5.5s infinite`; // Wiggle animation
    }
    return 'none'; // No animation
  };

  return (
    <InfoBox sx={{ ...sx, padding: 0 }}>
      <Stack direction="row" spacing={0} sx={{ width: '100%' }}>
        <InfoBoxNoBorder sx={{ flexBasis: '70%' }}>
          {!hideTitle && (
            <Typography variant="body3" color="text.secondary">
              BURST
            </Typography>
          )}
          <Box sx={{ position: 'relative', width: '100%' }}>
            <StyledLinearProgress
              variant="determinate"
              value={safeAmount}
              sx={{
                animation: animate ? getAnimation() : 'none', // Apply the appropriate animation
              }}
            />
            <Typography
              variant="body2"
              sx={{
                position: 'absolute',
                top: '50%',
                left: '50%',
                transform: 'translate(-50%, -50%)',
                color: safeAmount < 50 ? 'text.primary' : 'black',
                fontWeight: 'bold',
              }}
            >
              {safeAmount.toFixed(2)}%
            </Typography>
          </Box>
        </InfoBoxNoBorder>
        {!hideNativeAmount && (
          <>
            <Divider orientation="vertical" flexItem sx={{}} />
            <InfoBoxNoBorder sx={{ flexBasis: '30%', paddingX: '2px' }}>
              <Typography variant="body3" color="text.secondary">
                {NATIVE_TOKENS.SYMBOL[activeChainId]}
              </Typography>
              <Typography variant="body2" color="text.primary">
                {currentNativeAmountText} / {totalNativeAmountText}
              </Typography>
            </InfoBoxNoBorder>
          </>
        )}
      </Stack>
    </InfoBox>
  );
};

export default CustomBurstProgressBar;
