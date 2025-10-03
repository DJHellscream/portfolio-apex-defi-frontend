import Deployed314Table from '@/components/DashboardItems/Deployed314Table';
import { Box } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Address } from 'viem';

const Dashboard = () => {
  const { tokenAddress } = useParams();
  const [selectedToken, setSelectedToken] = useState<Address | undefined>(undefined);

  useEffect(() => {
    if (tokenAddress) {
      setSelectedToken(tokenAddress as Address);
    }
  }, [tokenAddress]);

  return (
    <Box display={'flex'} flexWrap={'wrap'} alignItems={'center'} justifyContent={'space-between'}>
      <Deployed314Table tokenAddress={selectedToken} />
    </Box>
  );
};

export default Dashboard;
