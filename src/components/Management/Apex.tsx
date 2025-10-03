import { feeSplitterAbi, vestingAbi } from '@/config/abi';
import { ChainId } from '@/config/chains';
import ADDRESSES from '@/config/constants/contracts';
import { toDisplay } from '@/functions/toDisplayValue';
import {
  Box,
  Grid,
  Card,
  CardHeader,
  Stack,
  Typography,
  CardContent,
  useMediaQuery,
  useTheme,
  TextField,
  Button,
  Divider,
} from '@mui/material';
import { Address, erc20Abi } from 'viem';
import { useReadContract } from 'wagmi';
import ChefManagement from './ChefManagement';
import { StakingPoolInfoProvider } from '@/providers/StakingPoolInfoProvider';
import { client } from '@/client';
import { ThirdwebTransactionData } from '@/config/types';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { Nebula } from 'thirdweb/ai';
import { useState } from 'react';
import ApexPremierDeploy from './ApexPremierDeploy';
import { PremierFactoryProvider } from '@/providers/PremierFactoryProvider';
import ApexPremierApprove from './ApexPremierApprove';
import { PayEmbed } from 'thirdweb/react';

const Apex = () => {
  const account = useActiveWalletContext();
  const activeChainId: ChainId = account.chainId;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down(1440));
  const width = isMobile ? '100%' : '80%';
  const apexTokenAddress = ADDRESSES.APEX_ADDRESS[activeChainId];
  const feeSplitterAddress = ADDRESSES.APEX_STAKING_FEE_SPLITTER_ADDRESS[activeChainId];
  const chefAddress = ADDRESSES.BIFKNCHEFV2_ADDRESS[activeChainId];
  const premierFactoryAddress = ADDRESSES.PREMIER_FACTORY_ADDRESS[activeChainId];
  const [prompt, setPrompt] = useState('');
  const [beastResponse, setBeastResponse] = useState('');

  const apexBalance = useReadContract({
    address: apexTokenAddress,
    abi: erc20Abi,
    functionName: 'balanceOf',
    args: [feeSplitterAddress],
    chainId: activeChainId,
    query: { refetchInterval: 10000 },
  });

  const bifknVestingBalance = useReadContract({
    address: '0x49424f026731Af05A7a5ECC25901D0D9841d5586',
    abi: vestingAbi,
    functionName: 'releasableAmount',
    args: [],
    chainId: activeChainId,
  });

  const myBadVestingBalance = useReadContract({
    address: '0x5D7dCc7037F38E71d2e995cF15F35D02c0A666Fd',
    abi: vestingAbi,
    functionName: 'releasableAmount',
    args: [],
    chainId: activeChainId,
  });

  const handleDistribute = (): ThirdwebTransactionData => {
    return {
      address: feeSplitterAddress as Address,
      abi: feeSplitterAbi,
      chain: account.chain,
      method: 'distribute',
      params: [apexTokenAddress],
      preparingMessage: 'Preparing distribution transaction...',
      pendingMessage: 'Distributing tokens...',
      successMessage: 'Distributed tokens successfully!',
    };
  };

  const handlebifknRelease = (): ThirdwebTransactionData => {
    return {
      address: '0x49424f026731Af05A7a5ECC25901D0D9841d5586',
      abi: vestingAbi,
      chain: account.chain,
      method: 'release',
      params: [],
      preparingMessage: 'Preparing release transaction...',
      pendingMessage: 'Releasing tokens...',
      successMessage: 'Released tokens successfully!',
    };
  };

  const handleMyBadRelease = (): ThirdwebTransactionData => {
    return {
      address: '0x5D7dCc7037F38E71d2e995cF15F35D02c0A666Fd',
      abi: vestingAbi,
      chain: account.chain,
      method: 'release',
      params: [],
      preparingMessage: 'Preparing release transaction...',
      pendingMessage: 'Releasing tokens...',
      successMessage: 'Released tokens successfully!',
    };
  };

  async function executeBeast() {
    if (!account.account) return;

    const result = await Nebula.execute({
      client,
      message: prompt,
      account: account.account,
      contextFilter: {
        chains: [account.chain],
      },
    });

    setBeastResponse(result.transactionHash);
  }

  async function chatWithBeast() {
    if (!account.account) return;

    const result = await Nebula.chat({
      client,
      message: prompt,
      account: account.account,
      contextFilter: {
        chains: [account.chain],
      },
    });

    setBeastResponse(result.message);
  }

  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto', width: width, padding: '8px' }} justifyContent={'center'}>
      <Grid container spacing={1} justifyContent="center" marginBottom={1}>
        <Grid item xs={12} sm={12} md={12} lg={12}>
          <Card>
            <CardHeader
              title={
                <Stack spacing={1} direction={'column'}>
                  <Typography textAlign="center" fontSize={'36px'} fontWeight={'600'}>
                    Conquer the Beast
                  </Typography>
                  <Typography textAlign={'center'} fontSize={'20px'} fontWeight={'400'}>
                    Things get done here to make you feel like a king
                  </Typography>
                  <Typography textAlign={'center'} fontSize={'16px'} fontWeight={'400'}>
                    Talk to the beast
                  </Typography>
                  <Typography textAlign={'center'} fontSize={'16px'} fontWeight={'400'}>
                    {beastResponse}
                  </Typography>
                  <TextField
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Ask the beast anything"
                    fullWidth
                    multiline
                    rows={4}
                  />
                  <Button onClick={chatWithBeast}>Talk to the beast</Button>
                  <Button onClick={executeBeast}>Execute the beast</Button>
                </Stack>
              }
            />
          </Card>
        </Grid>
        <Grid item xs={12} sm={12} md={6} lg={6} spacing={2}>
          <Card>
            <CardHeader title="Apex Stuf" />
            <CardContent>
              <Stack spacing={1} direction={'column'}>
                <Stack spacing={1} direction={'row'} alignItems={'center'}>
                  <Typography textAlign="center" variant="body1">
                    {toDisplay(apexBalance?.data ?? 0n)}
                  </Typography>
                  <CustomTransactionButton
                    client={client}
                    getTransactionData={handleDistribute}
                    buttonLabel="Distribute Apex"
                  />
                </Stack>
                {/* <Stack spacing={1} direction={'row'} alignItems={'center'}>
                  <Typography textAlign="center" variant="body1">
                    {toDisplay(bifknVestingBalance?.data ?? 0n)}
                  </Typography>
                  <CustomTransactionButton
                    client={client}
                    getTransactionData={handlebifknRelease}
                    buttonLabel="Release Bifkn"
                  />
                </Stack> */}
                <Stack spacing={1} direction={'row'} alignItems={'center'}>
                  <Typography textAlign="center" variant="body1">
                    {toDisplay(myBadVestingBalance?.data ?? 0n)}
                  </Typography>
                  <CustomTransactionButton
                    client={client}
                    getTransactionData={handleMyBadRelease}
                    buttonLabel="Release My Bad"
                  />
                </Stack>
              </Stack>
            </CardContent>
          </Card>

          <ApexPremierDeploy />
        </Grid>

        <Grid item xs={12} sm={12} md={6} lg={6}>
          <StakingPoolInfoProvider chefAddress={chefAddress}>
            <ChefManagement chefAddress={chefAddress} />
          </StakingPoolInfoProvider>
          <Divider sx={{ my: 2 }} />
          <PremierFactoryProvider premierFactoryAddress={premierFactoryAddress}>
            <ApexPremierApprove />
          </PremierFactoryProvider>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Apex;
