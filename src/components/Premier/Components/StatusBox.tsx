import { DoneAllOutlined } from '@mui/icons-material';
import { CheckCircleOutlineOutlined } from '@mui/icons-material';
import { Box, Typography, Stack } from '@mui/material';
import CountdownTimer from './CountdownTimer';
import { PremierCalculatedState, PremierInfo, PremierState } from '@/config/types';
import dayjs from 'dayjs';
import { secondaryColor } from '@/themes/AppThemeProvider';
import { red } from '@mui/material/colors';
interface StatusBoxProps {
  premierInfo: PremierInfo;
  onRefresh?: () => void;
}

const StatusBox = ({ premierInfo, onRefresh }: StatusBoxProps) => {
  const startTimestamp = Number(premierInfo?.premierDetails?.startTime);
  const duration = Number(premierInfo?.premierDetails?.duration);
  const endTimestamp = startTimestamp + duration;
  const showStatus = premierInfo && premierInfo.state && premierInfo.state >= PremierState.Approved;
  const isSaleActive = premierInfo.calculatedState === PremierCalculatedState.Active;
  const isSaleUpcoming = premierInfo.calculatedState === PremierCalculatedState.Upcoming;
  const isSaleEnded = premierInfo.calculatedState === PremierCalculatedState.Complete;
  const saleActiveOrEndedText = isSaleActive ? 'Active' : 'Ended';
  const isPastEndTime = dayjs().isAfter(dayjs(endTimestamp * 1000));
  const statusColor =
    premierInfo?.calculatedState === PremierCalculatedState.Complete
      ? red[600]
      : isSaleActive
        ? 'green'
        : secondaryColor;

  if (!showStatus) return null;

  return (
    <Box display="flex" justifyContent="flex-end">
      <Box
        sx={{
          border: '1px solid',
          borderColor: statusColor,
          borderRadius: 1,
          px: 1.5,
          py: 0.5,
          justifyContent: 'center',
          alignItems: 'center',
          width: 'fit-content',
          backgroundColor: 'rgba(0, 0, 0, 0.85)',
        }}
      >
        {isSaleUpcoming && (
          <CountdownTimer
            startTimestamp={startTimestamp}
            text={'Premieres in'}
            color={statusColor}
            onCountdownEnd={onRefresh}
          />
        )}
        {(isSaleActive || isSaleEnded) && (
          <Stack sx={{ color: statusColor }} direction="row" alignItems="center" spacing={0.5}>
            {isSaleActive ? <CheckCircleOutlineOutlined /> : <DoneAllOutlined />}
            <Typography
              variant="body2"
              sx={{
                whiteSpace: 'nowrap',
                display: 'inline-flex',
                alignItems: 'center',
              }}
            >
              {saleActiveOrEndedText}
            </Typography>
            {!isPastEndTime && !isSaleEnded && (
              <CountdownTimer startTimestamp={endTimestamp} text={'for'} color={statusColor} />
            )}
          </Stack>
        )}
      </Box>
    </Box>
  );
};

export default StatusBox;
