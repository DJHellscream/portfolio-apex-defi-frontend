import { List, ListItem, ListItemAvatar, ListItemText, Avatar, Typography, Box, Chip, Stack } from '@mui/material';
import { FunctionComponent } from 'react';
import { getTokenLogoUrl } from '@/functions/getTokenLogoUrl';
import { shortenAddress } from 'thirdweb/utils';
import { ApexToken, ApexNativeToken, ApexWrappedToken, isWrappedToken } from './types';

interface TokenListProps {
  tokens: ApexToken[];
  onTokenClick: (token: ApexToken) => void;
  fullScreen?: boolean;
}

// Component for displaying Native Tokens
const NativeTokenListItem: FunctionComponent<{ token: ApexNativeToken; onClick: () => void; fullscreen?: boolean }> = ({
  token,
  onClick,
  fullscreen = false,
}) => (
  <ListItem
    onClick={onClick}
    sx={{
      py: 0.5,
      px: fullscreen ? 0 : 2,
      borderRadius: 1,
      cursor: 'pointer',
      '&:hover': { bgcolor: 'action.hover' },
    }}
  >
    <ListItemAvatar>
      <Avatar src={getTokenLogoUrl(token)} alt={token.symbol} />
    </ListItemAvatar>

    <ListItemText
      primary={
        <Box display="flex" alignItems="center">
          <Typography variant="body1" component="span">
            {token.symbol}
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            component="span"
            sx={{ ml: 0.5, maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
            title={token.name}
          >
            {token.name.length > 15 ? `${token.name.slice(0, 12)}...` : token.name}
          </Typography>
        </Box>
      }
      secondary={shortenAddress(token.address as string, 4) || ''}
    />

    <Box textAlign="right">
      <Typography variant="body2">
        {token.displayBalance?.toLocaleString(undefined, { maximumFractionDigits: 8 }) || '0'}
      </Typography>
      <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
        ${token.balanceUSD?.toLocaleString(undefined, { maximumFractionDigits: 2 }) || '0'}
      </Typography>
    </Box>
  </ListItem>
);

// Component for displaying Wrapped Tokens
const WrappedTokenListItem: FunctionComponent<{
  token: ApexWrappedToken;
  onClick: () => void;
  fullscreen?: boolean;
}> = ({ token, onClick, fullscreen = false }) => {
  const underlyingBalance = token.underlyingToken.displayBalance ?? 0;
  const wrappedBalance = token.displayBalance ?? 0;
  const combinedBalance = (underlyingBalance + wrappedBalance).toLocaleString(undefined, {
    maximumFractionDigits: 8,
  });

  const underlyingBalanceUSD = token.underlyingToken.balanceUSD ?? 0;
  const wrappedBalanceUSD = token.balanceUSD ?? 0;
  const combinedBalanceUSD = (underlyingBalanceUSD + wrappedBalanceUSD).toLocaleString(undefined, {
    maximumFractionDigits: 2,
  });

  return (
    <ListItem
      onClick={onClick}
      sx={{
        py: 0.5,
        px: fullscreen ? 0 : 2,
        borderRadius: 1,
        cursor: 'pointer',
        '&:hover': { bgcolor: 'action.hover' },
      }}
    >
      <ListItemAvatar>
        <Avatar src={getTokenLogoUrl(token)} alt={token.underlyingToken.symbol} />
      </ListItemAvatar>

      <ListItemText
        primary={
          <Box display="flex" alignItems="center">
            <Typography variant="body1" component="span">
              {token.underlyingToken.symbol}
            </Typography>
            <Typography
              variant="body2"
              color="text.secondary"
              component="span"
              sx={{ ml: 0.5, maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
              title={token.underlyingToken.name}
            >
              {token.underlyingToken.name.length > 15
                ? `${token.underlyingToken.name.slice(0, 12)}...`
                : token.underlyingToken.name}
            </Typography>
            <Chip label="Multiple" size="small" color="primary" sx={{ ml: 1, height: 20, fontSize: '0.65rem' }} />
          </Box>
        }
        secondary={shortenAddress(token.underlyingToken.address as string, 4) || ''}
      />

      <Box textAlign="right">
        <Stack alignItems="flex-end">
          <Typography variant="body2">{combinedBalance}</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
            ${combinedBalanceUSD}
          </Typography>
        </Stack>
      </Box>
    </ListItem>
  );
};

const TokenList: FunctionComponent<TokenListProps> = ({ tokens, onTokenClick, fullScreen = false }) => {
  if (tokens.length === 0) {
    return (
      <Box sx={{ py: 4, textAlign: 'center' }}>
        <Typography color="text.secondary">No tokens found</Typography>
      </Box>
    );
  }

  return (
    <List sx={{ pt: 0, px: 0.5, overflowY: 'auto', maxHeight: '60vh', background: 'transparent' }}>
      {tokens.map((token) =>
        isWrappedToken(token) ? (
          <WrappedTokenListItem
            key={token.address as string}
            fullscreen={fullScreen}
            token={token}
            onClick={() => onTokenClick(token)}
          />
        ) : (
          <NativeTokenListItem
            key={token.address as string}
            fullscreen={fullScreen}
            token={token}
            onClick={() => onTokenClick(token)}
          />
        ),
      )}
    </List>
  );
};

export default TokenList;
