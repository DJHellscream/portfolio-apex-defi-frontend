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
import { InfoBoxNoBorder } from '@/config/types';
import { NATIVE_TOKENS } from '@/config/constants/constants';
import { useChainId } from 'wagmi';
import { ChainId } from '@/config/chains';
import { red } from '@mui/material/colors';

// Styled progress bar with gradient
const StyledLinearProgress = styled(LinearProgress)(({ theme }) => ({
  height: 24,
  borderRadius: 12,
  backgroundColor: theme.palette.grey[300],
  [`& .${linearProgressClasses.bar}`]: {
    borderRadius: 12,
    background: `linear-gradient(to right, ${red[900]},${theme.palette.primary.main})`,
    width: '100%',
  },
}));

interface CustomPremierProgressBarProps {
  amount: number;
  currentNativeAmount?: number;
  totalNativeAmount?: number;
  hideTitle?: boolean;
  hideNativeAmount?: boolean;
  sx?: SxProps<Theme>;
  noPadding?: boolean;
}

const CustomPremierProgressBar: React.FC<CustomPremierProgressBarProps> = ({
  amount,
  currentNativeAmount,
  totalNativeAmount,
  hideTitle,
  hideNativeAmount,
  sx,
  noPadding,
}) => {
  const activeChainId: ChainId = useChainId(); // Avalanche Fuji C-Chain
  const safeAmount = Math.min(100, Math.max(0, amount)); // Ensure value is between 0-100
  const currentNativeAmountText =
    currentNativeAmount?.toLocaleString(undefined, { maximumFractionDigits: 1 }) ?? '0.00';
  const totalNativeAmountText = totalNativeAmount?.toLocaleString(undefined, { maximumFractionDigits: 1 }) ?? '0.00';

  return (
    <InfoBoxNoBorder sx={{ ...sx }} noPadding={noPadding}>
      <Stack direction="row" spacing={0} sx={{ width: '100%' }}>
        <InfoBoxNoBorder sx={{ flexBasis: '70%' }} noPadding={noPadding}>
          {!hideTitle && (
            <Typography variant="body3" color="text.secondary">
              Sale Progress
            </Typography>
          )}
          <Box sx={{ position: 'relative', width: '100%' }}>
            <StyledLinearProgress variant="determinate" value={safeAmount} />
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
            <Divider orientation="vertical" flexItem />
            <InfoBoxNoBorder sx={{ flexBasis: '30%', paddingX: '2px' }} noPadding={noPadding}>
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
    </InfoBoxNoBorder>
  );
};

export default CustomPremierProgressBar;
