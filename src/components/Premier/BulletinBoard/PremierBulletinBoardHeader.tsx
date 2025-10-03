import { Typography, Card, CardContent, Stack, useTheme } from '@mui/material';
import { FormatListBulletedOutlined } from '@mui/icons-material';
import CustomBackButton from '@/components/Custom/CustomBackButton';

const PremierBulletinBoardHeader = () => {
  const theme = useTheme();
  const primaryColor = theme.palette.primary.main;
  const secondaryColor = theme.palette.secondary.main;

  return (
    <>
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
        Bulletin Board
      </Typography>
      <CustomBackButton path="/premier" text="back to premier feature list" sx={{ justifyContent: 'flex-start' }} />
      <Card sx={{ border: 'none', width: '100%' }}>
        <CardContent>
          {/* <Stack direction="row" spacing={1} justifyContent="center" alignItems="center">
            <FormatListBulletedOutlined />
            <Typography textAlign="center" color={'text.secondary'} fontSize={'20px'} fontWeight={'400'}>
              This needs to say something
            </Typography>
            <FormatListBulletedOutlined />
          </Stack>
          <br /> */}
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
            Discover all the Active, Upcoming, and Completed Premier Sales
          </Typography>
        </CardContent>
      </Card>
    </>
  );
};

export default PremierBulletinBoardHeader;
