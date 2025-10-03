import { FunctionComponent } from 'react';
import { Grid, Avatar, Typography, Box, Stack, Button } from '@mui/material';
import { ApexToken, isWrappedToken } from './types';
import { getTokenLogoUrl } from '@/functions/getTokenLogoUrl';
import LayersIcon from '@mui/icons-material/Layers'; // Import the layers icon
import bluechipListOrder from '@/apex_bluechip_list_order.json';

interface BluechipTokenButtonsProps {
  tokens: ApexToken[];
  onTokenClick: (token: ApexToken) => void;
}

const TokenButton: FunctionComponent<{ token: ApexToken; onClick: () => void }> = ({ token, onClick }) => {
  const hasMultipleVersions = isWrappedToken(token);

  return (
    <Button
      onClick={onClick}
      variant="outlined"
      sx={{
        width: '100%',
        height: '36px',
        justifyContent: 'flex-start',
        padding: '4px 8px',
        position: 'relative',
        overflow: 'hidden',
        textTransform: 'none',
        borderColor: 'primary.main',
        backgroundColor: 'transparent',
        '&:hover': {
          borderColor: 'primary.main',
          backgroundColor: 'action.hover',
        },
      }}
    >
      <Stack direction="row" spacing={0.5} alignItems="center" width="100%">
        <Avatar
          src={getTokenLogoUrl(token)}
          alt={isWrappedToken(token) ? token.underlyingToken.symbol : token.symbol}
          sx={{ width: 20, height: 20 }}
        />
        <Typography variant="body2" noWrap fontSize="0.8rem">
          {isWrappedToken(token) ? token.underlyingToken.symbol : token.symbol}
        </Typography>
        {hasMultipleVersions && (
          <LayersIcon
            sx={{
              ml: 'auto',
              width: 16,
              height: 16,
              color: 'primary.main',
            }}
          />
        )}
      </Stack>
    </Button>
  );
};

const BluechipTokenButtons: FunctionComponent<BluechipTokenButtonsProps> = ({ tokens, onTokenClick }) => {
  if (tokens.length === 0) {
    return null;
  }

  // Define the priority order for tokens
  const priorityOrder = bluechipListOrder;

  // Sort tokens according to the priority list
  const sortedTokens = [...tokens].sort((a, b) => {
    const symbolA = isWrappedToken(a) ? a.underlyingToken.symbol : a.symbol;
    const symbolB = isWrappedToken(b) ? b.underlyingToken.symbol : b.symbol;

    const indexA = priorityOrder.indexOf(symbolA);
    const indexB = priorityOrder.indexOf(symbolB);

    // If both tokens are in the priority list, sort by their position in the list
    if (indexA >= 0 && indexB >= 0) {
      return indexA - indexB;
    }

    // If only one token is in the priority list, it comes first
    if (indexA >= 0) return -1;
    if (indexB >= 0) return 1;

    // For tokens not in the priority list, sort alphabetically
    return symbolA.localeCompare(symbolB);
  });

  return (
    <Box>
      <Typography variant="subtitle2" color="text.secondary" sx={{ px: 1, mb: 0.5 }}>
        Popular Tokens
      </Typography>
      <Grid container spacing={0.5}>
        {sortedTokens.map((token) => (
          <Grid item xs={4} sm={2.4} key={token.address as string}>
            <TokenButton token={token} onClick={() => onTokenClick(token)} />
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default BluechipTokenButtons;
