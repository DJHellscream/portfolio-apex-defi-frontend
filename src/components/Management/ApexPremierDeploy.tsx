import { isValidAddress } from '@/functions/helpers';
import { Stack, TextField, Typography } from '@mui/material';
import { CardContent } from '@mui/material';
import { Card } from '@mui/material';
import { useState } from 'react';
import { toast } from 'react-toastify';
import { Address } from 'thirdweb/utils';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { client } from '@/client';
import { ThirdwebTransactionData } from '@/config/types';
import { PREMIER_FACTORY_ABI } from '@/config/abi/premierFactory';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { ChainId } from '@/config/chains';
import ADDRESSES from '@/config/constants/contracts';

const ApexPremierDeploy = () => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;
  const premierFactory = ADDRESSES.PREMIER_FACTORY_ADDRESS[activeChainId];
  const [deployApexPremierData, setDeployApexPremierData] = useState<{
    tokenAddress: string;
    projectName: string;
    moderatorAddress: string;
  }>({
    tokenAddress: '',
    projectName: '',
    moderatorAddress: '',
  });

  const getDeployApexPremierData = (): ThirdwebTransactionData => {
    return {
      address: premierFactory as Address,
      abi: PREMIER_FACTORY_ABI,
      chain: account.chain,
      method: 'deployApexPremier',
      params: [
        deployApexPremierData.tokenAddress,
        deployApexPremierData.projectName,
        deployApexPremierData.moderatorAddress,
      ],
      preparingMessage: 'Preparing deploy transaction...',
      pendingMessage: 'Deploying...',
      successMessage: 'Deployed successfully!',
    };
  };

  async function clearDeployApexPremierData() {
    setDeployApexPremierData({
      tokenAddress: '',
      projectName: '',
      moderatorAddress: '',
    });
  }

  return (
    <>
      <Typography textAlign="center" variant="h1">
        Deploy Apex Premier
      </Typography>
      <Card>
        <CardContent>
          <Stack direction={'column'} spacing={1}>
            <TextField
              label=""
              variant="outlined"
              value={deployApexPremierData.projectName}
              onChange={(e) =>
                setDeployApexPremierData({
                  ...deployApexPremierData,
                  projectName: e.target.value,
                })
              }
              required
              fullWidth
              onBlur={() => {
                if (deployApexPremierData.projectName.length === 0) {
                  toast.error('Project name is required');
                }
              }}
              helperText="Enter the name of the project"
            />
            <TextField
              label=""
              variant="outlined"
              value={deployApexPremierData.moderatorAddress}
              onChange={(e) =>
                setDeployApexPremierData({
                  ...deployApexPremierData,
                  moderatorAddress: e.target.value as Address,
                })
              }
              required
              fullWidth
              error={
                !isValidAddress(deployApexPremierData.moderatorAddress) &&
                deployApexPremierData.moderatorAddress.length > 0
              }
              helperText="Enter the address of the moderator"
            />

            <TextField
              label=""
              variant="outlined"
              value={deployApexPremierData.tokenAddress}
              onChange={(e) =>
                setDeployApexPremierData({
                  ...deployApexPremierData,
                  tokenAddress: e.target.value as Address,
                })
              }
              required
              fullWidth
              error={
                !isValidAddress(deployApexPremierData.tokenAddress) && deployApexPremierData.tokenAddress.length > 0
              }
              helperText="Enter the address of the token"
            />
            <CustomTransactionButton
              client={client}
              getTransactionData={getDeployApexPremierData}
              buttonLabel="Deploy Apex Premier"
              onTransactionConfirmed={clearDeployApexPremierData}
              disabled={
                !deployApexPremierData.projectName ||
                !deployApexPremierData.moderatorAddress ||
                !deployApexPremierData.tokenAddress
              }
              className="custom-transaction-button-premier"
            />
          </Stack>
        </CardContent>
      </Card>
    </>
  );
};

export default ApexPremierDeploy;
