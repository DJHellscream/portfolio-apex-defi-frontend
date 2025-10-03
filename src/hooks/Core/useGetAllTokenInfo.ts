import { useReadContracts, UseReadContractsReturnType } from 'wagmi';
import { bifkn314Abi } from '@/config/abi/index';
import { Address } from 'viem';
import { ChainId } from '@/config/chains';
import { useMemo } from 'react';
import { TokenInfo } from '@/config/types';
import { useRemoteTokenList } from './useRemoteTokenList';
import { ApexToken } from '@/components/TradeV2/types';

const useGetAllTokenInfo = (
  tokenAddresses: Address[],
  chainId: ChainId,
): [Record<Address, TokenInfo>, boolean, Error | null] => {
  // Fetch the remote token list
  const { tokenList: apexTokenList } = useRemoteTokenList();

  // Memoize contracts array
  const contracts = useMemo(
    () =>
      tokenAddresses?.flatMap((tokenAddress) => [
        { address: tokenAddress, abi: bifkn314Abi, chainId, functionName: 'name' },
        { address: tokenAddress, abi: bifkn314Abi, chainId, functionName: 'symbol' },
        { address: tokenAddress, abi: bifkn314Abi, chainId, functionName: 'totalSupply' },
        { address: tokenAddress, abi: bifkn314Abi, chainId, functionName: 'getReserves' },
        { address: tokenAddress, abi: bifkn314Abi, chainId, functionName: 'decimals' },
        { address: tokenAddress, abi: bifkn314Abi, chainId, functionName: 'metadataURI' },
      ]),
    [tokenAddresses, chainId],
  );

  const result: UseReadContractsReturnType = useReadContracts({
    contracts,
    query: {
      enabled: tokenAddresses?.length > 0,
    },
  });

  // Memoize the token info map
  const tokenInfoMap = useMemo(() => {
    if (!result.data) return {};

    const newTokenInfoMap: Record<Address, TokenInfo> = {};
    const contractsPerToken = 6;

    tokenAddresses.forEach((address, index) => {
      const startIdx = index * contractsPerToken;

      let symbol = result.data[startIdx + 1]?.result as string | undefined;
      let underlyingTokenAddress = undefined;

      // check the apex_token_list.json to see if the token is wrapped and get the underlying token symbol
      const tokenFromList = apexTokenList?.find(
        (token: ApexToken) => token.address.toLowerCase() === address.toLowerCase(),
      );
      if (tokenFromList && tokenFromList?.type === 'wrapped' && tokenFromList?.underlyingToken) {
        symbol = tokenFromList?.underlyingToken.symbol;
        underlyingTokenAddress = tokenFromList?.underlyingToken.address;
      }

      newTokenInfoMap[address] = {
        name: result.data[startIdx + 0]?.result as string | undefined,
        symbol,
        underlyingTokenAddress,
        totalSupply: result.data[startIdx + 2]?.result as bigint | undefined,
        reserves: {
          nativeReserve: (result.data[startIdx + 3]?.result as [bigint, bigint])?.[0],
          tokenReserve: (result.data[startIdx + 3]?.result as [bigint, bigint])?.[1],
        },
        decimals: result.data[startIdx + 4]?.result as number | undefined,
        metadataURI: result.data[startIdx + 5]?.result as string | undefined,
      };
    });

    return newTokenInfoMap;
  }, [result.data, tokenAddresses, apexTokenList]);

  return [tokenInfoMap, result.isLoading, result.error];
};

export default useGetAllTokenInfo;
