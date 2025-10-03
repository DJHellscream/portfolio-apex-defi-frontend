import { numberToDisplay } from '@/functions/toDisplayValue';
import { Typography, useTheme } from '@mui/material';
import { Stack } from '@mui/material';

interface TotalRaisedUSDProps {
  totalRaisedUSD: number;
  totalToRaiseUSD: number;
}

const TotalRaisedUSD = ({ totalRaisedUSD, totalToRaiseUSD }: TotalRaisedUSDProps) => {
  const primaryColor = useTheme().palette.primary.main;

  return (
    <Stack direction="column" alignItems="flex-end" spacing={0}>
      <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 0, lineHeight: 1 }}>
        Total $ Raised
      </Typography>
      <Typography
        variant="h4"
        color={primaryColor}
        fontFamily={'RobotoSlabVariable'}
        fontWeight={800}
        sx={{ lineHeight: 1 }}
      >
        {'$' + numberToDisplay(totalRaisedUSD, 2) + ' / ' + numberToDisplay(totalToRaiseUSD, 2)}
      </Typography>
    </Stack>
  );
};

export default TotalRaisedUSD;
