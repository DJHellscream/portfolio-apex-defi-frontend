import { Address } from 'viem';
import { ChainId } from '../chains';
import { Dex, DexBase, DexSelection, DexSelectionBase } from '../types';

export const SUPABASE_ROW_LIMIT = 5000;

export const gitBookUrl = 'https://docs.apexdefi.xyz';
export const discordUrl = 'https://discord.gg/DUHvgCAtKy';
export const twitterUrl = 'https://twitter.com/apex314_defi';
export const telegramUrl = 'https://t.me/apexburst';
export const arenaUrl = 'https://arena.social/apex314_defi';

export const tradingFees = [
  {
    value: 0,
    label: '0%',
  },
  {
    value: 1,
    label: '1%',
  },
  {
    value: 2,
    label: '2%',
  },
  {
    value: 3,
    label: '3%',
  },
  {
    value: 4,
    label: '4%',
  },
  {
    value: 5,
    label: '5%',
  },
];

export const slippageMarks = [
  {
    value: 0.5,
    label: '0.5',
  },
  {
    value: 10,
    label: '10',
  },
  {
    value: 20,
    label: '20',
  },
  {
    value: 30,
    label: '30',
  },
  {
    value: 40,
    label: '40',
  },
  {
    value: 50,
    label: '50',
  },
  {
    value: 60,
    label: '60',
  },
  {
    value: 70,
    label: '70',
  },
  {
    value: 80,
    label: '80',
  },
  {
    value: 90,
    label: '90',
  },
  {
    value: 100,
    label: '100',
  },
];

export const removeLiquidityMarks = [
  { value: 0, label: '0%' },
  { value: 25, label: '25%' },
  { value: 50, label: '50%' },
  { value: 75, label: '75%' },
  { value: 100, label: '100%' },
];

export const CURVE_INDEXES = [1, 2, 3, 4];

export const curve1: number[] = [500, 500, 500, 500, 500];
export const curve2: number[] = [250, 500, 750, 1000, 1250];
export const curve3: number[] = [1250, 1000, 750, 500, 250];
export const curve4: number[] = [250, 500, 750, 500, 250];

export const defaultDexAllocations: DexSelection[] = [
  { dex: Dex.APEX, allocation: 40, isSelected: true, isReward: true, img: '/images/apex_logo_transparent_400x400.png' },
  { dex: Dex.JOE, allocation: 20, isSelected: true, isReward: false, img: '/images/lfj.webp' },
  { dex: Dex.PHARAOH, allocation: 20, isSelected: true, isReward: false, img: '/images/pharaohLogo.svg' },
  {
    dex: Dex.PANGOLIN,
    allocation: 20,
    isSelected: true,
    isReward: false,
    img: '/images/pangolin.svg',
  },
];

export const defaultDexAllocationsBase: DexSelectionBase[] = [
  {
    dex: DexBase.APEX,
    allocation: 34,
    isSelected: true,
    isReward: true,
    img: '/images/apex_logo_transparent_400x400.png',
  },
  { dex: DexBase.AERODROME, allocation: 33, isSelected: true, isReward: false, img: '/images/aerodrome.svg' },
  { dex: DexBase.UNISWAP, allocation: 33, isSelected: true, isReward: false, img: '/images/Uniswap_icon_pink.svg' },
];

export const allowedWallets = [
  '0x3b6ff039272C26207efD86044810e92F17540D46',
  '0x21d4b2347a26904a17c8e9956e8544f4ebD8dbbb',
  '0x78D4BC2aaaC565E7b96aB6607563a1403e508B49',
  '0x5568938Bf4188Bb868Dbf31614091062C4a44B1E',
  '0x6C31892384365FBd498a709C5b08C29603b74653',
  '0x531d00D3FE0535675B22bb51Db3aB1278567EA75',
  '0x395fAD634D6Ada5E00f2424D9deB3f8602943510',
];

type ExplorerConfigType = {
  EXPLORER_URL: Record<ChainId, string>;
};

export const EXPLORER_URLS: ExplorerConfigType = {
  EXPLORER_URL: {
    [ChainId.MAINNET]: 'https://etherscan.io/address/',
    [ChainId.AVALANCHE]: 'https://snowtrace.io/address/',
    [ChainId.AVALANCHE_FUJI]: 'https://testnet.snowtrace.io/address/',
    [ChainId.KIMBONET_TEST]: 'https://kimbonet.explorer.ash-test.center/address/',
    [ChainId.SEPOLIA]: 'https://sepolia.etherscan.io/address/',
    [ChainId.BASE]: 'https://basescan.org/address/',
  },
};

export const EXPLORER_URLS_TX: ExplorerConfigType = {
  EXPLORER_URL: {
    [ChainId.MAINNET]: 'https://etherscan.io/tx/',
    [ChainId.AVALANCHE]: 'https://snowtrace.io/tx/',
    [ChainId.AVALANCHE_FUJI]: 'https://testnet.snowtrace.io/tx/',
    [ChainId.KIMBONET_TEST]: 'https://kimbonet.explorer.ash-test.center/tx/',
    [ChainId.SEPOLIA]: 'https://sepolia.etherscan.io/tx/',
    [ChainId.BASE]: 'https://basescan.org/tx/',
  },
};

type NativeTokenConfigType = {
  SYMBOL: Record<ChainId, string>;
};

export const NATIVE_TOKENS: NativeTokenConfigType = {
  SYMBOL: {
    [ChainId.MAINNET]: 'ETH',
    [ChainId.AVALANCHE]: 'AVAX',
    [ChainId.AVALANCHE_FUJI]: 'AVAX',
    [ChainId.KIMBONET_TEST]: 'KIMBO',
    [ChainId.SEPOLIA]: 'ETH',
    [ChainId.BASE]: 'ETH',
  },
};

type BlackListConfigType = {
  ADDRESSES: Record<ChainId, Address[]>;
};

export const BLACKLIST: BlackListConfigType = {
  ADDRESSES: {
    [ChainId.MAINNET]: [],
    [ChainId.BASE]: [],
    [ChainId.AVALANCHE]: [
      '0x1A846c0FcE81C1Fa6d86f5b864Ae0B2bc6059273',
      '0xe81A9A5A369C340B879f72cD6775Bc2376C90DF8',
      '0xc5A431B35eF7f485328cd19250e6956d8cEf5683',
      '0x9e992B7eE1B5B074EB2642BEC42dFbF64f3A8a9e', // agKIMBO
      '0x4e63AFb0A6A35e8E7549F4d2281E8deC22d26fAC', // aHEFE oopsy by tlentz
      '0x71E1f20fB83e787D05eBB0aAB9674ecF0f28B407', // oopsy by AMI
      '0x8ac1cD74A2d9b3Db244b162a1F30fBC7E08ed7Bf', // oopsy by AMI number 2
      '0xa99D995BB131da21D10d757Fe015bBc6E851E0Bb', // oopsy by BONKE
      '0x1849426872eD67E7e5056B157899e9aE5a86C251', // oopsy by HICKORY
      '0x381f7fA5d842731F8416F956c3fb8FF3D6b197dA', // oopsy by TECH
      '0x3083b20FF79aA760777Ff6883438B0Dc5e0dAB60', // oopsy by TECH number 2
      '0xeD612BF18726E86e74FA6Cb6c31A2967390Fda9a', // oopsy by FERRET
      '0x81ADFE3cED40e8C8820f9A641Dd84e6DAB2522b5', // Duplicate "BONKFX" by coqDaddyS
      '0xB5cebd2a83311a3C910dbF25DdE118385EB39254', // oopsy by BIFKN!!
      '0x1Df39bA9b802A96E46ac10C477f80C476B72a163', // Fake VIBES
    ],
    [ChainId.AVALANCHE_FUJI]: [
      '0x43a9DFE879089171471d87dC19D1fB76DA3766f7',
      '0xC98105BC275c37D71c48e9323a8327Eca280b74e',
    ],
    [ChainId.KIMBONET_TEST]: [],
    [ChainId.SEPOLIA]: [],
  },
};

export const APEX_EXPLOIT_LIST: Address[] = [
  '0x4Ab51BA72b941EeD0D0ec4b1C1bE5b2cb7404D80',
  '0x18E0155C8Dbd145bd8ebd32BC4CCCdd2Fa25A649',
  '0x4a88767D7Fd1f42D9992Fad9499345B9752e6138',
  '0xeb3dFdc417196957ead466F103336D02E96A8734',
  '0x9a25d82D48766f72AbeF1Ebb3F3225c05aF70736',
  '0x5fACC8c76896e1958B2EFDb903Fb12505Fa26461',
  '0x2aAaD91c486488Ac0e59777f6800305037974761',
  '0x9Fa9B0ffF6AAedf635b9a52e0Cc4661eff92C15e',
  '0x4DF08C8f17fB7BC1261CD308b049DfCe59F5dC9a',
  '0x65FCc099643919184946E844cA484F6988E053f0',
  '0x19b7Cc0AF65Bd5557c24307e326eD4dFB07f4fed',
  '0x463A7e39898c7c8aa893D62fA27da5057AC75E9a',
  '0xCeC0B52994b739DEdC0d87Be5a820Fa4940442bD',
  '0xbE2Ff43bd8cB2454F40CBCF611fdDb3dAbFc545b',
  '0x2E3aC2E6BcfCfB120D3Defa69Bbf57025be536FB',
  '0x1fF575d0f6600B8B64e3D8e03D379960DB914D2F',
  '0x04302672Bdb4F7b90d99e0F6Ea932EF5aD3B4416',
  '0x490bf7Bac47C7a9Fe0a1F9EB543e44e32B02e3EB',
  '0x5B5913EeC2031c9D8383e3afCfd269217E481ce1',
  '0x772Ebf2767407B6d94D7bC0F0941E28EcF308CDc',
  '0xdA5d3f44652C6671748ba66EfAFB8BA18DB00947',
  '0xBf835b8c4543DAeE8BB3BDb54ce1AF8bCEAe176D',
  '0x694207A9f708355Ee3119F11E55bc5c0B1845Ba2',
];

export const DEAD_ADDRESS: Address = '0x000000000000000000000000000000000000dEaD';
export const BURN_ADDRESS: Address = '0x0000000000000000000000000000000000000000';
export const bifkn_VESTING_ADDRESS: Address = '0x49424f026731Af05A7a5ECC25901D0D9841d5586';
export const MyBad_VESTING_ADDRESS: Address = '0x5D7dCc7037F38E71d2e995cF15F35D02c0A666Fd';
export const burstChainList = [ChainId.AVALANCHE_FUJI, ChainId.AVALANCHE, ChainId.BASE];
export const premierChainList = [ChainId.AVALANCHE_FUJI, ChainId.AVALANCHE];
export const dexSelectableChainList = [ChainId.AVALANCHE_FUJI, ChainId.AVALANCHE, ChainId.BASE];

type PhaseDuration = {
  hasWhitelist: boolean;
  whitelistDuration: number;
  hasXAPEX: boolean;
  xAPEXDuration: number;
  hasPublic: boolean;
};

/**
 * A mapping of Ethereum contract addresses to their respective phase duration configurations.
 *
 * Each key is an `Address` (Ethereum address as a string), and the value is a `PhaseDuration` object
 * that defines the configuration for the premier phase of a specific contract.
 *
 * Structure of `PhaseDuration`:
 * - `hasWhitelist`: Indicates if the contract has a whitelist phase (`true` if present, `false` otherwise).
 * - `whitelistDuration`: Duration of the whitelist phase in days. Should be `0` if `hasWhitelist` is `false`.
 * - `hasXAPEX`: Indicates if the contract has an xAPEX phase (`true` if present, `false` otherwise).
 * - `xAPEXDuration`: Duration of the xAPEX phase in days. Should be `0` if `hasXAPEX` is `false`.
 *
 * Example:
 * ```
 * {
 *   '0x...': {
 *     hasWhitelist: true,
 *     whitelistDuration: 2, // 2 days
 *     hasXAPEX: false,
 *     xAPEXDuration: 0
 *   }
 * }
 * ```
 */
export const PREMIER_PHASE_DURATION: Record<Address, PhaseDuration> = {
  // BENSI
  '0x74c165B7D0521117A53d14d618B0AF5fde0A7e9a': {
    hasWhitelist: true,
    whitelistDuration: 1,
    hasXAPEX: false,
    xAPEXDuration: 0,
    hasPublic: true,
  },
  '0x8E98748a64B6DcD2336efC85c0fa961e590ae7E6': {
    hasWhitelist: false,
    whitelistDuration: 0,
    hasXAPEX: false,
    xAPEXDuration: 0,
    hasPublic: true,
  },
  // STABLE JACK ROUND 1
  '0xE24bcb837aCe0d768B8E240B4cB9ef61B914cd57': {
    hasWhitelist: false,
    whitelistDuration: 0,
    hasXAPEX: false,
    xAPEXDuration: 0,
    hasPublic: true,
  },
  // STABLE JACK ROUND 2
  '0xaEBf0f273dCCd62d41D634A09C824986072a10e7': {
    hasWhitelist: false,
    whitelistDuration: 0,
    hasXAPEX: false,
    xAPEXDuration: 0,
    hasPublic: true,
  },
  // TESTNET PREMIER
  '0x9E5350b92D4a0044908336811Ddb33F4b4486A0E': {
    hasWhitelist: true,
    whitelistDuration: 5,
    hasXAPEX: false,
    xAPEXDuration: 0,
    hasPublic: false,
  },
  // Paradise Tycoon Round 1
  '0x17D02E28A09e1B4a0B105cBE2A8133bA2DD34025': {
    hasWhitelist: true,
    whitelistDuration: 3,
    hasXAPEX: false,
    xAPEXDuration: 0,
    hasPublic: false,
  },
};
