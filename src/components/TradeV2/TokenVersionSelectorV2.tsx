import { Dialog, DialogTitle, DialogContent, Typography, Box, Card, Stack, Radio, IconButton } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CloseIcon from '@mui/icons-material/Close';
import { FunctionComponent } from 'react';
import { TokenVersion, ApexWrappedToken, isWrappedToken } from './types';
import { toDisplayUnits } from '@/functions/toDisplayValue';

interface TokenVersionSelectorProps {
  open: boolean;
  token: ApexWrappedToken;
  onClose: () => void;
  onSelect: (version: TokenVersion) => void;
  onBack: () => void;
  fullScreen?: boolean;
}

interface VersionOptionProps {
  name: string;
  description: string;
  balance?: string;
  onClick: () => void;
  recommended?: boolean;
}

const VersionOption: FunctionComponent<VersionOptionProps> = ({
  name,
  description,
  balance,
  onClick,
  recommended = false,
}) => {
  return (
    <Card
      onClick={onClick}
      sx={{
        mb: 1.5,
        p: 2,
        cursor: 'pointer',
        border: recommended ? '1px solid' : 'none',
        borderColor: recommended ? 'primary.main' : 'none',
        '&:hover': { bgcolor: 'action.hover' },
      }}
    >
      <Stack direction="row" alignItems="center" spacing={1}>
        <Radio checked={recommended} sx={{ p: 0.5 }} />
        <Box sx={{ flex: 1 }}>
          <Typography variant="body1">{name}</Typography>
          <Typography variant="caption" color="text.secondary">
            {description}
          </Typography>
        </Box>
        <Typography variant="body2">
          {balance !== undefined ? Number(balance).toLocaleString(undefined, { maximumFractionDigits: 8 }) : '0'}
        </Typography>
      </Stack>
    </Card>
  );
};

const TokenVersionSelector: FunctionComponent<TokenVersionSelectorProps> = ({
  open,
  token,
  onClose,
  onSelect,
  onBack,
  fullScreen = false,
}) => {
  if (!token || !isWrappedToken(token)) return null;

  const selectedVersion = token.selectedVersion || 'erc20';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          width: fullScreen ? '100%' : undefined, // Use 95% of screen width on mobile
          maxWidth: fullScreen ? '100%' : undefined,
          margin: fullScreen ? '10px auto' : undefined, // Center with small margin
        },
      }}
    >
      <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Box display="flex" alignItems="center">
          <IconButton onClick={onBack} size="small" sx={{ mr: 1 }}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h6">Select Token Version</Typography>
        </Box>
        <IconButton onClick={onClose} size="small">
          <CloseIcon />
        </IconButton>
      </DialogTitle>

      <DialogContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          This token has multiple versions. Select which one you would like to use.
        </Typography>

        {/* Option 1: Original ERC20 */}
        <VersionOption
          name={`${token.underlyingToken.symbol} (Original)`}
          description="Use only the ERC20 version"
          balance={toDisplayUnits(
            token.underlyingToken.balance ?? 0n,
            token.underlyingToken.decimals,
            token.underlyingToken.decimals,
          )}
          onClick={() => onSelect('erc20')}
          recommended={selectedVersion === 'erc20'}
        />

        {/* Option 2: Wrapped ERC314 */}
        <VersionOption
          name={`${token.symbol} (Wrapped)`}
          description="Use only the wrapped ERC314 version"
          balance={toDisplayUnits(token.balance ?? 0n, token.decimals, token.decimals)}
          onClick={() => onSelect('wrapped')}
          recommended={selectedVersion === 'wrapped'}
        />

        <Box sx={{ mt: 3 }}>
          <Typography variant="body2" color="text.secondary">
            What&apos;s the difference?
          </Typography>
          <Typography variant="caption" component="p" sx={{ mt: 0.5 }}>
            The original token is a standard ERC20 token. The wrapped version is an ERC314 token that can be used
            directly with this DEX. Both versions represent the same value, but they work in different ways with our
            protocol.
          </Typography>
        </Box>
      </DialogContent>
    </Dialog>
  );
};

export default TokenVersionSelector;
