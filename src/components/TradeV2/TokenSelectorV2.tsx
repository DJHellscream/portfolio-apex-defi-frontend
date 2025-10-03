import { Button, Typography, Avatar, Stack } from '@mui/material';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { FunctionComponent } from 'react';
import { ApexToken, isWrappedToken } from './types';
import { getTokenLogoUrl } from '@/functions/getTokenLogoUrl';

interface TokenSelectorProps {
  token: ApexToken | null;
  onClick: () => void;
}

const TokenSelector: FunctionComponent<TokenSelectorProps> = ({ token, onClick }) => {
  const logoUrl = getTokenLogoUrl(token);

  const tokenSymbol = () => {
    if (!token) return 'Select token';

    if (isWrappedToken(token)) {
      return token.selectedVersion === 'erc20' ? token.underlyingToken.symbol : token.symbol;
    }

    return token.symbol;
  };

  return (
    <Button
      variant="outlined"
      sx={{
        background: 'transparent',
        minWidth: 'auto',
        whiteSpace: 'nowrap', // Prevents text wrapping
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        py: 0.75,
        px: 1.5,
      }}
      onClick={onClick}
      endIcon={<KeyboardArrowDownIcon />}
    >
      {token ? (
        <Stack direction="row" spacing={1} alignItems="center">
          <Avatar src={logoUrl} sx={{ width: 32, height: 32 }} />
          <Typography
            variant="subtitle1"
            sx={{
              display: 'block',
              maxWidth: '100px',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              textTransform: 'none',
            }}
          >
            {tokenSymbol()}
          </Typography>
        </Stack>
      ) : (
        <Typography
          variant="subtitle1"
          sx={{
            display: 'block',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          Select token
        </Typography>
      )}
    </Button>
  );
};

export default TokenSelector;
