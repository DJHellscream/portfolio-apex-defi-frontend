import { FunctionComponent, useMemo } from 'react';
import CustomApproveButton from '../Custom/CustomApproveButton';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { Address, parseUnits } from 'viem';
import { ApexWrappedToken, isWrappedToken } from './types';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { bifkn314WrapperAbi } from '@/config/abi';
import { client } from '@/client';
import { ThirdwebTransactionData } from '@/config/types';
import useGetAllowance from '@/hooks/Core/useGetAllowance';

interface Props {
  inputToken: ApexWrappedToken;
  outputToken: ApexWrappedToken;
  inputAmount: string;
  onConfirmed: () => void;
}

const WrapUnwrapActions: FunctionComponent<Props> = ({ inputToken, outputToken, inputAmount, onConfirmed }) => {
  const account = useActiveWalletContext();
  // Always use the ERC314 address for the hook
  const wrapperAddress = inputToken.wrapperAddress;
  // Determine wrap or unwrap
  const isWrap = isWrappedToken(outputToken) && outputToken.selectedVersion === 'wrapped';

  // Determine which token needs to be approved for the wrapper contract.
  // - If wrapping (ERC20 -> ERC314): approve the underlying ERC20 token for the wrapper contract.
  // - If unwrapping (ERC314 -> ERC20): approve the ERC314 token itself for the wrapper contract.
  // This logic ensures the correct token is approved based on the direction of the operation.
  const approveToken = isWrap
    ? isWrappedToken(inputToken) && inputToken.underlyingToken
      ? {
          address: inputToken.underlyingToken.address,
          symbol: inputToken.underlyingToken.symbol,
          decimals: inputToken.underlyingToken.decimals,
        }
      : { address: '', symbol: '', decimals: 18 }
    : {
        address: inputToken.address,
        symbol: inputToken.symbol,
        decimals: inputToken.decimals,
      };

  const [allowance, isLoadingAllowance] = useGetAllowance(approveToken.address as Address, wrapperAddress);

  const needsApproval = useMemo(() => {
    // If we're still loading allowance or missing data, we can't determine
    if (isLoadingAllowance || allowance === undefined || !inputAmount) return false;

    // Only show approval if we have both tokens selected and an amount entered
    if (!inputToken || !outputToken || !inputAmount) return false;

    // Check if allowance is less than the amount the user wants to swap
    return allowance < parseUnits(inputAmount, approveToken.decimals);
  }, [allowance, inputAmount, isLoadingAllowance, inputToken, outputToken]);

  // Transaction data
  const getTransactionData = (): ThirdwebTransactionData => {
    if (!inputAmount || !wrapperAddress) return {} as ThirdwebTransactionData;

    const amount = parseUnits(inputAmount, approveToken.decimals);
    return {
      address: wrapperAddress,
      abi: bifkn314WrapperAbi,
      chain: account.chain,
      method: isWrap ? 'wrap' : 'unwrap',
      params: [amount],
      preparingMessage: `Preparing ${isWrap ? 'wrap' : 'unwrap'} transaction...`,
      pendingMessage: `${isWrap ? 'Wrapping' : 'Unwrapping'} tokens...`,
      successMessage: `${isWrap ? 'Wrapped' : 'Unwrapped'} tokens successfully!`,
    };
  };

  return (
    <>
      {/* Approve Button */}
      {needsApproval && (
        <CustomApproveButton
          tokenAddress={approveToken.address as Address}
          tokenSymbol={approveToken.symbol}
          tokenDecimals={approveToken.decimals}
          contractAddress={wrapperAddress}
          amount={inputAmount}
        />
      )}
      {/* Action Button */}
      <CustomTransactionButton
        style={{ marginTop: needsApproval ? '9px' : '18px' }}
        client={client}
        getTransactionData={getTransactionData}
        buttonLabel={isWrap ? 'APEX-IT' : 'Unwrap'}
        disabled={!inputAmount || !wrapperAddress || needsApproval}
        onTransactionConfirmed={onConfirmed}
      />
    </>
  );
};

export default WrapUnwrapActions;
