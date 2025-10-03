import React, { useEffect } from 'react';
import { useSwitchChain } from 'wagmi';
import { ConnectButton, useActiveWalletConnectionStatus } from 'thirdweb/react';
import { Chain } from 'thirdweb';
import { chains, client, isTelegram, walletConnectId, wallets } from '@/client';
import CustomMobileConnectButton from './CustomMobileConnectButton';
import '../../thirdweb.css';
import { Box } from '@mui/material';

const CustomConnectButton = ({ isMobile }: { isMobile: boolean }) => {
  const [isConnected, setIsConnected] = React.useState(false);
  const status = useActiveWalletConnectionStatus();
  const [color, setColor] = React.useState('red');
  const { switchChain } = useSwitchChain();

  useEffect(() => {
    if (status === 'disconnected') {
      setColor('red');
    }
    if (status === 'connecting') {
      setColor('yellow');
    }
  }, [status]);

  return (
    <Box
      sx={{
        position: 'relative',
        display: 'inline-flex',
        cursor: 'pointer',
      }}
    >
      <ConnectButton
        detailsButton={
          isMobile
            ? {
                render() {
                  return <CustomMobileConnectButton />;
                },
              }
            : undefined
        }
        connectButton={
          isMobile
            ? {
                label: ' ',
                className: 'custom-connect-button',
              }
            : undefined
        }
        detailsModal={{
          assetTabs: ['token', 'nft'],
        }}
        chains={chains}
        client={client}
        wallets={wallets}
        showAllWallets={isTelegram() ? false : true}
        walletConnect={{
          projectId: walletConnectId,
        }}
        connectModal={{
          titleIcon: 'https://apexdefi.xyz/images/APEX_LOGO_CROPPED_TRANSPARENT.PNG',
          size: 'wide',
          privacyPolicyUrl: 'https://apexdefi.xyz/privacy-policy',
          termsOfServiceUrl: 'https://apexdefi.xyz/terms-of-service',
          welcomeScreen: {
            img: {
              src: 'https://apexdefi.xyz/images/APEX_FANCY_FONT_NO_BG.PNG',
              height: 150,
              width: 400,
            },
            title: 'The First and Only Complete ERC314 Platform',
            subtitle: 'Connect your wallet to get started',
          },
        }}
        appMetadata={{
          name: 'Apex DeFi',
          description: 'Apex | All-in-one DeFi - The first #ERC314 platform',
          url: 'https://apexdefi.xyz',
          logoUrl: 'https://apexdefi.xyz/images/apex_logo_black_72x72.png',
        }}
        autoConnect={true}
        onDisconnect={(wallet) => {
          setIsConnected(false);
        }}
        onConnect={(wallet) => {
          if (!wallet.getChain() || !wallet.getAccount()) {
            return;
          }
          const account = wallet.getAccount();
          const chain = wallet.getChain() as Chain;
          if (!account?.address) return;

          switchChain({
            chainId: chain.id,
          });

          setIsConnected(true);
        }}
      />
      {/* Red dot overlay for disconnected status */}
      {isMobile && (
        <Box
          component="span"
          sx={{
            position: 'absolute',
            top: -1,
            right: -8,
            width: 10,
            height: 10,
            borderRadius: '50%',
            backgroundColor: color,
            visibility: isConnected ? 'hidden' : 'visible',
          }}
        />
      )}
    </Box>
  );
};

export default CustomConnectButton;
