import { Card, CardContent, Box } from '@mui/material';
import PremierDocumentation from './PremierDocumentation';
import { Address } from 'viem';

interface PremierAboutProps {
  premierAddress: Address;
}

const PremierAbout = ({ premierAddress }: PremierAboutProps) => {
  return (
    <Card
      sx={{
        borderTopLeftRadius: 0,
        borderTopRightRadius: 0,
        '&:hover': { boxShadow: 'none' },
        minHeight: '800px', // Pre-allocate space
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <CardContent>
        <Box sx={{ height: '800px', overflow: 'hidden' }}>
          <PremierDocumentation source="github" premierAddress={premierAddress} />
        </Box>
      </CardContent>
    </Card>
  );
};

export default PremierAbout;
