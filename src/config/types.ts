import { Address } from 'viem';
import { styled, Box, Modal } from '@mui/material';
import { Chain } from 'thirdweb/chains';

export interface ThirdwebTransactionData {
  address: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  abi: any;
  chain: Chain;
  method: string;
  params: (string | number | bigint | boolean | (string | number | bigint | boolean)[])[];
  value?: bigint;
  preparingMessage?: string;
  successMessage?: string;
  pendingMessage?: string;
}

export type BasicTokenInfo = {
  name?: string;
  symbol?: string;
  decimals?: number;
  totalSupply?: bigint;
  tokenAddress?: Address;
};

export type TokenInfo = {
  name?: string;
  symbol?: string;
  underlyingTokenAddress?: Address;
  totalSupply?: bigint;
  reserves?: TokenReserves;
  decimals?: number;
  flashswapFeeRate?: bigint;
  metadataURI?: string;
  tradingEnabled?: boolean;
  maxWalletPercent?: bigint;
  maxWalletEnabled?: boolean;
  tradingFee?: bigint;
  owner?: Address;
  feeCollector?: Address;
  accruedNativeTradingFees?: bigint;
  accruedTokenTradingFees?: bigint;
  isInitialized?: boolean;
  liquidityToken?: Address;
} | null;

export interface TokenReserves {
  nativeReserve?: bigint;
  tokenReserve?: bigint;
}

export type Reserves = {
  nativeReserve: bigint;
  tokenReserve: bigint;
} | null;

export type PoolInfo = {
  poolId?: bigint;
  stakeToken?: Address;
  allocationPoints?: bigint;
  lastRewardTimestamp?: bigint;
  rewardTokenPerShare?: bigint;
  totalStaked?: bigint;
  bonusMultiplier?: bigint;
  apexPerSecond?: bigint;
  rewarder?: Address;
  userInfo?: UserInfo;
} | null;

export type DexAllocations = {
  dex?: bigint;
  isReward?: boolean;
  allocation?: bigint;
} | null;

export type BurstTokenInfo = {
  burstTokenAddress?: Address;
  creator?: Address;
  curveIndex?: number;
  currentIndex?: bigint;
  currentValue?: bigint;
  initialSupply?: bigint;
  hasLaunched?: boolean;
  launchTimestamp?: number;
  dexAllocations?: DexAllocations[];
} | null;

export type CurveDetails = {
  index: number;
  curveStyle?: number;
  distribution: bigint[];
  binStepScaleFactor: bigint[];
  percentOfLP: bigint;
  avaxAtLaunch: bigint;
  basePrice: bigint;
} | null;

export type BinDetails = {
  binTokens: bigint[];
  binAvax: bigint[];
} | null;

export type PremierInfo = {
  premierAddress: Address;
  premierDetails?: PremierDetails;
  vestingDetails?: VestingDetails;
  whitelistPhaseDetails?: PhaseDetails;
  stakingPhaseDetails?: PhaseDetails;
  publicPhaseDetails?: PhaseDetails;
  participants?: Address[];
  moderator?: Address;
  phase?: PremierPhase;
  state?: PremierState;
  vestingInitialized?: boolean;
  calculatedState?: PremierCalculatedState;
};

export type PremierDetails = {
  token?: Address;
  name?: string;
  teamWallet?: Address;
  startTime?: bigint;
  duration?: bigint;
  tokenPriceInAvax?: bigint;
  amountOfTokensToSell?: bigint;
  totalAvaxRaised?: bigint;
  totalTokenSold?: bigint;
  oneTokenInWei?: bigint;
} | null;

export type VestingDetails = {
  totalDuration?: bigint;
  cliffDuration?: bigint;
  tgePercentage?: bigint;
  hasVesting?: boolean;
  cliffAccumulates?: boolean;
} | null;

export type PremierParticipant = {
  participant: Address;
  amountTokenBought: bigint;
  amountAvaxContributed: bigint;
  tokensReleased: bigint;
};

export interface PremierParameters {
  token: Address;
  name: string;
  teamWallet: Address;
  startTime: string;
  duration: string;
  tokenPriceInAvax: string;
  amountOfTokensToSell: string;
}

export interface PhaseDetails {
  minAvax: bigint;
  maxAvax: bigint;
}

export interface PhaseParameters {
  minAvax: string; // Minimum AVAX contribution required (for first purchase in the phase).
  maxAvax: string; // Maximum cumulative AVAX a user may contribute in this phase.
}

export interface VestingParameters {
  totalDuration: string;
  cliffDuration: string;
  tgePercentage: string;
  hasVesting: boolean;
  cliffAccumulates: boolean;
}

export interface VestingSchedule {
  start: bigint;
  cliffEnd: bigint;
  end: bigint;
}

export enum PremierPhase {
  Whitelist = 0,
  Staking = 1,
  Public = 2,
}

/**
 * Represents the calculated state of a Premier sale based on timing and contract state
 */
export enum PremierCalculatedState {
  /** Premier is not ready to be displayed (missing data or invalid state) */
  NotReadyForDisplay,
  /** Premier is approved and tokens deposited but start time has not been reached */
  Upcoming,
  /** Premier is actively accepting participants */
  Active,
  /** Premier has ended (duration elapsed or all tokens sold) */
  Complete,
}

/**
 * Represents the current state of a Premier sale in the smart contract
 */
export enum PremierState {
  /** Initial state before initialize() is called */
  Uninitialized,
  /** Contract is initialized but premier parameters not set */
  Initialized,
  /** Premier parameters are set but not ready for review */
  ParametersSet,
  /** Ready for review, waiting for admin approval */
  InReview,
  /** Admin approved, waiting for token deposit */
  Approved,
  /** Tokens deposited, waiting for sale to start */
  TokensDeposited,
  /** Sale is actively accepting participants */
  Active,
  /** Sale period has ended */
  Ended,
  /** Raised funds have been withdrawn */
  FundsWithdrawn,
  /** All operations completed */
  Completed,
}

// enum for DEX
export enum Dex {
  APEX = 0,
  JOE = 1,
  PHARAOH = 2,
  PANGOLIN = 3,
}

export enum DexBase {
  APEX = 0,
  AERODROME = 1,
  UNISWAP = 2,
}

export interface DexSelection {
  dex: Dex;
  allocation: number;
  isReward: boolean;
  isSelected: boolean;
  img?: string;
}

export interface DexSelectionBase {
  dex: DexBase;
  allocation: number;
  isReward: boolean;
  isSelected: boolean;
  img?: string;
}

export type BurstAnalytics = {
  burstTokenAnalytics?: BurstTokenAnalytics[];
  totalVolumeAnalytics?: BurstVolumeAnalytics;
  totalFeeAnalytics?: BurstFeeAnalytics;
  totalSwapCount?: number;
  totalSwapCountByDate?: { date: string; swapCount: number }[];
};

export type BurstTokenAnalytics = {
  burstTokenAddress?: Address;
  volumeAnalytics?: BurstVolumeAnalytics;
  feeAnalytics?: BurstFeeAnalytics;
  swapCountByDate?: { date: string; swapCount: number }[];
  swapCount?: number;
};

export type BurstVolumeAnalytics = {
  totalVolume?: bigint;
  totalVolumeUSD?: number;
  volumeByDate?: { date: string; volume: bigint }[];
  volumeByDateUSD?: { date: string; volume: number }[];
};

export type BurstFeeAnalytics = {
  totalFees?: bigint;
  totalFeesUSD?: number;
  feesByDate?: { date: string; fees: bigint }[];
  feesByDateUSD?: { date: string; fees: number }[];
};

export type PoolAnalytics = {
  poolId?: bigint;
  token?: Address;
  totalStaked?: bigint;
  isLP?: boolean;
  nativeReserve?: bigint;
  tokenReserve?: bigint;
  totalValueLockedUSD?: number;
};

export type TokenNameAndSymbol = {
  name?: string;
  symbol?: string;
  decimals?: number;
} | null;

export type UserInfo = {
  staked?: bigint;
} | null;

export type PendingRewards = {
  pendingApex: bigint;
  pendingBonus: bigint;
  bonusTokenAddress: Address;
  bonusTokenSymbol: string;
} | null;

export type DeployedTokenInfo = {
  name?: string;
  symbol?: string;
  totalSupply?: bigint;
  tokenAddress?: Address;
  lpAddress?: Address;
  deployer?: Address;
} | null;

export type DeployedTokenInfoWithLPBalance = {
  name?: string;
  symbol?: string;
  totalSupply?: bigint;
  tokenAddress?: Address;
  lpAddress?: Address;
  deployer?: Address;
  balance?: bigint;
} | null;

export type DeployedTokenInfoWithReserves = {
  name?: string;
  symbol?: string;
  totalSupply?: bigint;
  tokenAddress?: Address;
  lpAddress?: Address;
  deployer?: Address;
  reserves?: TokenReserves;
} | null;

export interface CandleData {
  id: string;
  chain_id: number;
  token: string;
  time: number;
  // AVAX prices
  open: string;
  close: string;
  high: string;
  low: string;
  // USD prices (ADD THESE)
  openUSD?: string;
  closeUSD?: string;
  highUSD?: string;
  lowUSD?: string;
  period: number;
  lastBlock: number;
  tokenVolume: string;
  nativeVolume: string;
  usdVolume?: string; // Add USD volume
  created_at?: string;
}

export interface SwapData {
  id: string;
  chain_id: number;
  amountNativeSwapped: string;
  amountTokenSwapped: string;
  amountUSDSwapped: string;
  blockNumber: number;
  index: number;
  price: string;
  priceUSD: string;
  sender: string;
  timestamp: number;
  token: string;
  type: string;
  created_at?: string;
}

export interface TokenData {
  id: string;
  name: string;
  candles: CandleData[];
}

export interface BurstSwapDetails {
  _id: string;
  token: Address;
  sender: Address;
  amount0In: bigint;
  amount0Out: bigint;
  amount1In: bigint;
  amount1Out: bigint;
  transactionHash: Address;
  timestamp: number;
  type: string;
  amountUSDSwapped?: number;
}

export interface BurstCommentDetails {
  _id: string;
  wallet: Address;
  token: Address;
  comment: string;
  timestamp: number;
}

export interface BurstTrendingDetails {
  tokenAddress: Address;
  totalVolume: bigint;
  swapCount: number;
}

export interface ApexVaultAPR {
  apr: number;
  vaultEntry: VaultEntry;
}

export interface VaultEntry {
  timestamp: number;
  totalAssets: number;
  totalSupply: number;
}

export interface ApexVaultRewards {
  totalRewardedApex: number;
  lastEntry: VaultEntry;
}

export type TokenInfoProps = {
  tokenAddress?: Address;
  chainId?: number;
};

export const InfoBox = styled(Box)(({ theme }) => ({
  border: `1px solid rgba(255, 255, 255, 0.1)`,
  borderRadius: theme.shape.borderRadius,
  padding: '3px 5px',
  textAlign: 'center',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  flex: 1,
}));

interface InfoBoxNoBorderProps {
  noPadding?: boolean;
}

export const InfoBoxNoBorder = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'noPadding',
})<InfoBoxNoBorderProps>(({ theme, noPadding }) => ({
  padding: noPadding ? 0 : '3px 5px',
  textAlign: 'center',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  flex: 1,
}));

export const ImageBox = styled(Box)(({ theme }) => ({
  border: `1px solid rgba(255, 255, 255, 0.1)`,
  borderRadius: theme.shape.borderRadius,
  padding: '5px 5px',
  textAlign: 'center',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  flex: 1,
}));

export const CommentBox = styled(Box)(({ theme }) => ({
  border: `1px solid rgba(255, 255, 255, 0.1)`,
  borderRadius: theme.shape.borderRadius,
  padding: '3px 5px',
  display: 'flex',
  flexDirection: 'column',
  flex: 1,
}));

export const CustomModal = styled(Modal)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backdrop: {
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  overflowY: 'auto',
}));

export const ModalContent = styled(Box)(({ theme }) => ({
  padding: theme.spacing(2),
  backgroundColor: theme.palette.background.paper,
  borderRadius: theme.shape.borderRadius,
  border: '1px solid #1565c0',
  width: '90%',
  maxWidth: '500px',
  flexDirection: 'column',
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  boxShadow: theme.shadows[24],
}));
