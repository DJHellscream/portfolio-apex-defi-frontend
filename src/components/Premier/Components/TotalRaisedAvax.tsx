import { numberToDisplay } from '@/functions/toDisplayValue';
import { Typography } from '@mui/material';
import { Stack } from '@mui/material';
import { red } from '@mui/material/colors';

interface TotalRaisedAvaxProps {
  totalAvaxRaised: number;
  totalAvaxToRaise: number;
}

const TotalRaisedAvax = ({ totalAvaxRaised, totalAvaxToRaise }: TotalRaisedAvaxProps) => {
  return (
    <Stack direction="column" alignItems="flex-start" spacing={0}>
      <Typography variant="subtitle1" color="text.secondary" sx={{ mb: 0, lineHeight: 1 }}>
        Total Avax Raised
      </Typography>

      <Typography
        variant="h4"
        color={red[600]}
        fontFamily={'RobotoSlabVariable'}
        fontWeight={800}
        sx={{ lineHeight: 1 }}
      >
        {numberToDisplay(totalAvaxRaised, 4) + ' / ' + numberToDisplay(totalAvaxToRaise, 4)}
      </Typography>
    </Stack>
  );
};

export default TotalRaisedAvax;
