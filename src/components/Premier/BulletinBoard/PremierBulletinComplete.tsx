import { Typography, useTheme } from '@mui/material';
import { Grid } from '@mui/material';
import PremierBulletin from './PremierBulletin';
import { PremierInfo } from '@/config/types';

interface PremierBulletinCompleteProps {
  premierInfos: PremierInfo[];
}

const PremierBulletinComplete = ({ premierInfos }: PremierBulletinCompleteProps) => {
  const theme = useTheme();
  const secondaryColor = theme.palette.secondary.main;

  if (!premierInfos || premierInfos.length === 0) {
    return null;
  }

  return (
    <>
      <Grid item xs={12} textAlign={{ xs: 'center', sm: 'left' }} marginBottom={1}>
        <Typography
          fontSize="36px"
          fontWeight="600"
          sx={{
            color: `${secondaryColor}`,
          }}
        >
          Completed Premiers
        </Typography>
      </Grid>

      {premierInfos.map((premierInfo) => (
        <PremierBulletin key={premierInfo.premierAddress} premierInfo={premierInfo} />
      ))}
    </>
  );
};

export default PremierBulletinComplete;
