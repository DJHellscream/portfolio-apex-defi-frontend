import { CalendarToday, CodeOutlined, LanguageOutlined, LockClockOutlined, OpenInNew } from '@mui/icons-material';
import { Group } from '@mui/icons-material';
import { Box, Card, CardContent, Stack, Typography } from '@mui/material';
import { PremierInfo } from '@/config/types';
import { PremierMetadata } from '@/hooks/Premier/useGetPremierMetadata';
import { shortenAddress } from 'thirdweb/utils';
import { useMemo } from 'react';

interface PremierSaleInfoProps {
  premierInfo: PremierInfo;
  metadata: Partial<PremierMetadata>;
}

const PremierSaleInfo = ({ premierInfo, metadata }: PremierSaleInfoProps) => {
  const startDate = useMemo(() => {
    if (!premierInfo.premierDetails?.startTime) return 'N/A';
    return new Date(Number(premierInfo.premierDetails.startTime) * 1000).toLocaleString();
  }, [premierInfo.premierDetails?.startTime]);

  const participants = useMemo(() => {
    if (!premierInfo.participants) return 'N/A';
    if (premierInfo.participants.length === 0) return '0';
    return premierInfo.participants.length.toLocaleString(undefined);
  }, [premierInfo.participants]);

  const vestingSchedule = useMemo(() => {
    if (!premierInfo.vestingDetails) return 'N/A';
    if (!premierInfo.vestingDetails.hasVesting) return 'No vesting schedule';

    const tgePercentage = (Number(premierInfo.vestingDetails.tgePercentage) / 10000) * 100;
    const cliffDurationSeconds = Number(premierInfo.vestingDetails.cliffDuration);
    const totalDurationSeconds = Number(premierInfo.vestingDetails.totalDuration);

    const cliffDays = Math.floor(cliffDurationSeconds / (60 * 60 * 24));
    const totalDays = Math.floor(totalDurationSeconds / (60 * 60 * 24));

    const cliffDuration =
      cliffDays >= 365
        ? `${Math.floor(cliffDays / 365)} year${Math.floor(cliffDays / 365) !== 1 ? 's' : ''} ${Math.floor((cliffDays % 365) / 30)} month${Math.floor((cliffDays % 365) / 30) !== 1 ? 's' : ''} ${cliffDays % 30} day${cliffDays % 30 !== 1 ? 's' : ''}`
        : cliffDays >= 30
          ? `${Math.floor(cliffDays / 30)} month${Math.floor(cliffDays / 30) !== 1 ? 's' : ''} ${cliffDays % 30} day${cliffDays % 30 !== 1 ? 's' : ''}`
          : `${cliffDays} day${cliffDays !== 1 ? 's' : ''}`;

    const totalDuration =
      totalDays >= 365
        ? `${Math.floor(totalDays / 365)} year${Math.floor(totalDays / 365) !== 1 ? 's' : ''} ${Math.floor((totalDays % 365) / 30)} month${Math.floor((totalDays % 365) / 30) !== 1 ? 's' : ''} ${totalDays % 30} day${totalDays % 30 !== 1 ? 's' : ''}`
        : totalDays >= 30
          ? `${Math.floor(totalDays / 30)} month${Math.floor(totalDays / 30) !== 1 ? 's' : ''} ${totalDays % 30} day${totalDays % 30 !== 1 ? 's' : ''}`
          : `${totalDays} day${totalDays !== 1 ? 's' : ''}`;

    const cliffAccumulates = premierInfo.vestingDetails.cliffAccumulates;

    return `${tgePercentage}% at TGE, ${cliffDuration} to cliff ${cliffAccumulates ? '(accumulates)' : '(does not accumulate)'}, ${totalDuration} total`;
  }, [premierInfo.vestingDetails]);

  return (
    <Card sx={{ borderTopLeftRadius: 0, borderTopRightRadius: 0, '&:hover': { boxShadow: 'none' } }}>
      <CardContent>
        <Stack sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 2, mt: 2 }} spacing={2}>
          <Stack direction="row" spacing={1} alignItems="flex-end" sx={{ width: '100%' }}>
            <CalendarToday fontSize="small" />
            <Typography variant="body1" lineHeight={1}>
              Start Date
            </Typography>
            <Box sx={{ flexGrow: 1, borderBottom: '1px solid', borderColor: 'divider', mx: 1 }} />
            <Typography variant="body1" lineHeight={1}>
              {startDate}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="flex-end" sx={{ width: '100%' }}>
            <LanguageOutlined fontSize="small" />
            <Typography variant="body1" lineHeight={1}>
              Project Website
            </Typography>
            <Box sx={{ flexGrow: 1, borderBottom: '1px solid', borderColor: 'divider', mx: 1 }} />
            <Box
              component="a"
              href={metadata?.projectUrl?.startsWith('http') ? metadata.projectUrl : `https://${metadata?.projectUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1,
                color: 'text.secondary',
                textDecoration: 'none',
                mt: 1,
                '&:hover': {
                  color: 'text.primary',
                },
              }}
            >
              <Typography>{metadata?.projectUrl}</Typography>
              <OpenInNew fontSize="small" />
            </Box>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="flex-end" sx={{ width: '100%' }}>
            <Group fontSize="small" />
            <Typography variant="body1" lineHeight={1}>
              Participants
            </Typography>
            <Box sx={{ flexGrow: 1, borderBottom: '1px solid', borderColor: 'divider', mx: 1 }} />
            <Typography variant="body1" lineHeight={1}>
              {participants}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="flex-end" sx={{ width: '100%' }}>
            <LockClockOutlined fontSize="small" />
            <Typography variant="body1" lineHeight={1}>
              Vesting Schedule*
            </Typography>
            <Box sx={{ flexGrow: 1, borderBottom: '1px solid', borderColor: 'divider', mx: 1 }} />
            <Typography variant="body1" lineHeight={1}>
              {vestingSchedule}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="flex-end" sx={{ width: '100%' }}>
            <CodeOutlined fontSize="small" />
            <Typography variant="body1" lineHeight={1}>
              Premier Contract Address
            </Typography>
            <Box sx={{ flexGrow: 1, borderBottom: '1px solid', borderColor: 'divider', mx: 1 }} />
            <Box
              component="a"
              href={`https://snowtrace.io/address/${premierInfo?.premierAddress}`}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1,
                color: 'text.secondary',
                textDecoration: 'none',
                mt: 1,
                '&:hover': {
                  color: 'text.primary',
                },
              }}
            >
              <Typography>{shortenAddress(premierInfo?.premierAddress, 6)}</Typography>
              <OpenInNew fontSize="small" />
            </Box>
          </Stack>
        </Stack>
        <Typography variant="subtitle1" fontSize="14px" color="text.secondary" marginLeft={1} marginTop={1}>
          *Tokens are claimable after the sale ends or during the vesting period.
        </Typography>
      </CardContent>
    </Card>
  );
};

export default PremierSaleInfo;
