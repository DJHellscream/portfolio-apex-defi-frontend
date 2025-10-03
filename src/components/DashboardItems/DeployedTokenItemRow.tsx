import React from 'react';
import { TableRow, TableCell, Typography, Stack, IconButton, Tooltip, Skeleton, Box } from '@mui/material';
import { Address } from 'viem';
import {
  CancelOutlined,
  CheckCircleOutlineOutlined,
  ContentCopyOutlined,
  EditNoteOutlined,
  LinkOutlined,
} from '@mui/icons-material';
import { copyToClipboard } from '@/functions/helpers';
import { useHandleNavigation } from '@/hooks/Core/useHandleNavigation';
import { useExternalNavigation } from '@/hooks/Core/useExternalNavigation';
import { truncate } from '@/features/truncateAddress';
import useGetTokenDetails from '@/hooks/Core/useGetTokenDetails';
import TokenLogo from '@/components/Custom/TokenLogo';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

export type DeployedTokenItemProps = {
  onEditClicked: (tokenAddress: Address) => void;
  tokenAddress: Address;
  isEditing: boolean;
  isDeployer: boolean;
};

const DeployedTokenItemRow: React.FC<DeployedTokenItemProps> = ({
  onEditClicked,
  tokenAddress,
  isEditing,
  isDeployer,
}) => {
  const accountAddress = useActiveWalletContext().address as Address;
  const openExternalPage = useExternalNavigation();
  const navigateToToken = useHandleNavigation();
  const [tokenDetails, tokenDetailsLoading, tokenDetailsError] = useGetTokenDetails(tokenAddress);

  const renderContentOrSkeleton = (content: React.ReactNode) => {
    return tokenDetailsLoading ? <Skeleton width="80%" /> : content;
  };

  let content;

  if (tokenDetailsError) {
    content = (
      <TableRow>
        <TableCell colSpan={7}>
          <Typography variant="body1">Error loading deployed tokens: {tokenDetailsError.name}</Typography>
        </TableCell>
      </TableRow>
    );
  } else {
    content = (
      <TableRow>
        <TableCell>
          <Stack direction={'row'} sx={{ justifyContent: 'left', alignItems: 'center' }}>
            {renderContentOrSkeleton(<TokenLogo tokenAddress={tokenAddress} alt="token logo" />)}
            {renderContentOrSkeleton(<Typography variant="body2">{tokenDetails?.symbol || 'Token'}</Typography>)}
          </Stack>
        </TableCell>
        <TableCell>
          {renderContentOrSkeleton(
            <Stack direction="row" spacing={0} alignItems={'center'} justifyContent={'space-between'}>
              <Tooltip title={'Go to trade page'} placement="top-end" disableInteractive>
                <Typography
                  sx={{
                    cursor: 'pointer',
                    '&:hover': { textDecoration: 'underline', color: 'primary.main' },
                    color: isEditing ? 'Orange.Base' : 'text.primary',
                  }}
                  onClick={() => navigateToToken('trade', tokenAddress)}
                  variant="body2"
                >
                  {truncate(tokenAddress, { nPrefix: 5, nSuffix: 5 })}
                </Typography>
              </Tooltip>
              <Box sx={{ display: 'flex', flexDirection: 'row' }}>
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
              </Box>
            </Stack>,
          )}
        </TableCell>
        {isDeployer ? (
          <TableCell>
            {renderContentOrSkeleton(
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CheckCircleOutlineOutlined sx={{ height: '17px', width: '17px' }} color="success" />
              </Box>,
            )}
          </TableCell>
        ) : (
          <TableCell>
            {renderContentOrSkeleton(
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CancelOutlined sx={{ height: '17px', width: '17px' }} color="error" />
              </Box>,
            )}
          </TableCell>
        )}
        {tokenDetails?.owner === accountAddress ? (
          <TableCell>
            {renderContentOrSkeleton(
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CheckCircleOutlineOutlined sx={{ height: '17px', width: '17px' }} color="success" />
              </Box>,
            )}
          </TableCell>
        ) : (
          <TableCell>
            {renderContentOrSkeleton(
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CancelOutlined sx={{ height: '17px', width: '17px' }} color="error" />
              </Box>,
            )}
          </TableCell>
        )}
        {tokenDetails?.feeCollector === accountAddress ? (
          <TableCell>
            {renderContentOrSkeleton(
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CheckCircleOutlineOutlined sx={{ height: '17px', width: '17px' }} color="success" />
              </Box>,
            )}
          </TableCell>
        ) : (
          <TableCell>
            {renderContentOrSkeleton(
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CancelOutlined sx={{ height: '17px', width: '17px' }} color="error" />
              </Box>,
            )}
          </TableCell>
        )}
        <TableCell>
          <Tooltip title="Edit Details" placement="top-end" disableInteractive>
            <IconButton size="small" onClick={() => onEditClicked?.(tokenAddress)}>
              <EditNoteOutlined sx={{ color: isEditing ? 'Orange.Base' : 'primary.main' }} />
            </IconButton>
          </Tooltip>
        </TableCell>
      </TableRow>
    );
  }

  return content;
};

export default DeployedTokenItemRow;
