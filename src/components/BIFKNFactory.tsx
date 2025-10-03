import React, { useState } from 'react';
import { Address, Log, parseUnits, parseEventLogs, TransactionReceipt, zeroAddress } from 'viem';
import { useReadContract, useBalance } from 'wagmi';
import { bifkn314FactoryAbi } from '@/config/abi/index';
import { ChainId } from '@/config/chains';
import { AccountBalanceWallet, RocketLaunchTwoTone } from '@mui/icons-material';
import ADDRESSES from '@/config/constants/contracts';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Divider,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  Slider,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { tradingFees } from '@/config/constants/constants';
import { toDisplay } from '@/functions/toDisplayValue';
import { useHandleNavigation } from '@/hooks/Core/useHandleNavigation';
import axios from 'axios';
import StyledDropzone from '@/components/Custom/StyledDropzone';
import { handleUnpin } from '@/functions/ipfs';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { ThirdwebTransactionData } from '@/config/types';
import CustomTransactionButton from './Custom/CustomTransactionButton';
import { client } from '@/client';
import DeterministicAddress from './Custom/DeterministicAddress';

const BIFKNFactory = () => {
  const account = useActiveWalletContext();
  const accountAddress = account.address as Address;
  const activeChainId: ChainId = account.chainId;
  const FACTORY_ADDRESS = ADDRESSES.FACTORY_ADDRESS[activeChainId];
  const navigateToDashBoard = useHandleNavigation();

  const [name, setName] = useState('');
  const [symbol, setSymbol] = useState('');
  const [totalSupply, setTotalSupply] = useState('');
  const [owner, setOwner] = useState(accountAddress);
  const [tradingFee, setTradingFee] = useState(0);
  const [maxWalletPercent, setMaxWalletPercent] = useState(0);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [deploying, setDeploying] = useState(false);
  const [newMetadataURI, setNewMetadataURI] = useState<string | ''>('');
  const [saltToUse, setSaltToUse] = useState<Address>(zeroAddress);

  const deployCost = useReadContract({
    abi: bifkn314FactoryAbi,
    chainId: activeChainId,
    account: accountAddress,
    address: FACTORY_ADDRESS,
    functionName: 'deploymentFee',
  });

  const nativeBalance = useBalance({ address: accountAddress, chainId: activeChainId });

  const handleDeployBIFKN314 = async (): Promise<ThirdwebTransactionData> => {
    // if no files are uploaded, send a toast message and return
    if (!logoFile) {
      throw new Error('No logo file uploaded');
    }

    setDeploying(true);

    const formData = new FormData();
    formData.append('name', name); // Adjusted for demonstration
    formData.append('ticker', symbol); // Adjusted for demonstration
    if (logoFile) formData.append('logo', logoFile);
    if (bannerFile) formData.append('banner', bannerFile);

    const { data } = await axios.post('/.netlify/functions/uploadToIPFS', formData);

    const metadataURI = data.url;
    setNewMetadataURI(metadataURI);
    const feeRate = tradingFee * 100;
    const maxWalletRate = maxWalletPercent * 100;
    const supplyTotal = parseUnits(totalSupply, 18);

    return {
      address: FACTORY_ADDRESS,
      abi: bifkn314FactoryAbi,
      chain: account.chain,
      method: 'deployBIFKN314WithSalt',
      params: [
        name,
        symbol,
        supplyTotal,
        accountAddress,
        BigInt(feeRate),
        BigInt(maxWalletRate),
        metadataURI,
        saltToUse,
      ],
      value: deployCost.data,
      preparingMessage: 'Preparing deployment...',
      pendingMessage: 'Deploying ' + name + '...',
      successMessage: 'Deployed ' + name + ' successfully!',
    };
  };

  function clearForm() {
    setName('');
    setSymbol('');
    setTotalSupply('');
    setOwner(accountAddress);
    setTradingFee(0);
    setMaxWalletPercent(0);
  }

  function isDisabled() {
    if (!name || !symbol || !totalSupply || !owner) return true;
    if (deployCost.isLoading || nativeBalance.isLoading) return true;
    if (deployCost.error || nativeBalance.error) return true;
    if (deployCost.data === undefined || nativeBalance.data === undefined) return true;
    if (deploying) return true;

    return Boolean(nativeBalance.data.value <= deployCost.data);
  }

  const parseLogs = (logs: Log<bigint, number, false>[]): Address | undefined => {
    const logs2 = parseEventLogs({ abi: bifkn314FactoryAbi, logs: logs, eventName: 'TokenCreated' });

    let ammAddress: Address | undefined;
    logs2.forEach((log) => {
      ammAddress = log.args.ammAddress;
    });

    return ammAddress;
  };

  const handleDeployError = () => {
    handleUnpin(newMetadataURI);
    setNewMetadataURI('');
    setDeploying(false);
  };

  const handleDeployConfirmed = (receipt: TransactionReceipt) => {
    // if the receipt is successful, clear the form and navigate to the dashboard
    if (receipt && receipt.status === 'success') {
      clearForm();
      setDeploying(false);
      const deployedAddress = parseLogs(receipt.logs);
      navigateToDashBoard('dashboard', deployedAddress as Address);
      // if the receipt is unsuccessful, handle the error
    } else {
      handleDeployError();
    }
  };

  return (
    <Box sx={{ maxWidth: 1440, mx: 'auto', width: '100%', padding: '8px' }}>
      <Grid container spacing={2} justifyContent="center">
        {/* Left side: Your Tokens card and DeployedTokenDetails below it */}
        <Grid item xs={12} sm={12} md={8} lg={6}>
          <Card sx={{ margin: 'auto' }}>
            <CardHeader
              sx={{ textAlign: 'center' }}
              title={
                <Stack spacing={1} direction="row" alignItems={'center'} justifyContent={'center'}>
                  <Typography textAlign="center" fontSize="36px" fontWeight="600">
                    Token
                  </Typography>
                </Stack>
              }
            />
            <CardContent>
              <Grid container spacing={2} direction="column">
                {/* Each Grid item now wrapped with FormControl */}
                <Grid item>
                  <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    <StyledDropzone
                      text="logo"
                      onFileAccepted={(file: React.SetStateAction<File | null>) => setLogoFile(file)}
                      currentLogo={null}
                    />
                  </Box>
                </Grid>
                {/* <Grid item>
                    <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                      <StyledDropzone
                        text="banner"
                        onFileAccepted={(file: React.SetStateAction<File | null>) => setBannerFile(file)}
                      />
                    </Box>
                  </Grid> */}
                <Grid item>
                  <TextField
                    label=""
                    variant="outlined"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    fullWidth
                    placeholder="Token Name *"
                    helperText="Must be less than 50 characters"
                    error={name.length > 50}
                  />
                </Grid>
                <Grid item>
                  <TextField
                    label=""
                    variant="outlined"
                    value={symbol}
                    onChange={(e) => setSymbol(e.target.value)}
                    required
                    fullWidth
                    placeholder="Token Symbol *"
                    helperText="Must be less than 10 characters"
                    error={symbol.length > 10}
                  />
                </Grid>
                <Grid item>
                  <FormControl fullWidth>
                    <TextField
                      label=""
                      variant="outlined"
                      type="number"
                      onScroll={(e) => e.preventDefault()}
                      value={totalSupply}
                      onChange={(e) => setTotalSupply(e.target.value)}
                      required
                      placeholder="Total Supply *"
                      helperText="Enter the total supply of the token in whole numbers"
                      error={totalSupply.length > 0 && Number(totalSupply) <= 0}
                    />
                  </FormControl>
                </Grid>
                <Grid item>
                  <TextField
                    label=""
                    variant="outlined"
                    value={owner}
                    onChange={(e) => setOwner(e.target.value as Address)}
                    required
                    fullWidth
                    helperText="Enter the address that will be the owner of the token"
                  />
                </Grid>
                <Grid item>
                  <DeterministicAddress
                    isBurst={false}
                    onCalculationComplete={(calculatedSalt: Address) => setSaltToUse(calculatedSalt)}
                  />
                </Grid>
                <Grid item>
                  <FormControl fullWidth>
                    <InputLabel id="trading-fee-label">Trading Fee</InputLabel>
                    <Select
                      labelId="trading-fee-label"
                      value={tradingFee}
                      label=""
                      onChange={(e) => setTradingFee(Number(e.target.value))}
                    >
                      {tradingFees.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item>
                  <Typography variant="body2" gutterBottom>
                    Max Wallet: {maxWalletPercent}%
                  </Typography>
                  <Slider
                    valueLabelDisplay="auto"
                    value={Number(maxWalletPercent)}
                    onChange={(_, value) => setMaxWalletPercent(value as number)}
                  />
                  <Typography variant="caption" display="block" color="textSecondary">
                    Values of 0% and 100% represent no limit on wallet holdings.
                  </Typography>
                </Grid>
                <Grid item>
                  <Stack direction={'column'} gap={1} paddingBottom={2}>
                    <Stack direction="row" alignItems={'center'} justifyContent={'space-between'}>
                      <Typography variant="body2" display="flex" alignItems="center">
                        Deployment Cost:
                      </Typography>
                      <Typography variant="body2" display="flex" alignItems="center">
                        <RocketLaunchTwoTone sx={{ mr: 1 }} />
                        {deployCost.data ? toDisplay(deployCost.data) : '0'}{' '}
                        {nativeBalance.data ? nativeBalance.data.symbol : '0'}
                      </Typography>
                    </Stack>
                    <Divider />
                    <Stack direction="row" alignItems={'center'} justifyContent={'space-between'}>
                      <Typography variant="body2" display="flex" alignItems="center">
                        Wallet Balance:
                      </Typography>
                      <Typography variant="body2" display="flex" alignItems="center">
                        <AccountBalanceWallet sx={{ mr: 1 }} />{' '}
                        {nativeBalance.data
                          ? `${toDisplay(nativeBalance.data.value)} ${nativeBalance.data.symbol}`
                          : '0'}
                      </Typography>
                    </Stack>
                    <Divider />
                  </Stack>
                  <CustomTransactionButton
                    client={client}
                    getTransactionData={handleDeployBIFKN314}
                    buttonLabel="Deploy ERC314"
                    disabled={isDisabled()}
                    onTransactionConfirmed={(receipt) => {
                      handleDeployConfirmed(receipt);
                    }}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default BIFKNFactory;
