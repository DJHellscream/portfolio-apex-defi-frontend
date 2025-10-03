import { PremierInfo, PremierState, ThirdwebTransactionData } from '@/config/types';
import usePremierFactory from '@/providers/hooks/usePremierFactory';
import { useMemo, useState } from 'react';
import {
  MenuItem,
  InputLabel,
  Box,
  FormControl,
  Typography,
  Select,
  Divider,
  FormControlLabel,
  Checkbox,
  Stack,
  IconButton,
} from '@mui/material';
import PremierManageSettings from '../Premier/Manage/PremierManageSettings';
import ApexPremierManageStakingList from './ApexPremierManageStakingList';
import { client } from '@/client';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { Address } from 'viem';
import { PREMIER_ABI } from '@/config/abi';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { toast } from 'react-toastify';
import { ContentCopyOutlined } from '@mui/icons-material';
import ApexPremierManageAdminSettings from './ApexPremierManageAdminSettings';

const ApexPremierApprove = () => {
  const account = useActiveWalletContext();

  const [approvePremier, setApprovePremier] = useState(false);
  const [selectedPremier, setSelectedPremier] = useState<PremierInfo | null>(null);

  const { allPremierInfo, isLoading, error, refetchAllPremier } = usePremierFactory();

  // Memoize the filtered arrays
  const { readyForApprovalPremiers } = useMemo(
    () => ({
      readyForApprovalPremiers: allPremierInfo,
      // allPremierInfo?.filter((info) => info.state && info.state >= PremierState.ParametersSet) ?? [],
    }),
    [allPremierInfo],
  );

  const getApproveData = async (): Promise<ThirdwebTransactionData> => {
    return {
      address: selectedPremier?.premierAddress as Address,
      abi: PREMIER_ABI,
      chain: account.chain,
      method: 'approvePremier',
      params: [approvePremier],
      preparingMessage: 'Preparing approval transaction for Premier...',
      pendingMessage: 'Approving Premier...',
      successMessage: 'Premier approved successfully!',
    };
  };

  return (
    <>
      <Typography variant="h1" textAlign="center">
        Ready for Approval Premiers
      </Typography>
      <Stack spacing={2}>
        <Box sx={{ minWidth: 120, mt: 2 }}>
          <FormControl fullWidth>
            <InputLabel id="premier-select-label">Select Premier</InputLabel>
            <Select
              variant="standard"
              labelId="premier-select-label"
              value={selectedPremier ? selectedPremier.premierAddress : ''}
              label=""
              onChange={(e) => {
                const address = e.target.value as string;
                const found = readyForApprovalPremiers.find((p: PremierInfo) => p?.premierAddress === address);
                setSelectedPremier(found || null);
              }}
            >
              {readyForApprovalPremiers.map((premier) => (
                <MenuItem key={premier.premierAddress} value={premier.premierAddress}>
                  {premier.premierDetails?.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>

        {selectedPremier && (
          <>
            {selectedPremier.state === PremierState.InReview && (
              <Stack direction="row" spacing={2}>
                <CustomTransactionButton
                  client={client}
                  getTransactionData={getApproveData}
                  buttonLabel={`${approvePremier ? 'Approve' : 'Reject'} ${selectedPremier.premierDetails?.name}`}
                  disabled={!selectedPremier}
                  onTransactionConfirmed={refetchAllPremier}
                  className={`custom-transaction-button-premier ${approvePremier ? 'approve' : 'reject'}`}
                />
                <FormControlLabel
                  control={<Checkbox checked={approvePremier} onChange={(e) => setApprovePremier(e.target.checked)} />}
                  label="Approve"
                />
              </Stack>
            )}

            <Stack direction="row" spacing={1} alignItems="center">
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {'CA: ' + selectedPremier?.premierAddress}
              </Typography>
              <IconButton
                size="small"
                onClick={() => {
                  navigator.clipboard.writeText(selectedPremier?.premierAddress ?? '');
                  toast.success('Address copied to clipboard!');
                }}
                sx={{ padding: '4px' }}
              >
                <ContentCopyOutlined fontSize="small" />
              </IconButton>
            </Stack>
            <Box sx={{ mt: 2 }}>
              <PremierManageSettings premierInfo={selectedPremier} refetchPremierInfo={refetchAllPremier} />
              <Divider sx={{ my: 2 }} />
              <ApexPremierManageAdminSettings premierInfo={selectedPremier} refetchPremierInfo={refetchAllPremier} />
              <Divider sx={{ my: 2 }} />
              <ApexPremierManageStakingList premierInfo={selectedPremier} refetchPremierInfo={refetchAllPremier} />
            </Box>
          </>
        )}
      </Stack>
    </>
  );
};

export default ApexPremierApprove;
