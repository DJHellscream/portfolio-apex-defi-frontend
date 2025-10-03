import BurstFactory from '@/components/Burst/BurstFactory';
import BurstFactoryBase from '@/components/Burst/BurstFactoryBase';
import { ChainId } from '@/config/chains';
import { Box } from '@mui/material';
import { useChainId } from 'wagmi';

const BurstCreate = () => {
  const activeChainId: ChainId = useChainId();
  const isBase = activeChainId === ChainId.BASE;

  return (
    <Box sx={{ maxWidth: '100%', mx: 'auto', width: '100%' }} justifyContent={'center'}>
      {isBase ? <BurstFactoryBase /> : <BurstFactory />}
    </Box>
  );
};

export default BurstCreate;
