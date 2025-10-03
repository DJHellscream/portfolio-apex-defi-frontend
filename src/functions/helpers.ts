import { ChainId } from '@/config/chains';
import { EvmChain } from '@moralisweb3/common-evm-utils';
import { CandleData, SwapData } from '@/config/types';
import { Address, isAddress, parseEther } from 'viem';
import { curve1, curve2, curve3, curve4 } from '@/config/constants/constants';

export const copyToClipboard = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
  } catch (err) {
    console.error('Failed to copy:', err);
  }
};

export const copyDirectLink = async (address: string) => {
  const url = `${window.location.origin}/trade/${address}`;
  await copyToClipboard(url);
};

export function getTimeSinceTransaction(timestamp: number): string {
  const currentTime = Date.now(); // Milliseconds
  // Check if timestamp is in milliseconds, if so, convert to seconds
  const normalizedTimestamp = timestamp > 1e12 ? Math.floor(timestamp / 1000) : timestamp;
  const timeDifference = Math.floor(currentTime / 1000) - normalizedTimestamp;

  if (timeDifference < 60) {
    return `${timeDifference}s`;
  } else if (timeDifference < 3600) {
    const minutes = Math.floor(timeDifference / 60);
    return `${minutes}m`;
  } else if (timeDifference < 86400) {
    const hours = Math.floor(timeDifference / 3600);
    const minutes = Math.floor((timeDifference % 3600) / 60);
    return `${hours}h ${minutes}m`;
  } else {
    const days = Math.floor(timeDifference / 86400);
    const hours = Math.floor((timeDifference % 86400) / 3600);
    return `${days}d ${hours}h`;
  }
}

export function getTimeSinceTransactionNoSubTimeframe(timestamp: number): string {
  const currentTime = Date.now(); // Milliseconds
  // Check if timestamp is in milliseconds, if so, convert to seconds
  const normalizedTimestamp = timestamp > 1e12 ? Math.floor(timestamp / 1000) : timestamp;
  const timeDifference = Math.floor(currentTime / 1000) - normalizedTimestamp;

  if (timeDifference < 60) {
    return `${timeDifference}s`;
  } else if (timeDifference < 3600) {
    const minutes = Math.floor(timeDifference / 60);
    return `${minutes}m`;
  } else if (timeDifference < 86400) {
    const hours = Math.floor(timeDifference / 3600);
    return `${hours}h `;
  } else {
    const days = Math.floor(timeDifference / 86400);
    return `${days}d `;
  }
}

export const formatTimestamp = (timestamp: number): string => {
  const date = new Date(timestamp); // Already in milliseconds

  const padZero = (num: number) => String(num).padStart(2, '0');

  const month = padZero(date.getMonth() + 1); // Months are 0-indexed
  const day = padZero(date.getDate());
  const year = date.getFullYear();

  let hours = date.getHours();
  const minutes = padZero(date.getMinutes());
  const seconds = padZero(date.getSeconds());

  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // Convert hour '0' to '12' for 12-hour format

  return `${month}/${day}/${year}, ${padZero(hours)}:${minutes}:${seconds} ${ampm}`;
};

export const distributionForChart = (index?: number) => {
  if (index === undefined) return [];
  if (index === 0) return [];

  if (index === 1) return curve1;
  if (index === 2) return curve2;
  if (index === 3) return curve3;
  if (index === 4) return curve4;

  return [];
};

const btcTotalSupplyNumber = 21000000;
const btcCirculatingSupplyNumber = 19900000;

export const btcTotalSupply = parseEther(btcTotalSupplyNumber.toString()); // Total supply of Bitcoin in wei
export const btcCirculatingSupply = parseEther(btcCirculatingSupplyNumber.toString()); // Circulating supply of Bitcoin in wei
export const btcBurnedSupply = parseEther((btcTotalSupplyNumber - btcCirculatingSupplyNumber).toString());

export const getSelectedTokenData = (activeChainId: ChainId): Address | null => {
  // console.log('Getting stored tokenAddress for chainId:', activeChainId);
  const storedData = localStorage.getItem(activeChainId.toString());

  if (!storedData) {
    console.log('No stored tokenAddress found for chainId:', activeChainId);
    return null;
  }

  try {
    // console.log('Retrieved tokenAddress:', storedData);
    return storedData as Address;
  } catch (error) {
    // If parsing fails or any other error occurs, return null
    console.error('Failed to get stored tokenAddress:', error);
    return null;
  }
};

export const setSelectedTokenData = (activeChainId: ChainId, tokenAddress: Address) => {
  // console.log('Storing tokenAddress:', tokenAddress, 'for chainId:', activeChainId);
  localStorage.setItem(activeChainId.toString(), tokenAddress);
};

export const isCandleEqual = (a: CandleData, b: CandleData): boolean => {
  if (!a || !b) return false;
  return (
    a.id === b.id &&
    a.time === b.time &&
    a.open === b.open &&
    a.close === b.close &&
    a.high === b.high &&
    a.low === b.low &&
    a.token === b.token &&
    a.period === b.period &&
    a.tokenVolume === b.tokenVolume &&
    a.nativeVolume === b.nativeVolume &&
    a.lastBlock === b.lastBlock
  );
};

export const isSwapEqual = (a: SwapData, b: SwapData): boolean => {
  if (!a || !b) return false;
  return (
    a.id === b.id &&
    a.amountNativeSwapped === b.amountNativeSwapped &&
    a.amountTokenSwapped === b.amountTokenSwapped &&
    a.amountUSDSwapped === b.amountUSDSwapped &&
    a.blockNumber === b.blockNumber &&
    a.index === b.index &&
    a.price === b.price &&
    a.priceUSD === b.priceUSD &&
    a.sender === b.sender &&
    a.timestamp === b.timestamp &&
    a.token === b.token &&
    a.type === b.type
  );
};

// Helper function to validate Ethereum address
export const isValidAddress = (address: string) => {
  return isAddress(address);
};

// Helper function to validate metadata URI
export const isValidMetadataURI = (uri: string) => {
  const ipfsPattern = /^ipfs:\/\/[a-zA-Z0-9]{59}$/;
  return ipfsPattern.test(uri);
};

export const isValidURL = (url: string) => {
  // If the URL is empty, it's valid
  if (url === '') return true;

  // URL pattern that allows domains with or without www and protocol
  const urlPattern = /^(?:(?:https?:\/\/)?(?:www\.)?)?[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}(?:\/[^\s]*)?$/;

  return urlPattern.test(url);
};

// Helper function to validate social media URLs
// The URL can be empty, but if it's not, it must be a valid URL
export const isValidTwitterURL = (url: string) => {
  const regex = /^(?:https?:\/\/)?(?:www\.)?twitter\.com\/.+$/;
  return regex.test(url) || url === '';
};
export const isValidXURL = (url: string) => {
  const regex = /^(?:https?:\/\/)?(?:www\.)?x\.com\/.+$/;
  return regex.test(url) || url === '';
};
export const isValidTelegramURL = (url: string) => {
  const regex = /^(?:https?:\/\/)?(?:www\.)?t\.me\/.+$/;
  return regex.test(url) || url === '';
};
export const isValidDiscordURL = (url: string) => {
  const regex1 = /^(?:https?:\/\/)?(?:www\.)?discord\.gg\/.+$/;
  const regex2 = /^(?:https?:\/\/)?(?:www\.)?discord\.com\/.+$/;
  return regex1.test(url) || regex2.test(url) || url === '';
};

export const isValidEmail = (email: string) => {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(email);
};

export const dbSpecifier = (chainId: ChainId) => {
  switch (chainId) {
    case ChainId.BASE:
      return 'base';
    case ChainId.AVALANCHE:
      return 'avax';
    case ChainId.MAINNET:
      return 'eth';
    case ChainId.AVALANCHE_FUJI:
      return '';
    default:
      return 'avax';
  }
};

export const getEvmChainHex = (chainId: ChainId): EvmChain => {
  switch (chainId) {
    case ChainId.MAINNET:
      return EvmChain.ETHEREUM;
    case ChainId.AVALANCHE:
      return EvmChain.AVALANCHE;
    case ChainId.AVALANCHE_FUJI:
      return EvmChain.AVALANCHE_TESTNET;
    case ChainId.KIMBONET_TEST:
      return EvmChain.create('0x71C7'); // Use custom chain hex value if necessary
    case ChainId.SEPOLIA:
      return EvmChain.SEPOLIA;
    case ChainId.BASE:
      return EvmChain.BASE;
    default:
      throw new Error(`Unsupported chainId: ${chainId}`);
  }
};

/**
 * Checks the total size of an array of files and optionally validates it against a maximum allowed size.
 * @param files - Array of File objects to check.
 * @param maxSize - Optional maximum size in bytes for all files combined.
 * @returns An object containing the total size and a boolean indicating if the size exceeds the limit.
 */
export function checkTotalFileSize(files: File[], maxSizeMB?: number): { totalSize: number; exceedsLimit: boolean } {
  // Calculate the total size in bytes
  const totalSize = files.reduce((acc, file) => acc + file.size, 0);

  // Convert maxSizeMB from MB to bytes
  const maxSizeBytes = maxSizeMB !== undefined ? maxSizeMB * 1024 * 1024 : undefined;

  // Check if the total size exceeds the specified maxSizeBytes
  const exceedsLimit = maxSizeBytes !== undefined ? totalSize > maxSizeBytes : false;

  return { totalSize, exceedsLimit };
}

export const generateMarks = () => {
  const marks = [];

  // Add marks from 0.5 to 3 in steps of 0.5
  for (let i = 0; i <= 3; i += 0.5) {
    marks.push({ value: i, label: i.toString() });
  }

  // Add marks from 4 to 10 in steps of 1
  for (let i = 4; i <= 10; i += 1) {
    marks.push({ value: i, label: i % 1 === 0 ? i.toString() : '' }); // Only label multiples of 5
  }

  // Add marks from 15 to 100 in steps of 5
  for (let i = 15; i <= 100; i += 5) {
    marks.push({ value: i, label: i % 10 === 0 ? i.toString() : '' }); // Only label multiples of 10
  }

  return marks;
};
