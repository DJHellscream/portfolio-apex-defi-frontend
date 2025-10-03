import { CalendarToday, CodeOutlined, LanguageOutlined, LockClockOutlined, OpenInNew } from '@mui/icons-material';
import { Group } from '@mui/icons-material';
import { Box, Card, CardContent, Skeleton, Stack, Typography } from '@mui/material';
import { BasicTokenInfo, PremierInfo } from '@/config/types';
import { shortenAddress, toEther } from 'thirdweb/utils';

interface PremierTokenInfoProps {
  premierInfo: PremierInfo;
  basicTokenInfo: BasicTokenInfo;
  basicTokenInfoLoading: boolean;
}

const PremierTokenInfo = ({ premierInfo, basicTokenInfo, basicTokenInfoLoading }: PremierTokenInfoProps) => {
  const renderContent = (content: React.ReactNode) => {
    return basicTokenInfoLoading ? <Skeleton width="100px" /> : content;
  };

  return (
    <Card sx={{ borderTopLeftRadius: 0, borderTopRightRadius: 0, '&:hover': { boxShadow: 'none' } }}>
      <CardContent>
        <Stack sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 2, p: 2, mt: 2 }} spacing={2}>
          <Stack direction="row" spacing={1} alignItems="flex-end" sx={{ width: '100%' }}>
            <CalendarToday fontSize="small" />
            <Typography variant="body1" lineHeight={1}>
              Token Name
            </Typography>
            <Box sx={{ flexGrow: 1, borderBottom: '1px solid', borderColor: 'divider', mx: 1 }} />
            <Typography variant="body1" lineHeight={1}>
              {renderContent(basicTokenInfo?.name)}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="flex-end" sx={{ width: '100%' }}>
            <LanguageOutlined fontSize="small" />
            <Typography variant="body1" lineHeight={1}>
              Token Symbol
            </Typography>
            <Box sx={{ flexGrow: 1, borderBottom: '1px solid', borderColor: 'divider', mx: 1 }} />
            <Typography variant="body1" lineHeight={1}>
              {renderContent(basicTokenInfo?.symbol)}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="flex-end" sx={{ width: '100%' }}>
            <Group fontSize="small" />
            <Typography variant="body1" lineHeight={1}>
              Token Decimals
            </Typography>
            <Box sx={{ flexGrow: 1, borderBottom: '1px solid', borderColor: 'divider', mx: 1 }} />
            <Typography variant="body1" lineHeight={1}>
              {renderContent(basicTokenInfo?.decimals)}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="flex-end" sx={{ width: '100%' }}>
            <LockClockOutlined fontSize="small" />
            <Typography variant="body1" lineHeight={1}>
              Token Supply
            </Typography>
            <Box sx={{ flexGrow: 1, borderBottom: '1px solid', borderColor: 'divider', mx: 1 }} />
            <Typography variant="body1" lineHeight={1}>
              {renderContent(Number(toEther(basicTokenInfo?.totalSupply ?? 0n)).toLocaleString())}
            </Typography>
          </Stack>

          <Stack direction="row" spacing={1} alignItems="flex-end" sx={{ width: '100%' }}>
            <CodeOutlined fontSize="small" />
            <Typography variant="body1" lineHeight={1}>
              Token Contract Address
            </Typography>
            <Box sx={{ flexGrow: 1, borderBottom: '1px solid', borderColor: 'divider', mx: 1 }} />
            <Box
              component="a"
              href={`https://snowtrace.io/address/${premierInfo?.premierDetails?.token}`}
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
              <Typography>{shortenAddress(premierInfo?.premierDetails?.token ?? '', 6)}</Typography>

              <OpenInNew fontSize="small" />
            </Box>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default PremierTokenInfo;
