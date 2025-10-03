import React, { FunctionComponent, useState, useEffect, useMemo, MouseEvent } from 'react';
import { Box, Card, IconButton } from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import SwapVertIcon from '@mui/icons-material/SwapVert';
import TokenInputField from './TokenInputField';
import TokenSelectionModal from './TokenSelectionModalV2';
import { ApexToken, ApexWrappedToken, isWrappedToken } from './types';
import CustomTransactionButton from '../Custom/CustomTransactionButton';
import { client } from '@/client';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { ThirdwebTransactionData } from '@/config/types';
import { useTokenList } from '@/providers/hooks/useTokenList';
import ADDRESSES from '@/config/constants/contracts';
import { ChainId } from '@/config/chains';
import { bifkn314RouterV2Abi } from '@/config/abi';
import { getCurrentTimestampPlusSomeMinutes } from '@/functions/timestamp';
import { Address, parseUnits } from 'viem';
import CustomApproveButton from '../Custom/CustomApproveButton';
import useGetAllowance from '@/hooks/Core/useGetAllowance';
import SwapInfoBox from './SwapInfoBox';
import CustomButton from './CustomButton';
import SwapSettingsPopover from './SwapSettingsPopover';
import WrapUnwrapActions from './WrapUnwrapActions';
import { BridgeWidget } from 'thirdweb/react';
import { avalanche } from 'thirdweb/chains';

interface SwapV2Props {
  hideSwapButton?: boolean;
  initialTokenAddress?: Address;
  lockedTokenAddress?: Address;
  onTokenChange?: (tokenAddress: Address) => void;
}

// Helper function to get the appropriate token information based on type
const getTokenInfo = (token: ApexToken | null) => {
  if (!token) return { address: undefined, symbol: '', decimals: 18 };

  // For wrapped tokens if the selected version is erc20, use the underlying token properties
  if (isWrappedToken(token) && token.selectedVersion === 'erc20' && token.underlyingToken) {
    return {
      address: token.underlyingToken.address as Address,
      symbol: token.underlyingToken.symbol,
      decimals: token.underlyingToken.decimals,
    };
  }

  // Otherwise, use the token's own properties as it's either native or selected version is wrapped
  return {
    address: token.address as Address,
    symbol: token.symbol,
    decimals: token.decimals,
  };
};

const SwapV2: FunctionComponent<SwapV2Props> = ({
  hideSwapButton = false,
  initialTokenAddress,
  lockedTokenAddress,
  onTokenChange,
}) => {
  const account = useActiveWalletContext();
  const activeChainId = account.chainId as ChainId;
  const bifkn314RouterV2Address = ADDRESSES.ROUTER_V2_ADDRESS[activeChainId];
  const wNATIVE = ADDRESSES.WNATIVE_ADDRESS[activeChainId] as Address;

  // Token state
  const [inputToken, setInputToken] = useState<ApexToken | null>(null);
  const [outputToken, setOutputToken] = useState<ApexToken | null>(null);

  // Amount state
  const [inputAmount, setInputAmount] = useState<string>('');
  const [outputAmount, setOutputAmount] = useState<string>('');

  // UI state
  const [tokenSelectionType, setTokenSelectionType] = useState<'input' | 'output'>('input');
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  const { tokens, refreshBalances } = useTokenList();

  // New state for settings
  const [slippage, setSlippage] = useState<number>(0.5); // Default 1%
  const [deadline, setDeadline] = useState<number>(30); // Default 30 minutes
  const [customSlippage, setCustomSlippage] = useState<string>(''); // For custom slippage input

  // Popover state
  const [settingsAnchorEl, setSettingsAnchorEl] = useState<HTMLButtonElement | null>(null);
  const isSettingsOpen = Boolean(settingsAnchorEl);

  // Locked mode tracking
  const isLockedMode = !!lockedTokenAddress;
  const [lockedPosition, setLockedPosition] = useState<'input' | 'output'>('input');

  // Add mode state
  const [mode, setMode] = useState<'swap' | 'bridge'>('swap');

  // Open settings popover
  const handleSettingsClick = (event: MouseEvent<HTMLButtonElement>) => {
    setSettingsAnchorEl(event.currentTarget);
  };

  // Handle bridge click - switch to bridge mode
  const handleBridgeClick = () => {
    setMode('bridge');
  };

  // Handle swap click - switch to swap mode
  const handleSwapClick = () => {
    setMode('swap');
  };

  // Close settings popover
  const handleSettingsClose = () => {
    setSettingsAnchorEl(null);
  };

  // Handle slippage change from preset buttons
  const handleSlippageChange = (value: number) => {
    setSlippage(value);
    setCustomSlippage(''); // Clear custom input when selecting a preset
  };

  // Handle custom slippage input
  const handleCustomSlippageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const value = event.target.value;
    // Only allow numbers and decimals
    if (value === '' || /^\d*\.?\d*$/.test(value)) {
      setCustomSlippage(value);
      const numValue = parseFloat(value);
      if (!isNaN(numValue) && numValue > 0) {
        setSlippage(numValue);
      }
    }
  };

  // Handle deadline change
  const handleDeadlineChange = (event: Event, newValue: number | number[]) => {
    setDeadline(newValue as number);
  };

  // Get input token info
  const inputTokenInfo = useMemo(() => getTokenInfo(inputToken), [inputToken, inputToken?.selectedVersion]);
  const outputTokenInfo = useMemo(() => getTokenInfo(outputToken), [outputToken, outputToken?.selectedVersion]);

  // Parse input amount for allowance check
  const parsedInputAmount = useMemo(() => {
    if (!inputToken || !inputAmount || inputAmount === '0') return 0n;
    try {
      return parseUnits(inputAmount, inputTokenInfo.decimals);
    } catch (error) {
      console.error('Error parsing input amount:', error);
      return 0n;
    }
  }, [inputToken, inputAmount, inputTokenInfo.decimals]);

  // Check allowance using the hook - only if we're not dealing with native token
  const isNativeToken = inputTokenInfo.address === wNATIVE;
  const [allowance, isLoadingAllowance] = useGetAllowance(inputTokenInfo.address as Address, bifkn314RouterV2Address);

  useEffect(() => {
    if (inputToken) {
      const token = tokens.find((t) => t.address === inputToken.address);
      if (token) {
        // Preserve the selectedVersion when updating the token
        const updatedInputToken = {
          ...token,
          selectedVersion: inputToken.selectedVersion || token.selectedVersion,
        };
        setInputToken(updatedInputToken);
      } else {
        setInputToken(null); // Reset input token if not found
      }
    }

    if (outputToken) {
      const token = tokens.find((t) => t.address === outputToken.address);
      if (token) {
        // Preserve the selectedVersion when updating the token
        const updatedOutputToken = {
          ...token,
          selectedVersion: outputToken.selectedVersion || token.selectedVersion,
        };
        setOutputToken(updatedOutputToken);
      } else {
        setOutputToken(null); // Reset output token if not found
      }
    }
  }, [tokens]);

  // Initialize with tokens based on props
  useEffect(() => {
    if (!isLockedMode || tokens.length === 0) return;

    // Find tokens in our list
    const lockedToken = tokens.find((t) => t.address.toLowerCase() === lockedTokenAddress?.toLowerCase());
    const initialToken = initialTokenAddress
      ? tokens.find((t) => {
          if (isWrappedToken(t) && t.underlyingToken?.address.toLowerCase() === initialTokenAddress?.toLowerCase()) {
            t.selectedVersion = 'erc20';
            return true;
          }
          if (t.address.toLowerCase() === initialTokenAddress?.toLowerCase()) {
            t.selectedVersion = 'wrapped';
            return true;
          }
          return false;
        })
      : null;

    if (lockedToken) {
      if (lockedPosition === 'input') {
        setInputToken(lockedToken);
        if (initialToken && initialToken.address !== lockedToken.address) {
          setOutputToken(initialToken);
        }
      } else {
        setOutputToken(lockedToken);
        if (initialToken && initialToken.address !== lockedToken.address) {
          setInputToken(initialToken);
        }
      }
    }
  }, [lockedTokenAddress, initialTokenAddress, tokens, isLockedMode]);

  // Notify parent when non-locked token changes
  useEffect(() => {
    if (!isLockedMode || !onTokenChange) return;

    const nonLockedToken = lockedPosition === 'input' ? outputToken : inputToken;
    if (nonLockedToken && nonLockedToken.address) {
      onTokenChange(nonLockedToken.address as Address);
    }
  }, [inputToken, outputToken, lockedPosition, isLockedMode, onTokenChange]);

  // Set default tokens to AVAX (input) and APEX (output) if not locked/initial
  useEffect(() => {
    if (tokens.length === 0 || isLockedMode || inputToken || outputToken || lockedTokenAddress || initialTokenAddress) {
      return;
    }

    // Find AVAX and APEX tokens by symbol (case-insensitive)
    const avaxToken = tokens.find((t) => t.symbol?.toLowerCase() === 'avax');
    const apexToken = tokens.find((t) => t.symbol?.toLowerCase() === 'apex');

    if (avaxToken && apexToken) {
      setInputToken(avaxToken);
      setOutputToken(apexToken);
    }
  }, [tokens, isLockedMode, inputToken, outputToken, lockedTokenAddress, initialTokenAddress]);

  // Determine if approval is needed
  const needsApproval = useMemo(() => {
    // Native tokens don't need approval
    if (isNativeToken) return false;

    // If we're still loading allowance or missing data, we can't determine
    if (isLoadingAllowance || allowance === undefined || !parsedInputAmount) return false;

    // Only show approval if we have both tokens selected and an amount entered
    if (!inputToken || !outputToken || !inputAmount) return false;

    // Check if allowance is less than the amount the user wants to swap
    return allowance < parsedInputAmount;
  }, [isNativeToken, allowance, parsedInputAmount, isLoadingAllowance, inputToken, outputToken, inputAmount]);

  // Handle token selection from modal
  const handleTokenSelect = (token: ApexToken) => {
    // Always preserve the selectedVersion or default to erc20 for wrapped tokens
    const selected = isWrappedToken(token) ? { ...token, selectedVersion: token.selectedVersion || 'erc20' } : token;

    const otherToken = tokenSelectionType === 'input' ? outputToken : inputToken;

    // For locked mode, prevent selecting the locked token
    if (isLockedMode) {
      if (lockedPosition === 'input' && tokenSelectionType === 'input') {
        setIsModalOpen(false);
        return;
      }
      if (lockedPosition === 'output' && tokenSelectionType === 'output') {
        setIsModalOpen(false);
        return;
      }
    }

    // If no other token is selected, just set the token
    if (!otherToken) {
      if (tokenSelectionType === 'input') {
        setInputToken(selected);
        setOutputAmount('');
      } else {
        setOutputToken(selected);
      }
      setIsModalOpen(false);
      return;
    }

    // Compare by base address (token.address) and selectedVersion
    const isSameTokenAndVersion =
      selected.address === otherToken.address &&
      (selected.selectedVersion ?? 'wrapped') === (otherToken.selectedVersion ?? 'wrapped');

    if (isSameTokenAndVersion) {
      switchTokens(); // Swap tokens if they are the same
    } else {
      if (tokenSelectionType === 'input') {
        setInputToken(selected);
        setOutputAmount('');
      } else {
        setOutputToken(selected);
      }
    }

    setIsModalOpen(false);
  };

  const hasSufficientBalance = useMemo(() => {
    if (!inputToken || !inputAmount) return true; // No validation needed yet

    try {
      const inputAmountBigInt = parseUnits(inputAmount, inputTokenInfo.decimals);

      // Determine the balance based on the selected version
      const balance =
        isWrappedToken(inputToken) && inputToken.selectedVersion === 'erc20'
          ? inputToken.underlyingToken?.balance
          : inputToken.balance;

      // Use optional chaining in case balance is undefined
      return balance ? inputAmountBigInt <= balance : false;
    } catch (error) {
      console.error('Error comparing input amount with balance:', error);
      return false;
    }
  }, [inputToken, inputAmount, inputTokenInfo.decimals, inputToken?.selectedVersion]);

  // Open token selector dialog
  const openTokenSelector = (type: 'input' | 'output') => {
    // In locked mode, prevent opening selector for locked position
    if (isLockedMode && type === lockedPosition) {
      return;
    }

    setTokenSelectionType(type);
    setIsModalOpen(true);
  };

  // Swap token positions
  const switchTokens = () => {
    // For locked mode, update locked position
    if (isLockedMode) {
      setLockedPosition(lockedPosition === 'input' ? 'output' : 'input');
    }

    // Swap tokens
    setInputToken(outputToken);
    setOutputToken(inputToken);
    setInputAmount(outputAmount);
    setOutputAmount(inputAmount);
  };

  // Handle input amount changes
  const handleInputAmountChange = (amount: string) => {
    setInputAmount(amount);
  };

  // Handle output amount changes
  const handleOutputAmountChange = (amount: string) => {
    setOutputAmount(amount);
  };

  // Determine if the swap button should be enabled
  const isSwapReady = !!(
    inputToken &&
    outputToken &&
    inputAmount &&
    outputAmount &&
    outputAmount !== '0' &&
    !needsApproval &&
    hasSufficientBalance
  );

  // Get appropriate text for the swap button
  const getButtonText = () => {
    if (!inputToken || !outputToken) return 'Select tokens';
    if (!hasSufficientBalance) return `Not enough ${inputTokenInfo.symbol}`;
    // Check for empty or zero input amounts
    if (!inputAmount || inputAmount === '0' || inputAmount === '0.') return 'Enter an amount';

    if (!outputAmount) return 'Calculating...';
    if (outputAmount === '0') return 'Insufficient liquidity';
    if (needsApproval) return 'Approve token first';

    return 'Swap';
  };

  const refreshData = async () => {
    // Clear amounts but preserve tokens and their selected versions
    setInputAmount('');
    setOutputAmount('');

    // Refresh balances from the token list provider
    refreshBalances();
  };

  const getSwapTransactionDataV2 = (): ThirdwebTransactionData => {
    if (!account || !account.address) return {} as ThirdwebTransactionData;

    // Use the correct addresses based on token type
    const toNative = outputTokenInfo.address === wNATIVE;
    const fromNative = inputTokenInfo.address === wNATIVE;

    const amount = parseUnits(inputAmount, inputTokenInfo.decimals);
    const minOutAsString = ((Number(outputAmount) * (100 - slippage)) / 100).toFixed(18);
    const minimumAmountOut = parseUnits(minOutAsString, outputTokenInfo.decimals);
    const deadlineTimestamp = BigInt(getCurrentTimestampPlusSomeMinutes(deadline));
    const inputTokenAddress = inputTokenInfo.address as Address;
    const outputTokenAddress = outputTokenInfo.address as Address;

    // Use the correct addresses in the path
    const path = toNative
      ? [inputTokenAddress, wNATIVE]
      : fromNative
        ? [wNATIVE, outputTokenAddress]
        : [inputTokenAddress, outputTokenAddress];

    const method = toNative
      ? 'swapExactTokensForAVAX'
      : fromNative
        ? 'swapExactAVAXForTokens'
        : 'swapExactTokensForTokens';

    const params = fromNative
      ? [minimumAmountOut, path, account.address, deadlineTimestamp]
      : [amount, minimumAmountOut, path, account.address, deadlineTimestamp];

    return {
      address: bifkn314RouterV2Address,
      abi: bifkn314RouterV2Abi,
      chain: account.chain,
      method,
      params,
      value: fromNative ? amount : undefined,
      preparingMessage: 'Preparing swap transaction...',
      pendingMessage: 'Swapping tokens...',
      successMessage: 'Swapped tokens successfully!',
    };
  };

  // Helper to detect wrap/unwrap scenario
  const isWrapUnwrap =
    inputToken &&
    outputToken &&
    inputToken.address === outputToken.address &&
    inputToken.selectedVersion !== outputToken.selectedVersion;

  return (
    <Box sx={{ maxWidth: !hideSwapButton ? 518 : '100%', mx: 'auto' }}>
      {/* Navigation Buttons - only show when not hiding */}
      {!hideSwapButton && (
        <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <CustomButton selected={mode === 'swap'} onClick={handleSwapClick}>
              Swap
            </CustomButton>
            <CustomButton selected={mode === 'bridge'} onClick={handleBridgeClick}>
              Bridge
            </CustomButton>
          </Box>
          <CustomButton onClick={handleSettingsClick} startIcon={<SettingsIcon />}>
            Settings
          </CustomButton>
        </Box>
      )}

      {/* Conditionally render based on mode */}
      {mode === 'bridge' ? (
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          <BridgeWidget
            client={client}
            buy={{
              amount: '1',
              chainId: avalanche.id,
            }}
            swap={{
              prefill: {
                buyToken: {
                  chainId: avalanche.id,
                  tokenAddress: ADDRESSES.APEX_ADDRESS[avalanche.id as ChainId],
                },
                sellToken: {
                  chainId: avalanche.id,
                },
              },
            }}
          />
          {/* <SwapWidget
            client={client}
            prefill={{
              buyToken: {
                chainId: avalanche.id,
                tokenAddress: ADDRESSES.APEX_ADDRESS[avalanche.id as ChainId],
              },
              sellToken: {
                chainId: avalanche.id,
              },
            }}
            style={{
              background: 'rgba(31, 41, 55, 0.4)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              boxShadow: '0 2px 8px black',
              borderRadius: '12px',
              padding: 2,
              color: '#FFF',
              width: '100%',
              minWidth: 300,
            }}
          /> */}
        </Box>
      ) : (
        /* Main Swap Card */
        <Card sx={{ width: '100%', padding: 2 }}>
          {/* Settings Icon in Card when hideSwapButton is true */}
          {hideSwapButton && (
            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <IconButton onClick={handleSettingsClick} size="small">
                <SettingsIcon />
              </IconButton>
            </Box>
          )}

          {/* Input Section */}
          <TokenInputField
            label="From"
            token={inputToken}
            amount={inputAmount}
            onAmountChange={handleInputAmountChange}
            onSelectToken={() => openTokenSelector('input')}
          />

          {/* Swap Direction Button with Dividers */}
          <Box sx={{ display: 'flex', alignItems: 'center', my: 1 }}>
            <Box sx={{ flex: 1, height: '1px', backgroundColor: 'divider' }} />
            <IconButton onClick={switchTokens} sx={{ mx: 1 }}>
              <SwapVertIcon />
            </IconButton>
            <Box sx={{ flex: 1, height: '1px', backgroundColor: 'divider' }} />
          </Box>

          {/* Output Section */}
          <TokenInputField
            label="To"
            token={outputToken}
            amount={outputAmount}
            onAmountChange={handleOutputAmountChange}
            onSelectToken={() => openTokenSelector('output')}
            inputToken={inputToken} // Pass the input token for calculation
            inputAmount={inputAmount} // Pass the input amount for calculation
            isOutput={true}
            disabled={true}
          />

          {/* Swap Info Box */}
          <SwapInfoBox
            inputToken={inputToken}
            outputToken={outputToken}
            inputAmount={inputAmount}
            outputAmount={outputAmount}
            slippagePercentage={slippage} // Use the state value
          />

          {/* Wrap/Unwrap Actions or Approve/Swap Buttons */}
          {isWrapUnwrap ? (
            <WrapUnwrapActions
              inputToken={inputToken as ApexWrappedToken}
              outputToken={outputToken as ApexWrappedToken}
              inputAmount={inputAmount}
              onConfirmed={refreshData}
            />
          ) : (
            <>
              {needsApproval && (
                <CustomApproveButton
                  tokenAddress={inputTokenInfo.address as Address}
                  tokenSymbol={inputTokenInfo.symbol}
                  tokenDecimals={inputTokenInfo.decimals}
                  contractAddress={bifkn314RouterV2Address}
                  amount={inputAmount}
                />
              )}
              <CustomTransactionButton
                style={{ marginTop: needsApproval ? '9px' : '18px' }}
                client={client}
                getTransactionData={getSwapTransactionDataV2}
                buttonLabel={getButtonText()}
                disabled={!isSwapReady || !account.isConnected}
                onTransactionConfirmed={refreshData}
              />
            </>
          )}
        </Card>
      )}

      {/* Settings Popover as a separate component - show only in swap mode */}
      {mode === 'swap' && (
        <SwapSettingsPopover
          open={isSettingsOpen}
          anchorEl={settingsAnchorEl}
          onClose={handleSettingsClose}
          slippage={slippage}
          deadline={deadline}
          customSlippage={customSlippage}
          onSlippageChange={handleSlippageChange}
          onCustomSlippageChange={handleCustomSlippageChange}
          onDeadlineChange={handleDeadlineChange}
        />
      )}

      {/* Token Selection Modal - show only in swap mode */}
      {mode === 'swap' && isModalOpen && (
        <TokenSelectionModal open={isModalOpen} onClose={() => setIsModalOpen(false)} onSelect={handleTokenSelect} />
      )}
    </Box>
  );
};

export default SwapV2;
