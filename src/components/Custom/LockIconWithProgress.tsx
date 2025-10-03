import { LockOutlined } from '@mui/icons-material';
import { Tooltip, Stack, Typography, Box, LinearProgress, useTheme } from '@mui/material';
import { CircularProgressbar, CircularProgressbarWithChildren, buildStyles } from 'react-circular-progressbar';
import 'react-circular-progressbar/dist/styles.css';

export type LockIconWithProgressProps = {
  totalLPSupply: bigint;
  percentLocked: number;
  percentStaked: number;
  size?: number;
  locksByToken: { amount: bigint; unlockTime: bigint }[];
};

const LockIconWithProgress = ({
  percentLocked,
  percentStaked,
  size = 40,
  locksByToken,
  totalLPSupply,
}: LockIconWithProgressProps) => {
  const theme = useTheme();
  const secondaryColor = theme.palette.secondary.main;

  const formatTimeLeft = (unlockTime: bigint) => {
    const now = new Date().getTime() / 1000;
    const timeLeftInSeconds = Number(unlockTime) - now;

    if (timeLeftInSeconds <= 0) return 'Expired';

    const years = Math.floor(timeLeftInSeconds / (365 * 24 * 60 * 60));
    const months = Math.floor((timeLeftInSeconds % (365 * 24 * 60 * 60)) / (30 * 24 * 60 * 60));
    const days = Math.floor((timeLeftInSeconds % (30 * 24 * 60 * 60)) / (24 * 60 * 60));
    const hours = Math.floor((timeLeftInSeconds % (24 * 60 * 60)) / (60 * 60));
    const minutes = Math.floor((timeLeftInSeconds % (60 * 60)) / 60);
    const seconds = Math.floor(timeLeftInSeconds % 60);

    const timeParts = [];

    if (years === 0 && months === 0 && days === 0) return `${hours}h ${minutes}m ${seconds}s`;
    if (years === 0 && months === 0 && days === 0 && hours === 0) return `${minutes}m ${seconds}s`;

    if (years > 0) timeParts.push(`${years} years`);
    if (months > 0) timeParts.push(`${months} months`);
    if (days > 0) timeParts.push(`${days} days`);
    if (hours > 0) timeParts.push(`${hours} hours`);

    return timeParts.join(', ');
  };

  const topLocks = locksByToken
    .filter((lock) => lock.unlockTime > Date.now() / 1000)
    .sort((a, b) => {
      if (b.amount !== a.amount) return Number(b.amount - a.amount);
      return Number(b.unlockTime - a.unlockTime);
    });

  return (
    <Tooltip
      title={
        <Stack spacing={1}>
          <Typography variant="body2">
            Total Liquidity{' '}
            <Box component="span" color="success.main">
              Locked
            </Box>{' '}
            or{' '}
            <Box component="span" color="secondary.main">
              Staked
            </Box>
          </Typography>
          <Box>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="body2">{percentLocked.toFixed(2)}%</Typography>
              <LinearProgress
                variant="buffer"
                color="success"
                value={percentLocked}
                valueBuffer={100}
                sx={{ width: '175px' }}
              />
            </Stack>
            <Stack direction="row" alignItems="center" spacing={1}>
              <Typography variant="body2">{percentStaked.toFixed(2)}%</Typography>
              <LinearProgress
                variant="buffer"
                color="secondary"
                value={percentStaked}
                valueBuffer={100}
                sx={{ width: '175px' }}
              />
            </Stack>
          </Box>
          <Stack direction="row" alignItems="center" spacing={1} justifyContent={'space-between'}>
            <Typography variant="body2" color={'success.main'} sx={{ pt: 1 }}>
              Top Locks
            </Typography>
            <Typography variant="body2">Time left</Typography>
          </Stack>
          {topLocks.slice(0, 3).map((lock, index) => (
            <Box key={index}>
              <Stack direction="row" alignItems="center" spacing={1} justifyContent={'space-between'}>
                <Typography variant="body2">
                  {/* Percent of the totalLocked */}
                  {((Number(lock.amount) / Number(totalLPSupply)) * 100).toFixed(2)}%
                </Typography>
                <Typography variant="body2">{formatTimeLeft(lock.unlockTime)}</Typography>
              </Stack>
              <LinearProgress
                variant="buffer"
                color="success"
                value={(Number(lock.amount) / Number(totalLPSupply)) * 100}
                valueBuffer={100}
                sx={{ width: '100%' }}
              />
            </Box>
          ))}
        </Stack>
      }
      placement="top"
      arrow
    >
      <Box position="relative" display="flex" justifyContent="center" alignItems="center">
        {/* <CircularProgress variant="determinate" color="success" value={percentLocked} size={size} /> */}
        <div style={{ position: 'relative', width: size, height: size }}>
          <CircularProgressbarWithChildren
            value={percentStaked + percentLocked}
            styles={buildStyles({
              pathColor: secondaryColor,
              trailColor: 'transparent',
              strokeLinecap: 'butt',
            })}
          >
            <CircularProgressbar
              value={percentLocked}
              styles={buildStyles({
                pathColor: 'green',
                trailColor: 'transparent',
                strokeLinecap: 'butt',
              })}
            />
          </CircularProgressbarWithChildren>
        </div>
        <Box
          top={0}
          left={0}
          bottom={0}
          right={0}
          position="absolute"
          display="flex"
          alignItems="center"
          justifyContent="center"
        >
          <LockOutlined style={{ fontSize: size / 2 }} />
        </Box>
      </Box>
    </Tooltip>
  );
};

export default LockIconWithProgress;
