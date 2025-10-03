import React from 'react';
import { Typography, Stack, IconButton, Tooltip, Box, Divider, Skeleton } from '@mui/material';
import { Address } from 'viem';
import { ContentCopyOutlined, EditNoteOutlined, LinkOutlined } from '@mui/icons-material';
import { copyToClipboard } from '@/functions/helpers';
import { useHandleNavigation } from '@/hooks/Core/useHandleNavigation';
import { useExternalNavigation } from '@/hooks/Core/useExternalNavigation';
import { truncate } from '@/features/truncateAddress';
import useGetTokenDetails from '@/hooks/Core/useGetTokenDetails';
import TokenLogo from '@/components/Custom/TokenLogo';

export type DeployedTokenItemProps = {
  onEditClicked: (tokenAddress: Address) => void;
  tokenAddress: Address;
  isEditing: boolean;
};

const DeployedTokenItem: React.FC<DeployedTokenItemProps> = ({ onEditClicked, tokenAddress, isEditing }) => {
  const openExternalPage = useExternalNavigation();
  const navigateToToken = useHandleNavigation();
  const [tokenDetails, tokenDetailsLoading, tokenDetailsError] = useGetTokenDetails(tokenAddress);

  const renderContentOrSkeleton = (content: React.ReactNode) => {
    return tokenDetailsLoading ? <Skeleton width="80%" /> : content;
  };

  let content;

  if (tokenDetailsError) {
    content = <Typography variant="body1">Error loading deployed tokens: {tokenDetailsError.name}</Typography>;
  } else {
    content = (
      <Box>
        {renderContentOrSkeleton(
          <Stack direction={'row'} alignItems="center" justifyContent={'space-between'}>
            <Stack direction="row" alignItems="center" spacing={1} flexGrow={1}>
              <TokenLogo tokenAddress={tokenAddress} alt="token logo" />
              <Typography variant="body2">{tokenDetails?.symbol || 'Token'}</Typography>
              <Tooltip title={'Go to trade page'} placement="top-end" disableInteractive>
                <Typography
                  sx={{
                    cursor: 'pointer',
                    '&:hover': { textDecoration: 'underline', color: 'primary.main' },
                    color: isEditing ? 'secondary.main' : 'text.primary',
                  }}
                  onClick={() => navigateToToken('trade', tokenAddress)}
                  variant="body2"
                >
                  {truncate(tokenAddress, { nPrefix: 5, nSuffix: 5 })}
                </Typography>
              </Tooltip>
            </Stack>

            <Stack direction="row" spacing={1}>
              <Tooltip title="Copy to Clipboard" placement="top-end" disableInteractive>
                <IconButton size="small" onClick={() => copyToClipboard(tokenAddress)}>
                  <ContentCopyOutlined fontSize="small" color="primary" />
                </IconButton>
              </Tooltip>
              <Tooltip title="View on Explorer" placement="top-end" disableInteractive>
                <IconButton size="small" onClick={() => openExternalPage(tokenAddress)}>
                  <LinkOutlined color="primary" />
                </IconButton>
              </Tooltip>
              <Tooltip title="Edit Details" placement="top-end" disableInteractive>
                <IconButton size="small" onClick={() => onEditClicked?.(tokenAddress)}>
                  <EditNoteOutlined sx={{ color: isEditing ? 'secondary.main' : 'primary.main' }} />
                </IconButton>
              </Tooltip>
            </Stack>
          </Stack>,
        )}
        <Divider />
      </Box>
    );
  }

  return content;
};
export default DeployedTokenItem;
