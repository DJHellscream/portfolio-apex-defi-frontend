import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import {
  Box,
  Card,
  CardContent,
  Grid,
  LinearProgress,
  Typography,
  useTheme,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tab,
  Tabs,
} from '@mui/material';
import { Address } from 'viem';
import PremierManageMetadata from './PremierManageMetadata';
import React, { useEffect, useState } from 'react';
import { PremierInfo } from '@/config/types';
import PremierManageSettings from './PremierManageSettings';
import usePremierFactory from '@/providers/hooks/usePremierFactory';
import PremierManageWhitelist from './PremierManageWhitelist';
import CustomBackButton from '@/components/Custom/CustomBackButton';

const PremierManage = () => {
  const account = useActiveWalletContext();
  const walletAddress = account?.address as Address;
  const theme = useTheme();
  const primaryColor = theme.palette.primary.main;
  const secondaryColor = theme.palette.secondary.main;
  const [selectedTab, setSelectedTab] = useState(0);
  const [selectedPremier, setSelectedPremier] = useState<PremierInfo | null>(null);
  const [premierByModerator, setPremierByModerator] = useState<PremierInfo[]>([]);
  const [showLoading, setShowLoading] = useState(false);

  const { allPremierInfo, isLoading, error, refetchAllPremier } = usePremierFactory();

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setSelectedTab(newValue);
    refetchAllPremier();
  };

  useEffect(() => {
    if (allPremierInfo) {
      setPremierByModerator(allPremierInfo.filter((premier) => premier.moderator === walletAddress));
    }
  }, [allPremierInfo, walletAddress]);

  useEffect(() => {
    if (selectedPremier && allPremierInfo) {
      const updatedPremier = allPremierInfo.find(
        (premier) => premier.premierAddress === selectedPremier.premierAddress,
      );

      if (updatedPremier) {
        setSelectedPremier(updatedPremier);
      }
    }
  }, [allPremierInfo, selectedPremier]);

  useEffect(() => {
    refetchAllPremier();
    setSelectedPremier(null);
    setSelectedTab(0);
  }, [account.address]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isLoading || !allPremierInfo) {
      timer = setTimeout(() => setShowLoading(true), 300);
    } else {
      setShowLoading(false);
    }
    return () => clearTimeout(timer);
  }, [isLoading, allPremierInfo]);

  if (!account?.isConnected) {
    return <Typography variant="h6">Please connect your wallet </Typography>;
  }

  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%' }} justifyContent={'center'}>
      <Grid container spacing={1} sx={{ flex: 1 }}>
        <Grid item xs={12} textAlign={'center'} marginBottom={2}>
          <Typography
            textAlign="center"
            fontSize="48px"
            fontWeight="600"
            sx={{
              background: `linear-gradient(90deg, ${primaryColor}, #8e44ad, ${secondaryColor})`,
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              display: 'inline-block',
            }}
          >
            Manage Your Premier Projects
          </Typography>
        </Grid>

        <Grid item xs={12} sm={12} md={4}>
          {showLoading ? (
            <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%', padding: '8px' }}>
              <LinearProgress />
            </Box>
          ) : (
            <>
              <CustomBackButton path="/premier" text="premier feature list" sx={{ justifyContent: 'flex-start' }} />
              <Card>
                <CardContent>
                  {error ? (
                    <Typography variant="h6">Error loading Premier</Typography>
                  ) : premierByModerator.length === 0 ? (
                    <Typography variant="h6">Nothing to manage</Typography>
                  ) : (
                    <>
                      <FormControl required sx={{ mb: 2, width: '100%' }}>
                        <InputLabel id="premier-select-label">Select Project</InputLabel>
                        <Select
                          variant="standard"
                          labelId="premier-select-label"
                          value={selectedPremier ? selectedPremier.premierAddress : ''}
                          label=""
                          onChange={(e) => {
                            const address = e.target.value as string;
                            const found = premierByModerator.find((p: PremierInfo) => p?.premierAddress === address);
                            setSelectedPremier(found || null);
                          }}
                        >
                          {premierByModerator.map((project: PremierInfo) => (
                            <MenuItem key={project?.premierAddress} value={project?.premierAddress}>
                              {project?.premierDetails?.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </>
                  )}
                </CardContent>
              </Card>
            </>
          )}
        </Grid>

        {selectedPremier && selectedPremier.premierAddress && (
          <Grid item xs={12} sm={12} md={8}>
            <Box
              sx={{
                width: '100%',
              }}
            >
              <Tabs
                value={selectedTab}
                onChange={handleTabChange}
                centered
                aria-label="premier manage tabs"
                variant={'fullWidth'}
                scrollButtons={false}
                sx={{
                  '& .MuiTab-root': {
                    fontSize: '1rem',
                    minWidth: 'auto',
                    padding: '8px 16px',
                    boxShadow: 'none',
                    borderBottomLeftRadius: 0,
                    borderBottomRightRadius: 0,
                  },
                  '& .MuiTabs-indicator': {
                    height: 2,
                  },
                }}
              >
                <Tab label="Metadata" value={0} sx={{ borderTopRightRadius: 0 }} />
                <Tab label="Settings" value={1} sx={{ borderTopLeftRadius: 0, borderTopRightRadius: 0 }} />
                <Tab label="Whitelist" value={2} sx={{ borderTopLeftRadius: 0 }} />
              </Tabs>
            </Box>

            {selectedTab === 0 && selectedPremier && <PremierManageMetadata premierInfo={selectedPremier} />}
            {selectedTab === 1 && (
              <PremierManageSettings premierInfo={selectedPremier} refetchPremierInfo={refetchAllPremier} />
            )}
            {selectedTab === 2 && (
              <PremierManageWhitelist premierInfo={selectedPremier} refetchPremierInfo={refetchAllPremier} />
            )}
          </Grid>
        )}
      </Grid>
    </Box>
  );
};

export default PremierManage;
