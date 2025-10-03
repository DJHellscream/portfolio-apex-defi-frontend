import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Checkbox,
  Divider,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { Address, zeroAddress } from 'viem';
import MaxWalletPercent from './MaxWalletPercent';
import EnableTrading from './EnableTrading';
import MaxWalletEnable from './MaxWalletEnable';
import ClaimFees from './ClaimFees';
import SetTradingFees from './SetTradingFees';
import useGetTokenSettings from '@/hooks/Core/useGetTokenSettings';
import CardSkeleton from '../Skeletons/CardSkeleton';
import { CampaignOutlined, EditNoteOutlined } from '@mui/icons-material';
import { bifkn314Abi } from '@/config/abi';
import { isValidAddress } from '@/functions/helpers';
import SetMaxWalletExempt from './SetMaxWalletExempt';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { CustomModal, ModalContent, ThirdwebTransactionData } from '@/config/types';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { client } from '@/client';
import EditMetadataModal from './EditMetadataModal';

const DeployedTokenEdit = ({ tokenAddress }: { tokenAddress: Address }) => {
  const account = useActiveWalletContext();
  const [checkRenounce, setCheckRenounce] = useState(false);
  const [checkTransfer, setCheckTransfer] = useState(false);
  const [newOwner, setNewOwner] = useState<Address | ''>('');
  const [newFeeCollector, setNewFeeCollector] = useState<Address | ''>('');

  const [transferOwnershipModalOpen, setTransferOwnershipModalOpen] = useState(false);
  const [renounceOwnershipModalOpen, setRenounceOwnershipModalOpen] = useState(false);
  const [feeCollectorModalOpen, setFeeCollectorModalOpen] = useState(false);
  const [metadataURIModalOpen, setMetadataURIModalOpen] = useState(false);

  const [tokenInfo, tokenInfoLoading, tokenInfoError] = useGetTokenSettings(tokenAddress);

  const handleRenounceOwnership = (): ThirdwebTransactionData => {
    return {
      address: tokenAddress,
      abi: bifkn314Abi,
      chain: account.chain,
      method: 'renounceOwnership',
      params: [],
      preparingMessage: 'Preparing renounce ownership transaction...',
      pendingMessage: 'Renouncing ownership...',
      successMessage: 'Ownership renounced successfully!',
    };
  };

  const handleTransferOwnership = (): ThirdwebTransactionData => {
    if (!newOwner || !isValidAddress(newOwner)) throw new Error('Please enter a valid owner address');
    return {
      address: tokenAddress,
      abi: bifkn314Abi,
      chain: account.chain,
      method: 'transferOwnership',
      params: [newOwner],
      preparingMessage: 'Preparing transfer ownership transaction...',
      pendingMessage: 'Transferring ownership...',
      successMessage: 'Ownership transferred successfully!',
    };
  };

  const handleTransferOwnershipConfirmed = () => {
    setNewOwner('');
  };

  const handleSetFeeCollector = (): ThirdwebTransactionData => {
    if (!newFeeCollector || !isValidAddress(newFeeCollector))
      throw new Error('Please enter a valid fee collector address');
    return {
      address: tokenAddress,
      abi: bifkn314Abi,
      chain: account.chain,
      method: 'setFeeCollector',
      params: [newFeeCollector],
      preparingMessage: 'Preparing set fee collector transaction...',
      pendingMessage: 'Setting fee collector...',
      successMessage: 'Fee collector set successfully!',
    };
  };

  const handleSetFeeCollectorConfirmed = () => {
    setNewFeeCollector('');
  };

  const isConnectedAccountOwner = tokenInfo?.owner === account.address;
  const isConnectedAccountFeeCollector = tokenInfo?.feeCollector === account.address;

  let content;

  if (tokenInfoError) {
    content = <Typography variant="body1">Error loading token info: {tokenInfoError.name}</Typography>;
  } else if (!tokenInfo) {
    content = <Typography variant="body1">Token info not found</Typography>;
  } else if (tokenInfoLoading) {
    content = <CardSkeleton />;
  } else {
    content = (
      <>
        <Card sx={{ margin: 'auto', mb: 2 }}>
          <CardHeader title="Edit Token Settings" sx={{ paddingBottom: 0 }} />
          <CardContent>
            <Box display={'flex'} flexDirection={'column'} gap={1}>
              <Box display={'flex'} flexDirection={'column'}>
                <Typography variant="body1">
                  Owner{' '}
                  {isConnectedAccountOwner && (
                    <Tooltip title="Edit Owner" placement="top-end" disableInteractive>
                      <IconButton size="small" onClick={() => setTransferOwnershipModalOpen(true)}>
                        <EditNoteOutlined color="primary" />
                      </IconButton>
                    </Tooltip>
                  )}
                  {isConnectedAccountOwner && (
                    <Tooltip title="Renounce Ownership" placement="top-end" disableInteractive>
                      <IconButton size="small" onClick={() => setRenounceOwnershipModalOpen(true)}>
                        <CampaignOutlined color="primary" />
                      </IconButton>
                    </Tooltip>
                  )}
                </Typography>
                <Typography variant="body1">{tokenInfo.owner}</Typography>
              </Box>
              <Divider />
              <Box>
                <Typography variant="body1">
                  Fee Collector{' '}
                  {isConnectedAccountOwner && (
                    <Tooltip title="Edit Fee Collector" placement="top-end" disableInteractive>
                      <IconButton size="small" onClick={() => setFeeCollectorModalOpen(true)}>
                        <EditNoteOutlined color="primary" />
                      </IconButton>
                    </Tooltip>
                  )}
                </Typography>
                <Typography variant="body1">{tokenInfo.feeCollector}</Typography>
              </Box>
              <Divider />
              <Box display={'flex'} flexDirection={'column'}>
                <Stack direction={'row'} alignItems={'center'} flexWrap={'wrap'}>
                  <Typography variant="body1">Token Information</Typography>
                  {isConnectedAccountOwner && (
                    <>
                      <Tooltip title="Edit Metadata URI" placement="top-end" disableInteractive>
                        <IconButton size="small" onClick={() => setMetadataURIModalOpen(true)}>
                          <EditNoteOutlined color="primary" />
                        </IconButton>
                      </Tooltip>
                      <Typography variant="body3" color="text.secondary">
                        {'Edit your social links and description here'}
                      </Typography>
                    </>
                  )}
                </Stack>
                <Typography variant="body1">
                  {tokenInfo.metadataURI?.length === 0 ? 'No metadata' : tokenInfo.metadataURI}
                </Typography>
              </Box>
              <Divider />
              <MaxWalletPercent
                tokenAddress={tokenAddress}
                isConnectedOwner={isConnectedAccountOwner}
                maxWallet={Number(tokenInfo.maxWalletPercent) / 100}
              />
              <Divider />
              {isConnectedAccountOwner && (
                <>
                  <MaxWalletEnable tokenAddress={tokenAddress} maxWalletEnabled={tokenInfo.maxWalletEnabled} />
                  <Divider />
                </>
              )}
              {isConnectedAccountOwner && (
                <>
                  <SetMaxWalletExempt tokenAddress={tokenAddress} isConnectedOwner={isConnectedAccountOwner} />
                  <Divider />
                </>
              )}
              <SetTradingFees
                tokenAddress={tokenAddress}
                isConnectedOwner={isConnectedAccountOwner}
                tradingFee={tokenInfo.tradingFee}
              />
              <Divider />
              {isConnectedAccountOwner && !tokenInfo.tradingEnabled && (
                <>
                  <EnableTrading tokenAddress={tokenAddress} isTradingEnabled={tokenInfo.tradingEnabled} />
                  <Divider />
                </>
              )}
              {isConnectedAccountFeeCollector && (
                <ClaimFees
                  tokenAddress={tokenAddress}
                  accruedNative={tokenInfo.accruedNativeTradingFees ?? 0n}
                  accruedToken={tokenInfo.accruedTokenTradingFees ?? 0n}
                />
              )}
            </Box>
          </CardContent>
        </Card>

        <CustomModal open={renounceOwnershipModalOpen} onClose={() => setRenounceOwnershipModalOpen(false)}>
          <ModalContent>
            <Stack direction={'column'} spacing={2}>
              <Typography variant="h6" gutterBottom>
                Renounce Ownership
              </Typography>
              <TextField
                label="This action cannot be undone."
                fullWidth
                value={zeroAddress}
                disabled={true}
                error={true}
              />
              <Typography sx={{ textDecorationLine: 'underline', color: 'error.main' }} variant="body2" gutterBottom>
                Are you sure you want to renounce ownership?
              </Typography>
              <Typography variant="body2" fontStyle={'italic'} gutterBottom>
                Renouncing ownership will remove all control over the token contract.
              </Typography>
              <Typography variant="body2" fontStyle={'italic'} gutterBottom>
                This action cannot be undone.
              </Typography>
              <Stack direction={'row'} alignItems={'center'}>
                <Checkbox
                  color="primary"
                  value={checkRenounce}
                  onChange={(event) => setCheckRenounce(event.target.checked)}
                />
                <Typography variant="body2">I understand that this action is irreversible.</Typography>
              </Stack>
              <CustomTransactionButton
                style={{ marginTop: 2 }}
                client={client}
                disabled={!checkRenounce}
                getTransactionData={handleRenounceOwnership}
                buttonLabel="Submit"
              />
            </Stack>
          </ModalContent>
        </CustomModal>

        <CustomModal open={transferOwnershipModalOpen} onClose={() => setTransferOwnershipModalOpen(false)}>
          <ModalContent>
            <Stack direction={'column'} spacing={2}>
              <Typography variant="h6" gutterBottom>
                Transfer Ownership
              </Typography>
              <TextField
                placeholder="New Owner Address"
                label=""
                fullWidth
                value={newOwner}
                onChange={(e) => setNewOwner(e.target.value as Address)}
                error={!isValidAddress(newOwner) && newOwner !== ''}
                helperText={!isValidAddress(newOwner) && newOwner !== '' ? 'Invalid address' : ''}
              />
              <Typography variant="body2" fontStyle={'italic'} gutterBottom>
                Transferring ownership will give control of the token contract to the new owner.
              </Typography>
              <Typography variant="body2" fontStyle={'italic'} gutterBottom>
                This action cannot be undone.
              </Typography>
              <Typography variant="body2" fontStyle={'italic'} gutterBottom>
                Please ensure the new owner address is correct. The new owner will be able to renounce ownership.
              </Typography>
              <Stack direction={'row'} alignItems={'center'}>
                <Checkbox
                  color="primary"
                  value={checkTransfer}
                  onChange={(event) => setCheckTransfer(event.target.checked)}
                />
                <Typography variant="body2">I understand that this action is irreversible.</Typography>
              </Stack>
              <CustomTransactionButton
                style={{ marginTop: 2 }}
                client={client}
                disabled={!checkTransfer}
                getTransactionData={handleTransferOwnership}
                buttonLabel="Submit"
                onTransactionConfirmed={handleTransferOwnershipConfirmed}
              />
            </Stack>
          </ModalContent>
        </CustomModal>

        <CustomModal open={feeCollectorModalOpen} onClose={() => setFeeCollectorModalOpen(false)}>
          <ModalContent>
            <Stack direction={'column'} spacing={2}>
              <Typography variant="h6" gutterBottom>
                Set Fee Collector
              </Typography>
              <TextField
                placeholder="New Fee Collector Address"
                label=""
                fullWidth
                value={newFeeCollector}
                onChange={(e) => setNewFeeCollector(e.target.value as Address)}
                error={!isValidAddress(newFeeCollector) && newFeeCollector !== ''}
                helperText={!isValidAddress(newFeeCollector) && newFeeCollector !== '' ? 'Invalid address' : ''}
              />
              <CustomTransactionButton
                style={{ marginTop: 8 }}
                client={client}
                disabled={!isValidAddress(newFeeCollector)}
                getTransactionData={handleSetFeeCollector}
                buttonLabel="Submit"
                onTransactionConfirmed={handleSetFeeCollectorConfirmed}
              />
            </Stack>
          </ModalContent>
        </CustomModal>

        <EditMetadataModal
          open={metadataURIModalOpen}
          onClose={() => setMetadataURIModalOpen(false)}
          tokenAddress={tokenAddress}
          metadataURI={tokenInfo?.metadataURI ?? ''}
        />
      </>
    );
  }

  return content;
};

export default DeployedTokenEdit;
