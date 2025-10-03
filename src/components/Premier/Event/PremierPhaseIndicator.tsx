import { Box, Typography } from '@mui/material';
import { PremierPhase, PremierCalculatedState } from '@/config/types';
import { Address } from 'viem';
import { PREMIER_PHASE_DURATION } from '@/config/constants/constants';

interface PremierPhaseIndicatorProps {
  premierAddress: Address;
  phase?: PremierPhase;
  calculatedState?: PremierCalculatedState;
  startTime?: number;
  duration?: number;
}

const getPhaseImage = (phase: PremierPhase | 'complete') => {
  if (phase === 'complete') return '/images/premier/3.jpg';
  return `/images/premier/${phase}.jpg`;
};

const formatDateTime = (timestamp?: number) => {
  if (!timestamp) return { date: undefined, time: undefined };
  const date = new Date(timestamp * 1000);

  return {
    date: date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }),
    time: date.toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }),
  };
};

const PhaseBox = ({
  active,
  label,
  phase,
  timestamp,
}: {
  active: boolean;
  label: string;
  phase: PremierPhase | 'complete';
  timestamp?: number;
}) => {
  const { date, time } = formatDateTime(timestamp);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <Box
        component="img"
        src={getPhaseImage(phase)}
        alt={`${label} Phase`}
        sx={{
          width: 120,
          height: 120,
          borderRadius: '50%',
          objectFit: 'cover',
          filter: active ? 'none' : 'grayscale(100%) opacity(50%)',
          transition: 'filter 0.3s ease',
        }}
      />
      <Typography variant="body1" sx={{ mt: 1, textAlign: 'center', width: '100%' }}>
        {label}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center', width: '100%', lineHeight: 1 }}>
        {date || '\u00A0'}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ textAlign: 'center', width: '100%', lineHeight: 1.5 }}>
        {time || '\u00A0'}
      </Typography>
    </Box>
  );
};

const PremierPhaseIndicator = ({
  premierAddress,
  phase,
  calculatedState,
  startTime,
  duration,
}: PremierPhaseIndicatorProps) => {
  const isComplete = calculatedState === PremierCalculatedState.Complete;
  const isActive = calculatedState === PremierCalculatedState.Active;
  const phaseNumber = typeof phase === 'number' ? phase : -1;

  const hasWhitelist = PREMIER_PHASE_DURATION[premierAddress]?.hasWhitelist ?? false;
  const hasXAPEX = PREMIER_PHASE_DURATION[premierAddress]?.hasXAPEX ?? false;
  const hasPublic = PREMIER_PHASE_DURATION[premierAddress]?.hasPublic ?? false;
  // Convert days to seconds
  const whitelistDuration = (PREMIER_PHASE_DURATION[premierAddress]?.whitelistDuration ?? 0) * 60 * 60 * 24;
  // Convert days to seconds
  const xAPEXDuration = (PREMIER_PHASE_DURATION[premierAddress]?.xAPEXDuration ?? 0) * 60 * 60 * 24;

  const isPhaseActive = (checkPhase: PremierPhase) => {
    if (!isActive && !isComplete) return false;
    if (checkPhase === PremierPhase.Whitelist && !hasWhitelist) return false;
    if (checkPhase === PremierPhase.Staking && !hasXAPEX) return false;
    if (checkPhase === PremierPhase.Public && !hasPublic) return false;
    if (isComplete) return true;
    return typeof checkPhase === 'number' && checkPhase <= phaseNumber;
  };

  const whitelistTime = hasWhitelist ? startTime : undefined;
  const xAPEXTime = hasXAPEX ? (startTime && duration ? startTime + whitelistDuration : undefined) : undefined;
  const publicTime = hasPublic
    ? startTime && duration
      ? startTime + whitelistDuration + xAPEXDuration
      : undefined
    : undefined;
  const endTime = startTime && duration ? startTime + duration : undefined;

  const transformY = 'translateY(-26px)';

  return (
    <Box sx={{ marginTop: 4 }}>
      <Box
        sx={{
          overflowX: 'auto',
          overflowY: 'hidden',
          WebkitOverflowScrolling: 'touch',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          '&::-webkit-scrollbar': {
            display: 'none',
          },
          px: 2,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            width: 'fit-content',
            minWidth: { xs: '100%', md: 'auto' },
          }}
        >
          <PhaseBox
            active={isPhaseActive(PremierPhase.Whitelist)}
            label="Whitelist"
            phase={PremierPhase.Whitelist}
            timestamp={whitelistTime}
          />

          <Box sx={{ width: '60px', borderBottom: '1px solid', borderColor: 'white', transform: transformY }} />

          <PhaseBox
            active={isPhaseActive(PremierPhase.Staking)}
            label="xAPEX"
            phase={PremierPhase.Staking}
            timestamp={xAPEXTime}
          />

          <Box sx={{ width: '60px', borderBottom: '1px solid', borderColor: 'white', transform: transformY }} />

          <PhaseBox
            active={isPhaseActive(PremierPhase.Public)}
            label="Public"
            phase={PremierPhase.Public}
            timestamp={publicTime}
          />

          <Box sx={{ width: '60px', borderBottom: '1px solid', borderColor: 'white', transform: transformY }} />

          <PhaseBox active={isComplete} label="Sale Ends" phase="complete" timestamp={endTime} />
        </Box>
      </Box>
    </Box>
  );
};

export default PremierPhaseIndicator;
