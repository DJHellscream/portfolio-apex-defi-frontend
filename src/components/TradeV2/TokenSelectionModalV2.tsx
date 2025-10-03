import { useState, FunctionComponent } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  TextField,
  InputAdornment,
  Typography,
  Box,
  IconButton,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import TokenList from './TokenListV2';
import { ApexToken, TokenVersion, isWrappedToken } from './types';
import { useTokenList } from '@/providers/hooks/useTokenList';
import TokenVersionSelector from './TokenVersionSelectorV2';
import BluechipTokenButtons from './BluechipTokenButtons';

interface TokenSelectionModalProps {
  open: boolean;
  onClose: () => void;
  onSelect: (token: ApexToken) => void;
}

const TokenSelectionModal: FunctionComponent<TokenSelectionModalProps> = ({ open, onClose, onSelect }) => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [selectedToken, setSelectedToken] = useState<ApexToken | null>(null);
  const [showVersionSelector, setShowVersionSelector] = useState<boolean>(false);

  const { filteredTokens, updateFilterOptions, isLoadingBalances, filterOptions } = useTokenList();

  const [searchQuery, setSearchQuery] = useState<string>(filterOptions.searchQuery || '');

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
    updateFilterOptions({ searchQuery: query });
  };

  const handleTokenClick = (token: ApexToken) => {
    if (isWrappedToken(token)) {
      setSelectedToken(token);
      setShowVersionSelector(true);
    } else {
      onSelect(token);
    }
  };

  const handleVersionSelect = (version: TokenVersion) => {
    if (!selectedToken) return;

    // Always create a new object so input and output can be different versions
    const token = {
      ...selectedToken,
      selectedVersion: version,
    };

    onSelect(token);
    setShowVersionSelector(false);
  };

  const handleModalClose = () => {
    onClose();
  };

  // Filter tokens to show only those tagged as bluechip
  const bluechipTokens = filteredTokens.filter(
    (token) => token.tags && Array.isArray(token.tags) && token.tags.includes('bluechip'),
  );
  // .slice(0, 8); // Limit to 8 tokens for better UI

  return (
    <>
      <Dialog
        open={open && !showVersionSelector}
        onClose={onClose}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            width: isMobile ? '100%' : undefined, // Use 95% of screen width on mobile
            maxWidth: isMobile ? '100%' : undefined,
            margin: isMobile ? '10px auto' : undefined, // Center with small margin
            borderRadius: theme.shape.borderRadius, // Keep border radius
          },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            px: isMobile ? 2 : 3,
            py: isMobile ? 2 : undefined,
          }}
        >
          Select a token
          <IconButton onClick={handleModalClose} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>

        <DialogContent
          sx={{
            pb: 0,
            px: isMobile ? 0.5 : 2,
            scrollbarWidth: 'auto',
            scrollbarColor: `${theme.palette.primary.main} transparent`,
            overflow: 'hidden', // Add this to prevent the Dialog from scrolling
            maxHeight: '90vh', // Limit maximum height to prevent overflow
          }}
        >
          <TextField
            fullWidth
            placeholder="Search by name, symbol, or address"
            variant="outlined"
            margin="normal"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
              endAdornment: searchQuery ? (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => handleSearchChange('')} edge="end">
                    <CloseIcon fontSize="small" />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />

          <Box>
            <BluechipTokenButtons tokens={bluechipTokens} onTokenClick={handleTokenClick} />
          </Box>

          <Box sx={{ mt: 2 }}>
            <Typography variant="subtitle2" color="text.secondary" sx={{ px: 1 }}>
              Token List
            </Typography>
            {isLoadingBalances ? (
              <Box sx={{ py: 4, textAlign: 'center' }}>
                <Typography color="text.secondary">Loading tokens...</Typography>
              </Box>
            ) : (
              <Box>
                <TokenList tokens={filteredTokens} onTokenClick={handleTokenClick} fullScreen={isMobile} />
              </Box>
            )}
          </Box>
        </DialogContent>
      </Dialog>

      {showVersionSelector && selectedToken && isWrappedToken(selectedToken) && (
        <TokenVersionSelector
          open={showVersionSelector}
          token={selectedToken}
          onClose={() => setShowVersionSelector(false)}
          onSelect={handleVersionSelect}
          onBack={() => setShowVersionSelector(false)}
          fullScreen={isMobile}
        />
      )}
    </>
  );
};

export default TokenSelectionModal;
