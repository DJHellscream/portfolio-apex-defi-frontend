import { ChainId } from '@/config/chains';
import {
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  IconButton,
  Tooltip,
  Stack,
  Box,
  Skeleton,
} from '@mui/material';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Address } from 'viem';
import { useChainId } from 'wagmi';
import { ContentCopyOutlined, LinkOutlined } from '@mui/icons-material';
import { copyToClipboard } from '@/functions/helpers';
import { useExternalNavigation } from '@/hooks/Core/useExternalNavigation';
import TokenLockerSelectorListItem from '@/components/Locker/TokenLockerSelectorListItem';
import useGetAllTokens from '@/hooks/Core/useGetAllTokens';
import useGetAllDeployedTokenInfo from '@/hooks/Core/useGetAllDeployedTokenInfo';
import useGetLPBalances from '@/hooks/Core/useGetLPBalances';

export type TokenSelectorProps = {
  onMenuItemClick?: (tokenAddress: Address, lpAddress: Address) => void;
};

const TokenLockerLPSelector: React.FC<TokenSelectorProps> = (tokenSelectorProps) => {
  const openExternalPage = useExternalNavigation();
  const activeChainId: ChainId = useChainId();

  const [selectedToken, setSelectedToken] = useState<Address | ''>('');
  const [addresses, isGetAllTokensLoading, getAllTokensError] = useGetAllTokens(activeChainId);
  const [allDeployedTokenInfo, isAllDeployedTokenInfoLoading, allDeployedTokenInfoError] = useGetAllDeployedTokenInfo(
    activeChainId,
    addresses,
  );
  const [tokenInfoWithLPBalances, isTokenInfoWithLPBalancesLoading, tokenInfoWithLPBalancesError] =
    useGetLPBalances(allDeployedTokenInfo);

  const filteredTokenInfoWithLPBalances = useMemo(
    () =>
      tokenInfoWithLPBalances
        .filter((token) => token?.balance && token.balance > BigInt(0))
        .sort((a, b) => {
          if (!a || !b) return 0;
          return Number(b.balance) - Number(a.balance);
        }),
    [tokenInfoWithLPBalances],
  );

  useEffect(() => {
    if (filteredTokenInfoWithLPBalances.length > 0) {
      setSelectedToken(filteredTokenInfoWithLPBalances[0]?.tokenAddress as Address);
      tokenSelectorProps.onMenuItemClick?.(
        filteredTokenInfoWithLPBalances[0]?.tokenAddress as Address,
        filteredTokenInfoWithLPBalances[0]?.lpAddress as Address,
      );
    } else {
      setSelectedToken('');
    }
  }, [filteredTokenInfoWithLPBalances, activeChainId]);

  const handleMenuItemClick = useCallback(
    (tokenAddress: Address) => {
      setSelectedToken(tokenAddress);
      tokenSelectorProps.onMenuItemClick?.(
        tokenAddress,
        filteredTokenInfoWithLPBalances.find((token) => token?.tokenAddress === tokenAddress)?.lpAddress as Address,
      );
    },
    [tokenSelectorProps.onMenuItemClick, filteredTokenInfoWithLPBalances],
  );

  const menuItems = useMemo(
    () =>
      filteredTokenInfoWithLPBalances.map((token) => (
        <MenuItem key={token?.tokenAddress} value={token?.tokenAddress}>
          <TokenLockerSelectorListItem
            tokenInfoWithLPBalance={token}
            loading={isTokenInfoWithLPBalancesLoading}
            error={tokenInfoWithLPBalancesError}
          />
        </MenuItem>
      )),
    [filteredTokenInfoWithLPBalances],
  );

  let content;
  if (isGetAllTokensLoading || isAllDeployedTokenInfoLoading || isTokenInfoWithLPBalancesLoading) {
    // Loading state
    content = <Skeleton variant="rectangular" width="50%" height={40} />;
  } else if (getAllTokensError || allDeployedTokenInfoError || tokenInfoWithLPBalancesError) {
    // Error state
    content = (
      <Typography variant="body1" color="error">
        Error loading tokens: {getAllTokensError?.name}
      </Typography>
    );
  } else if (filteredTokenInfoWithLPBalances.length > 0) {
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
    // No data
    content = (
      <Typography variant="body1" color="error">
        No LP tokens found
      </Typography>
    );
  }

  return content;
};

export default TokenLockerLPSelector;
