import { ChainId } from '@/config/chains';
import { FormControl, InputLabel, Select, MenuItem, Typography, IconButton, Tooltip, Stack, Box } from '@mui/material';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Address } from 'viem';
import { useChainId } from 'wagmi';
import { ContentCopyOutlined, LinkOutlined } from '@mui/icons-material';
import { copyToClipboard } from '@/functions/helpers';
import { useExternalNavigation } from '@/hooks/Core/useExternalNavigation';
import { GetWalletTokenBalancesJSONResponse } from '@moralisweb3/common-evm-utils';
import TokenLogo from '../Custom/TokenLogo';

export type TokenSelectorProps = {
  onMenuItemClick?: (tokenAddress: Address) => void;
  tokenWalletBalances: GetWalletTokenBalancesJSONResponse;
};

const TokenLockerTokenSelector: React.FC<TokenSelectorProps> = (tokenSelectorProps) => {
  const openExternalPage = useExternalNavigation();
  const activeChainId: ChainId = useChainId();

  const [selectedToken, setSelectedToken] = useState<Address | ''>('');

  const filteredTokens = useMemo(
    () =>
      tokenSelectorProps.tokenWalletBalances
        .filter((balance) => balance.symbol !== 'BLP' && balance.possible_spam !== true)
        .sort((a, b) => {
          if (!a || !b) return 0;

          // Handle null or undefined symbols by treating them as empty strings
          const symbolA = a.symbol || '';
          const symbolB = b.symbol || '';

          try {
            return symbolA.localeCompare(symbolB);
          } catch (e) {
            console.log('error in compare: ', e, a, b);
            return 0;
          }
        }),
    [tokenSelectorProps.tokenWalletBalances],
  );

  useEffect(() => {
    if (filteredTokens.length > 0) {
      setSelectedToken(filteredTokens[0]?.token_address as Address);
      tokenSelectorProps.onMenuItemClick?.(filteredTokens[0]?.token_address as Address);
    } else {
      setSelectedToken('');
    }
  }, [filteredTokens, activeChainId]);

  const handleMenuItemClick = useCallback(
    (tokenAddress: Address) => {
      setSelectedToken(tokenAddress);
      tokenSelectorProps.onMenuItemClick?.(tokenAddress);
    },
    [tokenSelectorProps.onMenuItemClick, filteredTokens],
  );

  const menuItems = useMemo(
    () =>
      filteredTokens.map((token) => (
        <MenuItem key={token?.token_address} value={token?.token_address}>
          <Stack direction={'row'} spacing={1}>
            <TokenLogo tokenAddress={token?.token_address as Address} alt="currency logo" url={token?.logo} />
            <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center' }}>
              {token?.symbol}
            </Typography>
          </Stack>
        </MenuItem>
      )),
    [filteredTokens],
  );

  let content;
  if (filteredTokens.length > 0) {
    // Successfully loaded and has data
    content = (
      <Stack direction={'row'} alignItems="center" spacing={1}>
        <FormControl sx={{ m: 1, width: '100%' }}>
          <InputLabel id="selectedToken-label">Select Token</InputLabel>
          <Select
            labelId="selectedTokenLocker-label"
            value={selectedToken}
            label="Select Token"
            onChange={(event) => handleMenuItemClick(event.target.value as Address)}
            MenuProps={{
              PaperProps: {
                style: {
                  maxHeight: '50vh',
                },
              },
            }}
          >
            {menuItems}
          </Select>
        </FormControl>
        {selectedToken && (
          <Box>
            <Tooltip
              title="Copy to Clipboard"
              placement="top-end"
              disableInteractive
              onClick={() => copyToClipboard(selectedToken)}
            >
              <IconButton size="small">
                <ContentCopyOutlined fontSize="small" color="primary" />
              </IconButton>
            </Tooltip>
            <Tooltip
              title="View on Explorer"
              placement="top-end"
              disableInteractive
              onClick={() => openExternalPage(selectedToken)}
            >
              <IconButton size="small">
                <LinkOutlined color="primary" />
              </IconButton>
            </Tooltip>
          </Box>
        )}
      </Stack>
    );
  } else {
    content = (
      <Typography variant="body1" color="error">
        No tokens found
      </Typography>
    );
  }

  return content;
};

export default TokenLockerTokenSelector;
