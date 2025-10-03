import { avalanche, avalancheFuji, base, mainnet, sepolia } from 'wagmi/chains';
import { http } from 'viem';
import { createConfig } from 'wagmi';
import { createThirdwebClient } from 'thirdweb';
import {
  base as BaseChain,
  avalanche as AvaxChain,
  mainnet as EthChain,
  avalancheFuji as FujiChain,
} from 'thirdweb/chains';
import { createWallet, inAppWallet, Wallet } from 'thirdweb/wallets';

export const API_BASE_URL = import.meta.env.VITE_APEX_API_URL as string;
const thirdWebClientId = import.meta.env.VITE_THIRDWEB_CLIENT_ID;
export const walletConnectId = import.meta.env.VITE_WALLETCONNECT_ID;
export const isTelegram = (): boolean => {
  if (typeof window === 'undefined') {
    return false;
  }

  const telegramWebApp = window.Telegram?.WebApp;
  return telegramWebApp && telegramWebApp.initData !== '';
};

function isMobileDevice() {
  // Check if the user agent matches common mobile devices
  const userAgentCheck = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

  // Check if touch is supported
  const touchCheck = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

  return userAgentCheck || touchCheck;
}

// Example usage
if (isMobileDevice()) {
  console.log('This is a mobile device.');
  // Use the mobile version of app.core
} else {
  console.log('This is a PC.');
  // Use the desktop version of app.core
}

// ======================= THIRDWEB =======================

export const client = createThirdwebClient({
  clientId: thirdWebClientId,
});

export const chains = [AvaxChain, FujiChain];

// ======================= VIEM/WAGMI =======================

export const wagmiConfig = createConfig({
  transports: {
    // [base.id]: http('https://base-mainnet.infura.io/v3/8b58b8ab00d44509b8998bda1245945b'),
    // [mainnet.id]: http('https://mainnet.infura.io/v3/8b58b8ab00d44509b8998bda1245945b'),
    [avalanche.id]: http('https://api.avax.network/ext/bc/C/rpc'),
    [avalancheFuji.id]: http('https://api.avax-test.network/ext/bc/C/rpc'),
    // [unichainTestnet.id]: http('https://sepolia.unichain.org'),
  },
  chains: [avalanche, avalancheFuji],
});

const inAppWallets: Wallet<'inApp'> = inAppWallet({
  auth: {
    options: [
      'x',
      'apple',
      ...(!isTelegram() ? (['google'] as const) : []),
      'discord',
      'telegram',
      'github',
      'steam',
      'twitch',
      'coinbase',
      'farcaster',
      'line',
      'email',
      'facebook',
      'passkey',
      'phone',
    ],
    mode: isTelegram() ? 'redirect' : undefined,
  },
  hidePrivateKeyExport: false,
});

export const wallets = !isTelegram()
  ? [
      inAppWallets,
      createWallet('app.core.extension'),
      createWallet('io.rabby'),
      createWallet('app.phantom'),
      createWallet('io.metamask'),
      createWallet('com.coinbase.wallet'),
      createWallet('walletConnect'),
      createWallet('me.rainbow'),
      createWallet('io.zerion.wallet'),
      createWallet('com.trustwallet.app'),
      createWallet('com.ledger'),
      createWallet('com.crypto.wallet'),
    ]
  : [inAppWallets, createWallet('walletConnect')];
