//create an enum for ChainId
export enum ChainId {
  MAINNET = 1,
  // ROPSTEN = 3,
  // RINKEBY = 4,
  // GOERLI = 5,
  // KOVAN = 42,
  BASE = 8453,
  AVALANCHE = 43114,
  AVALANCHE_FUJI = 43113,
  KIMBONET_TEST = 28979,
  SEPOLIA = 11155111,
}

const testnetChainIds = [
  // ChainId.ROPSTEN,
  // ChainId.RINKEBY,
  // ChainId.GOERLI,
  // ChainId.KOVAN,
  ChainId.AVALANCHE_FUJI,
  ChainId.KIMBONET_TEST,
  ChainId.SEPOLIA,
];

export default testnetChainIds;
