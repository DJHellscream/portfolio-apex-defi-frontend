import { FlareOutlined } from '@mui/icons-material';
import { Card, CardContent, Stack, Typography, useTheme } from '@mui/material';

const PremierIntro = () => {
  const theme = useTheme();
  const primaryColor = theme.palette.primary.main;
  const secondaryColor = theme.palette.secondary.main;

  return (
    <Stack direction="column" spacing={2} justifyContent="center" alignItems="center">
      <Typography
        textAlign="center"
        fontSize="48px"
        fontWeight="600"
        sx={{
          background: `linear-gradient(90deg, ${primaryColor}, #8e44ad, ${secondaryColor})`,
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          display: 'inline-block',
        }}
      >
        Give Your Project the Premier Experience
      </Typography>
      <Card sx={{ border: 'none', width: '100%' }}>
        <CardContent>
          <Stack direction="row" spacing={1} justifyContent="center" alignItems="center">
            <FlareOutlined />
            <Typography textAlign="center" color={'text.secondary'} fontSize={'20px'} fontWeight={'400'}>
              Experience a next-gen launchpad
            </Typography>
            <FlareOutlined />
          </Stack>
          <br />
          <Typography
            textAlign="center"
            color={'text.secondary'}
            fontSize={'20px'}
            fontWeight={'400'}
            sx={{
              width: '60%',
              margin: '0 auto',
            }}
          >
            Apex Premier offers token creation, automated vesting options, flexible liquidity deployment, and robust
            yield farming in one platform. We provide a decentralized fundraising hub for your project&apos;s
            debut—unlocking a full suite of tools for an effortless launch.
          </Typography>
        </CardContent>
      </Card>
    </Stack>
  );
};

export default PremierIntro;
