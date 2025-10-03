import { Typography, useTheme } from '@mui/material';
import { Grid } from '@mui/material';
import { PremierInfo } from '@/config/types';
import PremierBulletin from './PremierBulletin';

interface PremierBulletinFeaturedProps {
  premierInfos: PremierInfo[];
}

const PremierBulletinFeatured = ({ premierInfos }: PremierBulletinFeaturedProps) => {
  const theme = useTheme();
  const secondaryColor = theme.palette.secondary.main;

  return (
    <>
      <Grid item xs={12} textAlign={{ xs: 'center', sm: 'left' }}>
        <Typography
          fontSize="36px"
          fontWeight="600"
          sx={{
            color: `${secondaryColor}`,
          }}
        >
          Featured Premiers
        </Typography>
      </Grid>
      {!premierInfos ? (
        <Grid item xs={12}>
          <Typography variant="h6" color="error">
            No Available Bulletins
          </Typography>
        </Grid>
      ) : premierInfos.length === 0 ? (
        <Grid item xs={12}>
          <Typography variant="h6">No bulletins!</Typography>
        </Grid>
      ) : (
        <>
          {premierInfos.map((premierInfo) => (
            <PremierBulletin key={premierInfo.premierAddress} premierInfo={premierInfo} />
          ))}
        </>
      )}
    </>
  );
};

export default PremierBulletinFeatured;
