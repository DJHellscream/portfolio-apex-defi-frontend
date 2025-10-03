import React, { useEffect, useState } from 'react';
import { Box, Card, CardContent, Grid, Stack, Switch, Typography } from '@mui/material';
import { useChainId } from 'wagmi';
import { ChainId } from '@/config/chains';
import BIFKNFactory from '@/components/BIFKNFactory';
import BIFKNFactoryETH from '@/components/BIFKNFactoryETH';
import BurstFactory from '@/components/Burst/BurstFactory';
import BurstFactoryBase from '@/components/Burst/BurstFactoryBase';

const Factory: React.FC = () => {
  const activeChainId: ChainId = useChainId();
  const isBase = activeChainId === ChainId.BASE;
  const isETH = activeChainId === ChainId.MAINNET;
  const isBurstAvailable = activeChainId === ChainId.AVALANCHE || activeChainId === ChainId.AVALANCHE_FUJI || isBase;
  const [factoryType, setFactoryType] = useState<'BIFKN' | 'BURST'>('BIFKN'); // Changed default

  useEffect(() => {
    // Default to BIFKN/CLASSIC in all cases
    setFactoryType('BIFKN');
  }, [activeChainId]);

  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto' }}>
      {/* Toggle Button Group */}
      {isBurstAvailable && (
        <Grid container justifyContent="center">
          <Box title="toggle" display="flex" alignItems="center" justifyContent="center" sx={{ width: '100%' }}>
            <Card>
              <CardContent>
                <Stack direction="row" spacing={2} alignItems="center" justifyContent="center">
                  {/* Swapped order - CLASSIC first */}
                  <Typography
                    sx={{
                      cursor: 'pointer',
                      '&:hover': { textDecoration: 'underline', color: 'secondary.main' },
                      color: factoryType === 'BIFKN' ? 'primary.main' : 'text.secondary',
                    }}
                    variant="h6"
                    fontWeight={'bold'}
                    onClick={() => setFactoryType('BIFKN')}
                  >
                    CLASSIC
                  </Typography>
                  <Switch
                    checked={factoryType !== 'BIFKN'} // Updated checked logic
                    onChange={(event) => setFactoryType(event.target.checked ? 'BURST' : 'BIFKN')} // Updated handler
                    inputProps={{ 'aria-label': 'controlled' }}
                  />
                  <Typography
                    sx={{
                      cursor: 'pointer',
                      '&:hover': { textDecoration: 'underline', color: 'secondary.main' },
                      color: factoryType === 'BURST' ? 'primary.main' : 'text.secondary',
                    }}
                    variant="h6"
                    fontWeight={'bold'}
                    onClick={() => setFactoryType('BURST')}
                  >
                    BURST
                  </Typography>
                </Stack>
              </CardContent>
            </Card>
          </Box>
        </Grid>
      )}

      {factoryType === 'BURST' && isBurstAvailable && isBase && <BurstFactoryBase />}
      {factoryType === 'BURST' && isBurstAvailable && !isBase && <BurstFactory />}
      {factoryType === 'BIFKN' && !isETH && <BIFKNFactory />}
      {factoryType === 'BIFKN' && isETH && <BIFKNFactoryETH />}
    </Box>
  );
};

export default Factory;
