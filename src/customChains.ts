import { defineChain as viemDefineChain } from 'viem';
import { defineChain } from 'thirdweb/chains';

// ======================= THIRDWEB =======================

export const unichainTestnetThirdweb = defineChain({
  id: 1301,
  name: 'Unichain Sepolia',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://sepolia.unichain.org'] },
  },
  blockExplorers: {
    default: { name: 'Uniscan', url: 'https://sepolia.uniscan.xyz/' },
  },
});

// ======================= VIEM/WAGMI =======================

export const unichainTestnet = viemDefineChain({
  id: 1301,
  name: 'Unichain Sepolia',
  nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
  rpcUrls: {
    default: { http: ['https://sepolia.unichain.org'] },
  },
  blockExplorers: {
    default: { name: 'Uniscan', url: 'https://sepolia.uniscan.xyz/' },
  },
  testnet: true,
});
