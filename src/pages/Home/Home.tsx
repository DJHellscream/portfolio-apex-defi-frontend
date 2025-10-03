import React from 'react';
import {
  Typography,
  Card,
  CardContent,
  Box,
  Grid,
  List,
  ListItem,
  ListItemText,
  Stack,
  CardHeader,
  Button,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { gitBookUrl } from '@/config/constants/constants';
import { ApexBurstIcon } from '@/config/svgIcons';
import { ChainId } from '@/config/chains';
import { useChainId } from 'wagmi';
import {
  avaxBenefitFour,
  avaxBenefitOne,
  avaxBenefitTwo,
  baseBenefitFour,
  baseBenefitOne,
  baseBenefitTwo,
} from '@/components/Custom/HomePageInfo';
import { ArrowForward, OpenInNew, PoolOutlined, Settings, SwapHorizRounded } from '@mui/icons-material';
import TokenScreener from '@/components/TokenScreener/TokenScreener';
import TokenScreenerProvider from '@/providers/TokenScreenerProvider';

const Home: React.FC = () => {
  const navigate = useNavigate();
  const activeChainId: ChainId = useChainId();
  const theme = useTheme();
  const primaryColor = theme.palette.primary.main;
  const secondaryColor = theme.palette.secondary.main;
  const extraSmall = useMediaQuery('(max-width: 320px)'); // Applies for dimensions 320px or less
  const verySmall = useMediaQuery('(min-width: 321px) and (max-width: 375px)'); // Applies for dimensions between 321px and 375px
  const small = useMediaQuery('(max-width: 426px)'); // Applies for dimensions between 376px and 425px

  const handleNavigation = (path: string) => {
    navigate('/' + path);
  };

  const burstIcon = <ApexBurstIcon sx={{ color: secondaryColor, height: '35px', width: '35px' }} />;

  const isAvalanche = activeChainId === ChainId.AVALANCHE;
  const isFuji = activeChainId === ChainId.AVALANCHE_FUJI;
  const chainId = isAvalanche || isFuji ? ChainId.AVALANCHE : ChainId.BASE;

  const listItemOne = isAvalanche ? avaxBenefitOne({ secondaryColor }) : baseBenefitOne({ secondaryColor });
  const listItemTwo = isAvalanche ? avaxBenefitTwo : baseBenefitTwo({ primaryColor });
  const listItemFour = isAvalanche ? avaxBenefitFour : baseBenefitFour;

  const cardStyle = {
    minHeight: extraSmall ? '315px' : verySmall ? '250px' : '215px',
    background: 'rgba(31, 41, 55, 0.2)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
  };

  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%' }} justifyContent={'center'}>
      {/* Visually Hidden Headings for SEO */}
      <Typography variant="h1" className="visually-hidden">
        APEX - All-in-one DeFi Platform for ERC314 Tokens
      </Typography>
      <Typography variant="h2" className="visually-hidden">
        Burst - Effortless Token Launching
      </Typography>
      <Grid container spacing={1} justifyContent="center">
        <Grid item xs={12} sm={12} md={10} lg={12}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              marginTop: '25px',
              marginBottom: '10px',
            }}
          >
            {/* <Link
              component={'a'}
              aria-label="GitBook Link"
              href={gitBookUrl}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                cursor: 'pointer',
                '&:hover': { textDecoration: 'underline', color: 'primary.main' },
                color: 'text.primary',
              }}
            > */}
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
              Changing the Game with ERC314
            </Typography>
            {/* </Link> */}
          </Box>
          <Card sx={{ backgroundColor: 'transparent', border: 'none' }}>
            <CardContent>
              <Typography textAlign="center" color={'text.secondary'} fontSize={'20px'} fontWeight={'400'}>
                As the most powerful token factory on the blockchain,
              </Typography>
              <Typography textAlign="center" color={'text.secondary'} fontSize={'20px'} fontWeight={'400'}>
                APEX stands at the forefront of innovation by being the first and only complete platform for ERC314
                tokens.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        {!small && (
          <Stack
            direction={'row'}
            spacing={2}
            alignItems="center"
            justifyContent="center"
            sx={{ width: '100%', padding: 2, marginTop: 1 }}
          >
            <Button
              variant="contained"
              sx={{ textTransform: 'none', fontWeight: 'normal', fontSize: { xs: '12px', md: '16px' } }}
              onClick={() => handleNavigation('premier')}
            >
              Launch Premier App <ArrowForward fontSize="small" />
            </Button>
            <Button
              variant="contained"
              sx={{ textTransform: 'none', fontWeight: 'normal', fontSize: { xs: '12px', md: '16px' } }}
              onClick={() => handleNavigation('burst')}
            >
              Launch Burst App <ArrowForward fontSize="small" />
            </Button>
            <Button
              type="link"
              href={gitBookUrl}
              target="_blank"
              rel="noopener noreferrer"
              sx={{
                textTransform: 'none',
                fontWeight: 'normal',
                backgroundColor: 'transparent',
                border: '1px solid rgba(255, 255, 255, 0.1)',
                fontSize: { xs: '12px', md: '16px' },
                gap: 1,
              }}
            >
              Learn More
              <OpenInNew fontSize="small" />
            </Button>
          </Stack>
        )}

        {isAvalanche || isFuji ? (
          <Grid item xs={12} sm={12} md={10} lg={12}>
            <TokenScreenerProvider chain={chainId}>
              <TokenScreener />
            </TokenScreenerProvider>
          </Grid>
        ) : (
          <>
            {' '}
            <Grid item xs={12} sm={12} md={10} lg={12}>
              <Typography textAlign="center" variant="h1" sx={{ textDecoration: 'none', marginBottom: 4 }}>
                The <span style={{ color: primaryColor }}>APEX</span>{' '}
                <span style={{ color: secondaryColor }}>Burst</span> Benefits
              </Typography>
            </Grid>
            <Grid item xs={6} sm={6} md={5} lg={3}>
              <Card sx={cardStyle}>
                <CardHeader avatar={burstIcon} />
                <CardContent>
                  <List sx={{ backgroundColor: 'transparent', paddingY: 0 }}>
                    <ListItem disablePadding>{listItemOne}</ListItem>
                  </List>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6} sm={6} md={5} lg={3}>
              <Card sx={cardStyle}>
                <CardHeader avatar={<SwapHorizRounded fontSize="large" color="primary" />} />
                <CardContent>
                  <List sx={{ backgroundColor: 'transparent', paddingY: 0 }}>
                    <ListItem disablePadding>{listItemTwo}</ListItem>
                  </List>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6} sm={6} md={5} lg={3}>
              <Card sx={cardStyle}>
                <CardHeader avatar={<Settings fontSize="large" color="primary" />} />
                <CardContent>
                  <List sx={{ backgroundColor: 'transparent', paddingY: 0 }}>
                    <ListItem disablePadding>
                      <ListItemText
                        primary={
                          <Typography>
                            Update token metadata on <span style={{ color: primaryColor }}>APEX</span>
                          </Typography>
                        }
                        secondary="logos, banners, custom sounds and social media links"
                      />
                    </ListItem>
                  </List>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={6} sm={6} md={5} lg={3}>
              <Card sx={cardStyle}>
                <CardHeader avatar={<PoolOutlined fontSize="large" color="primary" />} />
                <CardContent>
                  <List sx={{ backgroundColor: 'transparent', paddingY: 0 }}>
                    <ListItem disablePadding>{listItemFour}</ListItem>
                  </List>
                </CardContent>
              </Card>
            </Grid>{' '}
          </>
        )}
      </Grid>
    </Box>
  );
};

export default Home;
