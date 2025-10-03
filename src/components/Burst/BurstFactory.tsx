import React, { useEffect, useState } from 'react';
import { Address, Log, parseUnits, parseEventLogs, TransactionReceipt, zeroAddress, formatEther } from 'viem';
import { useBalance } from 'wagmi';
import { burstFactoryAbi, burstFactoryBaseAbi } from '@/config/abi/index';
import { ChainId } from '@/config/chains';
import { AccountBalanceWallet, ExpandMore } from '@mui/icons-material';
import ADDRESSES from '@/config/constants/contracts';
import {
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CardHeader,
  Collapse,
  Divider,
  FormControl,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { toDisplay } from '@/functions/toDisplayValue';
import { useHandleNavigation } from '@/hooks/Core/useHandleNavigation';
import axios from 'axios';
import StyledDropzone from '@/components/Custom/StyledDropzone';
import { handleUnpin } from '@/functions/ipfs';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { Dex, ThirdwebTransactionData } from '@/config/types';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { client } from '@/client';
import {
  checkTotalFileSize,
  generateMarks,
  isValidDiscordURL,
  isValidTelegramURL,
  isValidTwitterURL,
  isValidURL,
  isValidXURL,
} from '@/functions/helpers';
import CurveChart from '../Custom/CurveChart';
import {
  curve1,
  curve2,
  curve3,
  curve4,
  CURVE_INDEXES,
  defaultDexAllocations,
  dexSelectableChainList,
  NATIVE_TOKENS,
} from '@/config/constants/constants';
import { ApexBurstIcon, PharaohIcon } from '@/config/svgIcons';
import TokenLogo from '../Custom/TokenLogo';
import CustomNumberInput from '../Custom/CustomNumberInput';
import { getAvaxToLaunchOptions, getCurveIndex } from '@/functions/burstHelpers';
import useGetAllCurveDetails from '@/hooks/Burst/useGetAllCurveDetails';
import AudioFileUpload from '../Custom/AudioFileUpload';
import DeterministicAddress from '../Custom/DeterministicAddress';
import MaxWalletPercentWithInput from '../Custom/MaxWalletPercentWithInput';
import useGetMinApexAllocation from '@/hooks/Burst/useGetMinApexAllocation';
import useGetMinBuy from '@/hooks/Burst/useGetMinBuy';
import useGetMaxBuy from '@/hooks/Burst/useGetMaxBuy';

const BurstFactory = () => {
  const account = useActiveWalletContext();
  const accountAddress = account.address as Address;
  const activeChainId: ChainId = account.chainId;
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down(768));
  const BURST_FACTORY_ADDRESS = ADDRESSES.BURST_FACTORY_ADDRESS[activeChainId];
  const navigateToBurstToken = useHandleNavigation();

  const [swapAmount, setSwapAmount] = useState<string>('');
  const [name, setName] = useState('');
  const [symbol, setSymbol] = useState('');
  const [totalSupply, setTotalSupply] = useState('');
  const [maxWalletPercent, setMaxWalletPercent] = useState(0);
  const [selectedCurveStyleIndex, setSelectedCurveStyleIndex] = useState(1);
  const [description, setDescription] = useState('');
  const [website, setWebsite] = useState('');
  const [twitter, setTwitter] = useState('');
  const [telegram, setTelegram] = useState('');
  const [discord, setDiscord] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [deploying, setDeploying] = useState(false);
  const [allocationErrorText, setAllocationErrorText] = useState('');
  const [newMetadataURI, setNewMetadataURI] = useState<string | ''>('');
  const [dexAllocations, setDexAllocations] = useState(defaultDexAllocations);
  const [isOptionalOpen, setIsOptionalOpen] = useState(false); // State to control visibility
  const [curveOptions, setCurveOptions] = useState<number[]>([]);
  const [burstAmount, setBurstAmount] = useState<number>(250);
  const [saltToUse, setSaltToUse] = useState<Address>(zeroAddress);

  const nativeBalance = useBalance({ address: accountAddress, chainId: activeChainId });
  const [curveDetails] = useGetAllCurveDetails(BURST_FACTORY_ADDRESS, CURVE_INDEXES);
  const [APEX_MIN_ALLOCATION] = useGetMinApexAllocation(BURST_FACTORY_ADDRESS);
  const [minBuyAmount] = useGetMinBuy(BURST_FACTORY_ADDRESS);
  const [maxBuyAmount] = useGetMaxBuy(BURST_FACTORY_ADDRESS);
  const toggleOptionalFields: () => void = () => setIsOptionalOpen((prev) => !prev);

  useEffect(() => {
    if (curveDetails.length > 0) {
      setCurveOptions(getAvaxToLaunchOptions(curveDetails).sort((a, b) => a - b));
    }
  }, [curveDetails]);

  const handleCreateBurstToken = async (): Promise<ThirdwebTransactionData> => {
    // if no files are uploaded, send a toast message and return
    if (!logoFile) {
      throw new Error('No logo file uploaded');
    }

    const isDexSelectable = dexSelectableChainList.includes(activeChainId);

    if (isDexSelectable) verifyDexAllocations();

    if (
      !isValidURL(website) ||
      (!isValidTwitterURL(twitter) && !isValidXURL(twitter)) ||
      !isValidTelegramURL(telegram) ||
      !isValidDiscordURL(discord) ||
      description.length > 250
    ) {
      throw new Error('Please correct the errors before submitting.');
    }

    setDeploying(true);

    // Convert the dexAllocations to the expected format for the contract
    // and multiply by 100 to convert to percentage according to the contract basis points
    const dexAllocationParams = dexAllocations.map((alloc) => [alloc.dex, alloc.isReward, alloc.allocation * 100]);

    if (
      checkTotalFileSize([logoFile, bannerFile, audioFile].filter((file) => file !== null) as File[], 5).exceedsLimit
    ) {
      throw new Error('Total file size exceeds the limit of 5MB');
    }

    const formData = new FormData();
    formData.append('name', name);
    formData.append('ticker', symbol);
    if (logoFile) formData.append('logo', logoFile);
    if (bannerFile) formData.append('banner', bannerFile);
    formData.append('website', website);
    formData.append('x', twitter);
    formData.append('telegram', telegram);
    formData.append('discord', discord);
    formData.append('description', description);
    if (audioFile) formData.append('burstAudio', audioFile);

    const { data } = await axios.post('/.netlify/functions/uploadToIPFS', formData);

    const metadataURI = data.url;
    setNewMetadataURI(metadataURI);
    const supplyTotal = parseUnits(totalSupply, 18);

    let msgValue: bigint | undefined;
    const methodName: string = 'burstToken';
    // If the swap amount is set, use the burstTokenWithInitialBuy method
    if (swapAmount.length > 0 && !isNaN(Number(swapAmount))) {
      msgValue = parseUnits(swapAmount, 18);
    }

    const curveIndex = isDexSelectable
      ? getCurveIndex(curveDetails, burstAmount, selectedCurveStyleIndex)
      : selectedCurveStyleIndex;

    if (curveIndex === null) {
      throw new Error(`Invalid curve index ${curveIndex}`);
    }

    const params = [
      name,
      symbol,
      supplyTotal,
      BigInt(0), // Trading Fee
      BigInt(maxWalletPercent * 100), // Max Wallet Percent
      metadataURI,
      BigInt(curveIndex),
      saltToUse,
    ];
    let abi;

    if (isDexSelectable) {
      params.push(dexAllocationParams);
      abi = burstFactoryAbi;
    } else {
      abi = burstFactoryBaseAbi;
    }

    console.log('params', params);

    return {
      address: BURST_FACTORY_ADDRESS,
      abi: abi,
      chain: account.chain,
      method: methodName,
      params: params,
      value: msgValue,
      preparingMessage: 'Preparing burst token...',
      pendingMessage: 'Deploying ' + name + '...',
      successMessage: 'Deployed ' + name + ' successfully!',
    };
  };

  function clearForm() {
    setName('');
    setSymbol('');
    setTotalSupply('');
    setSelectedCurveStyleIndex(1);
    setDescription('');
    setWebsite('');
    setTwitter('');
    setTelegram('');
    setDiscord('');
    setLogoFile(null);
    setBannerFile(null);
    setNewMetadataURI('');
    setDeploying(false);
  }

  function isDisabled() {
    if (!name || !symbol || !totalSupply || !description) return true;
    if (nativeBalance.data === undefined) return true;
    if (deploying) return true;
    // if the dexes are selectable, check if the allocations are valid
    if (dexSelectableChainList.includes(activeChainId)) {
      try {
        if (!verifyDexAllocations()) return true;
      } catch (e) {
        return true;
      }
    }
    return false;
  }

  function verifyDexAllocations() {
    // Create a dexAllocation for each Dex enum type.
    // If it's not in the selected dexes, set the allocation to 0.
    // If the dex has the highest allocation, set isReward to true.
    // If the dex is Apex ensure it has a minimum allocation of 25%.
    // The total has to be 100%.
    let isRewardDexSet = false;
    for (const dexAlloc of dexAllocations) {
      if (dexAlloc.dex === Dex.APEX && dexAlloc.allocation < APEX_MIN_ALLOCATION) {
        throw new Error(`Apex must have a minimum allocation of ${APEX_MIN_ALLOCATION}%`);
      }

      if (dexAlloc.isSelected && dexAlloc.allocation === 0) {
        throw new Error('Selected dexes must have a non-zero allocation');
      }
      // Ensure only one dex is a reward dex
      if (dexAlloc.isReward) {
        if (dexAlloc.allocation === 0) {
          throw new Error('Reward DEX must have a non-zero allocation');
        }
        if (isRewardDexSet) {
          throw new Error('Only one dex can be a reward dex');
        }
        isRewardDexSet = true;
      }
    }

    if (!isRewardDexSet) {
      throw new Error('At least one dex must be a reward dex');
    }

    const totalAllocation = dexAllocations.reduce((sum, alloc) => sum + alloc.allocation, 0);
    if (totalAllocation !== 100) {
      throw new Error('Total allocation must be 100%');
    }

    return true;
  }

  const parseLogs = (logs: Log<bigint, number, false>[]): Address | undefined => {
    const logs2 = parseEventLogs({ abi: burstFactoryAbi, logs: logs, eventName: 'TokenCreated' });

    let burstAddress: Address | undefined;
    logs2.forEach((log) => {
      burstAddress = log.args.token;
    });

    return burstAddress;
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
      // Wait 1 second for the metadata to be pinned to IPFS then navigate to the token
      setTimeout(() => {
        navigateToBurstToken('burst', deployedAddress as Address);
      }, 1000);
      // if the receipt is unsuccessful, handle the error
    } else {
      handleDeployError();
    }
  };

  const handleAmountChange = (value: string) => {
    setSwapAmount(value);
  };

  const handleBurstAmountChange = (value: number) => {
    setBurstAmount(value);
  };

  const handleSelectDex = (dex: Dex) => {
    // // Do not allow deselecting Apex
    // if (dex === Dex.APEX) {
    //   return;
    // }

    checkIfAllocationError(dex);

    // Toggle the isSelected state of the selected dex
    // If the dex is unselected, set the allocation to 0
    setDexAllocations((prevAllocations) =>
      prevAllocations.map((allocation) =>
        allocation.dex === dex
          ? {
              ...allocation,
              isSelected: !allocation.isSelected,
              allocation: allocation.isSelected ? 0 : allocation.allocation,
            }
          : allocation,
      ),
    );
  };

  const handleAllocationChange = (dex: number, newValue: number) => {
    if (dex === Dex.APEX && newValue < APEX_MIN_ALLOCATION) {
      setAllocationErrorText(`Apex must have a minimum allocation of ${APEX_MIN_ALLOCATION}%`);
    } else setAllocationErrorText('');

    checkIfAllocationError(dex, newValue);

    const setIsSelected = newValue > 0;

    setDexAllocations((prevAllocations) =>
      prevAllocations.map((allocation) =>
        allocation.dex === dex ? { ...allocation, allocation: newValue, isSelected: setIsSelected } : allocation,
      ),
    );
  };

  const handleRewardDexChange = (value: string) => {
    // Convert the string value to the corresponding Dex enum
    const dex = Number(value) as Dex;
    // Check if the conversion was valid
    if (dex !== undefined) {
      setDexAllocations((prevAllocations) =>
        prevAllocations.map(
          (allocation) =>
            allocation.dex === dex
              ? { ...allocation, isSelected: true, isReward: true } // Toggle the selected dex
              : { ...allocation, isReward: false }, // Set all other dexes' isReward to false
        ),
      );
    }

    if (dexAllocations.find((alloc) => alloc.dex === dex)?.allocation === 0) {
      setAllocationErrorText('Reward DEX must have a non-zero allocation');
    } else {
      setAllocationErrorText('');
    }
  };

  function checkIfAllocationError(dex: number, newValue?: number) {
    const value = newValue ?? 0;
    const newTotal = dexAllocations.reduce((sum, alloc) => sum + (alloc.dex === dex ? value : alloc.allocation), 0);

    if (newTotal > 100 || newTotal < 100) {
      setAllocationErrorText('Total allocation must be 100%');
    } else {
      setAllocationErrorText('');
    }

    if (newValue === 0 && dexAllocations.find((alloc) => alloc.dex === dex)?.isReward) {
      setAllocationErrorText('Reward DEX must have a non-zero allocation');
    }
  }

  function bondingCurveExplanation(selectedCurve: number): string[] {
    const explanation = [];

    if (selectedCurve === 1) {
      explanation.push(
        'Linear: Price increases linearly with supply.',
        'This curve offers predictable pricing where each additional token incrementally increases in cost.',
      );
    } else if (selectedCurve === 2) {
      explanation.push(
        'Carrying Capacity (Logarithmic-like): Price rises quickly initially but levels off as supply increases.',
        'Early buyers face higher price increases, but later growth stabilizes, reducing further price jumps.',
      );
    } else if (selectedCurve === 3) {
      explanation.push(
        'Exponential: Price increases exponentially with supply.',
        'This curve rewards early participants, but prices escalate rapidly.',
      );
    } else if (selectedCurve === 4) {
      explanation.push(
        'Cubic (Bell Curve): Price increases rapidly at the start, consolidates in the middle, and rises again towards the end.',
        'This curve offers both early and late buyers opportunities, with a mid-point where prices stabilize.',
      );
    }

    return explanation;
  }

  return (
    <Box sx={{ maxWidth: 1440, mx: 'auto', width: '100%', paddingTop: '8px' }}>
      <Grid container spacing={2} justifyContent="center">
        {/* Left side: Your Tokens card and DeployedTokenDetails below it */}
        <Grid item xs={12} sm={12} md={8} lg={6}>
          <Card sx={{ margin: 'auto' }}>
            <CardHeader
              sx={{ textAlign: 'center' }}
              title={
                <Stack spacing={1} direction="row" alignItems={'center'} justifyContent={'center'}>
                  <ApexBurstIcon sx={{ color: theme.palette.secondary.main, height: '42px', width: '42px' }} />
                  <Typography textAlign="center" fontSize="36px" fontWeight="600">
                    Burst Token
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
                <Grid item>
                  <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    <StyledDropzone
                      text="banner"
                      onFileAccepted={(file: React.SetStateAction<File | null>) => setBannerFile(file)}
                      currentLogo={null}
                    />
                  </Box>
                </Grid>
                <Grid item>
                  <AudioFileUpload onFileUpload={(file: React.SetStateAction<File | null>) => setAudioFile(file)} />
                </Grid>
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
                    fullWidth
                    required
                    value={description}
                    placeholder="Description (Max 250 characters) *"
                    onChange={(e) => setDescription(e.target.value)}
                    error={description.length > 250}
                    helperText={description.length > 250 ? 'Description should be 250 characters or less' : ''}
                    multiline
                    rows={4}
                  />
                </Grid>
                <Grid item>
                  <DeterministicAddress
                    isBurst={true}
                    onCalculationComplete={(calculatedSalt: Address) => setSaltToUse(calculatedSalt)}
                  />
                </Grid>
                <Grid item>
                  <MaxWalletPercentWithInput
                    step={null}
                    min={0}
                    max={5}
                    startValue={maxWalletPercent}
                    marks={generateMarks()}
                    onChange={(value: number) => setMaxWalletPercent(value)}
                  />
                </Grid>

                {dexSelectableChainList.includes(activeChainId) && (
                  <Grid item>
                    <Stack direction="column" gap={1}>
                      <InputLabel sx={{ color: 'text.primary' }} id="burst-amount-label">
                        Burst Amount*
                      </InputLabel>
                      <Stack direction="row" alignItems="center">
                        <Select
                          labelId="burst-amount-label"
                          value={curveOptions.length > 0 ? burstAmount : ''}
                          onChange={(event) => handleBurstAmountChange(event.target.value as number)}
                          sx={{
                            width: 'fit-content',
                            marginRight: '8px',
                          }}
                          MenuProps={{
                            PaperProps: {
                              style: {
                                maxHeight: '275px',
                                scrollbarWidth: 'thin',
                                scrollbarColor: `${theme.palette.primary.main} transparent`,
                                borderRadius: '8px',
                              },
                            },
                          }}
                        >
                          {curveOptions.map((option) => (
                            <MenuItem key={option} value={option}>
                              {option}
                            </MenuItem>
                          ))}
                        </Select>
                        <TokenLogo
                          tokenAddress={ADDRESSES.WNATIVE_ADDRESS[activeChainId]}
                          alt="AVAX logo"
                          style={{ height: '32px', width: '32px', marginRight: '8px' }}
                        />
                      </Stack>

                      <Card>
                        <CardContent>
                          <Stack direction={'column'} gap={1}>
                            <Typography variant="body2" color="text.secondary">
                              The total amount of {NATIVE_TOKENS.SYMBOL[activeChainId]} needed for bonding
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              *When selecting lower amounts it is better to choose fewer DEXs for better liquidity depth
                            </Typography>
                          </Stack>
                        </CardContent>
                      </Card>
                      <Typography>DEXs*</Typography>
                      <Grid
                        container
                        spacing={1}
                        justifyContent="center"
                        alignItems="center"
                        wrap="wrap"
                        sx={{ overflow: 'hidden' }}
                      >
                        {dexAllocations.map((dexAllocation) => (
                          <Grid
                            item
                            xs={6}
                            sm={3}
                            md={3}
                            lg={3}
                            key={dexAllocation.dex}
                            paddingRight={'8px'}
                            paddingBottom={'8px'}
                          >
                            <Stack display="flex" direction="column" justifyContent="center">
                              <Box
                                borderRadius={'8px'}
                                display="flex"
                                justifyContent="center"
                                marginBottom={2}
                                onClick={() => handleSelectDex(dexAllocation.dex)}
                                sx={{
                                  cursor: 'pointer',
                                  boxShadow: dexAllocation.isSelected
                                    ? `0 0 10px ${theme.palette.primary.main}`
                                    : 'none',
                                  transition: 'box-shadow 0.3s',
                                  '&:hover': {
                                    // if it's Apex don't change the boxShadow
                                    boxShadow: `0 0 10px ${theme.palette.secondary.main}`,
                                  },
                                }}
                              >
                                {dexAllocation.dex === Dex.PHARAOH ? (
                                  <PharaohIcon sx={{ height: '52px', width: 'auto' }} />
                                ) : (
                                  <img src={dexAllocation.img} alt={`${dexAllocation.dex} logo`} height="52px" />
                                )}
                              </Box>
                              <Box display="flex" justifyContent="center">
                                <CustomNumberInput
                                  value={dexAllocation.allocation}
                                  onChange={(newValue) => handleAllocationChange(dexAllocation.dex, newValue)}
                                />
                              </Box>
                            </Stack>
                          </Grid>
                        ))}
                      </Grid>
                      <Typography variant="body2" color={'error'}>
                        {allocationErrorText}
                      </Typography>
                      <InputLabel sx={{ color: 'text.primary' }} id="rewardDex-label">
                        Reward DEX*
                      </InputLabel>
                      <Select
                        labelId="rewardDex-label"
                        value={dexAllocations.find((alloc) => alloc.isReward)?.dex || 0}
                        label=""
                        onChange={(event) => handleRewardDexChange(event.target.value as string)}
                        MenuProps={{
                          PaperProps: {
                            style: {
                              maxHeight: '50vh',
                              scrollbarWidth: 'thin',
                              scrollbarColor: `${theme.palette.primary.main} transparent`,
                            },
                          },
                        }}
                      >
                        {dexAllocations.map((dexAllocation) => (
                          <MenuItem key={dexAllocation.dex} value={dexAllocation.dex}>
                            {Dex[dexAllocation.dex]}
                          </MenuItem>
                        ))}
                      </Select>
                      <Card>
                        <CardContent>
                          <Stack direction={'column'} gap={1}>
                            <Typography variant="body2" color="text.secondary">
                              * Select the DEXs you want to have liquidity on.
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Total allocation must be 100%.
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                              Reward DEX&apos;s LP tokens will be used as rewards for the single-sided staking pool.
                            </Typography>
                          </Stack>
                        </CardContent>
                      </Card>
                    </Stack>
                  </Grid>
                )}

                <Grid item>
                  <Stack direction={'column'} gap={1}>
                    <Typography>Bonding Curve* </Typography>
                    <Grid
                      container
                      spacing={1}
                      justifyContent="center"
                      alignItems="center"
                      wrap="wrap" // Allows wrapping on small screens
                      sx={{ overflow: 'hidden' }} // Prevents overflow issues
                    >
                      {/* Map through the curve cards */}
                      {[curve1, curve2, curve3, curve4].map((curve, index) => (
                        <Grid item xs={6} sm={3} md={3} lg={3} key={index} paddingRight={'8px'} paddingBottom={'8px'}>
                          <Card
                            sx={{
                              ...(selectedCurveStyleIndex === index + 1 && {
                                boxShadow: `0 0 10px ${theme.palette.primary.main}`, // Highlight selected curve
                              }),
                            }}
                          >
                            <CardActionArea onClick={() => setSelectedCurveStyleIndex(index + 1)}>
                              <CardContent
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                }}
                              >
                                <CurveChart
                                  distribution={curve}
                                  {...(selectedCurveStyleIndex === index + 1 && {
                                    fillColor: theme.palette.secondary.main,
                                  })}
                                />
                              </CardContent>
                            </CardActionArea>
                          </Card>
                        </Grid>
                      ))}
                    </Grid>
                    <Card>
                      <CardContent>
                        <Stack direction={'column'} gap={2}>
                          <Typography variant="body2" color="text.primary">
                            {bondingCurveExplanation(selectedCurveStyleIndex).map((line, index) => (
                              <React.Fragment key={index}>
                                {line}
                                <br />
                              </React.Fragment>
                            ))}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            *Bonding curve determines the price of the token as supply increases. Different bonding
                            curves have different price functions. There is a 20% price increase for each bin.
                          </Typography>
                        </Stack>
                      </CardContent>
                    </Card>
                  </Stack>
                </Grid>

                {/* Toggle Button */}
                <Grid item>
                  <Stack direction={isMobile ? 'column' : 'row'} gap={1} alignItems={'center'}>
                    <Button onClick={toggleOptionalFields} variant="outlined">
                      {'Optional Info'}
                      <ExpandMore />
                    </Button>
                    <Typography variant="body2" color="text.secondary">
                      Website, Twitter, Telegram, Discord
                    </Typography>
                  </Stack>
                </Grid>

                {/* Optional Fields */}
                <Grid item>
                  <Collapse in={isOptionalOpen}>
                    <Grid container spacing={2} direction={'column'}>
                      <Grid item>
                        <TextField
                          placeholder="Website"
                          label=""
                          fullWidth
                          value={website}
                          onChange={(e) => setWebsite(e.target.value)}
                          error={!isValidURL(website) && website !== ''}
                          helperText={!isValidURL(website) && website !== '' ? 'Invalid URL format' : ''}
                        />
                      </Grid>

                      <Grid item>
                        <TextField
                          placeholder="Twitter"
                          label=""
                          fullWidth
                          value={twitter}
                          onChange={(e) => setTwitter(e.target.value)}
                          error={!isValidURL(twitter) && twitter !== ''}
                          helperText={!isValidURL(twitter) && twitter !== '' ? 'Invalid URL format' : ''}
                        />
                      </Grid>

                      <Grid item>
                        <TextField
                          placeholder="Telegram"
                          label=""
                          fullWidth
                          value={telegram}
                          onChange={(e) => setTelegram(e.target.value)}
                          error={!isValidTelegramURL(telegram) && telegram !== ''}
                          helperText={
                            !isValidTelegramURL(telegram) && telegram !== '' ? 'Invalid Telegram URL format' : ''
                          }
                        />
                      </Grid>

                      <Grid item>
                        <TextField
                          placeholder="Discord"
                          label=""
                          fullWidth
                          value={discord}
                          onChange={(e) => setDiscord(e.target.value)}
                          error={!isValidDiscordURL(discord) && discord !== ''}
                          helperText={!isValidDiscordURL(discord) && discord !== '' ? 'Invalid Discord URL format' : ''}
                        />
                      </Grid>
                    </Grid>
                  </Collapse>
                </Grid>

                <Grid item sx={{ paddingTop: '0px !important' }}>
                  <Stack direction={'column'} gap={1} paddingBottom={2}>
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
                    <Typography variant="body2" color="text.secondary">
                      Enter an amount between {formatEther(minBuyAmount ?? 0n)} and {formatEther(maxBuyAmount ?? 0n)}{' '}
                      {nativeBalance.data ? nativeBalance.data.symbol : ''} below if you want to have the initial
                      purchase.
                    </Typography>
                    {/* Amount Input */}
                    <TextField
                      label=""
                      placeholder="0.0"
                      value={swapAmount}
                      onChange={(event) => {
                        // Use a regex to check if the input value is numeric or contains only a single decimal point
                        const value = event.target.value;
                        if (value === '' || value === '0' || /^\d*\.?\d*$/.test(value)) {
                          handleAmountChange(value);
                        }
                      }}
                      InputProps={{
                        endAdornment: (
                          <InputAdornment position="end">
                            <TokenLogo tokenAddress={ADDRESSES.WNATIVE_ADDRESS[activeChainId]} alt="token logo" />
                            <Typography variant="body1" color={'text.primary'}>
                              {nativeBalance.data ? nativeBalance.data.symbol : ''}
                            </Typography>
                          </InputAdornment>
                        ),
                      }}
                      fullWidth
                      sx={{ mb: 2 }}
                    />
                  </Stack>
                  <CustomTransactionButton
                    client={client}
                    getTransactionData={handleCreateBurstToken}
                    buttonLabel="Create Apex Burst"
                    disabled={isDisabled()}
                    onTransactionConfirmed={(receipt) => {
                      handleDeployConfirmed(receipt);
                    }}
                    onError={() => setDeploying(false)}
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

export default BurstFactory;
