import { bifkn314Abi, traderJoeRouterAbi, uniswapV2RouterAbi } from '@/config/abi';
import { ChainId } from '@/config/chains';
import { NATIVE_TOKENS } from '@/config/constants/constants';
import ADDRESSES from '@/config/constants/contracts';
import { getCurrentTimestampPlusSomeMinutes } from '@/functions/timestamp';
import { numberToShortScale, toDisplay } from '@/functions/toDisplayValue';
import useEstimateTransactionGas from '@/hooks/Core/useEstimateTransactionGas';
import useGetPriceInUSD from '@/hooks/Core/useGetPriceInUSD';
import { InfoOutlined } from '@mui/icons-material';
import { ClickAwayListener, IconButton, Stack, Tooltip, Typography, useTheme } from '@mui/material';
import { useState } from 'react';
import { Address, formatEther, parseEther } from 'viem';
import { useChainId } from 'wagmi';

const GasFeeDifference = () => {
  const activeChainId: ChainId = useChainId();
  const [tooltipOpen, setTooltipOpen] = useState(false);
  const theme = useTheme();
  const secondaryColor = theme.palette.secondary.main;

  const handleTooltipOpen = () => {
    setTooltipOpen(true);
  };

  const handleTooltipClose = () => {
    setTooltipOpen(false);
  };

  const handleToolTip = () => {
    if (tooltipOpen) {
      handleTooltipClose();
    } else {
      handleTooltipOpen();
    }
  };

  const amount = parseEther('0.000001');
  const minAmountOut = parseEther('0');
  const deadline = BigInt(getCurrentTimestampPlusSomeMinutes(5));
  const isAvalanche = activeChainId === ChainId.AVALANCHE || activeChainId === ChainId.AVALANCHE_FUJI;
  const apexTokenAddress = () => {
    if (isAvalanche) return '0x4Afc7838167b77530278483c3d8c1fFe698a912E';
    if (activeChainId === ChainId.MAINNET) return '0xbe30395474Cde229Ac73dd4b71f86a700329b763';
    if (activeChainId === ChainId.BASE) return '0x304D2fe6DA744908029e0EaBca80C97eceB4F9eB';
  };

  const usdcAddress = () => {
    if (isAvalanche) return '0xB97EF9Ef8734C71904D8002F8b6Bc66Dd9c48a6E';
    if (activeChainId === ChainId.MAINNET) return '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48';
    if (activeChainId === ChainId.BASE) return '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913';
  };
  const toAddress = '0x317828cBE7AC8707743BaE02A2bAB8219AEa4573';

  const [priceUSD] = useGetPriceInUSD(true);

  const [gasApex, gasApexLoading, gasApexError] = useEstimateTransactionGas({
    chainId: activeChainId,
    contractAddress: apexTokenAddress() as Address,
    abi: bifkn314Abi,
    functionName: 'swapNativeToToken',
    args: [minAmountOut, deadline],
    value: amount,
  });

  const abi = isAvalanche ? traderJoeRouterAbi : uniswapV2RouterAbi;
  const functionName = isAvalanche ? 'swapExactAVAXForTokens' : 'swapExactETHForTokens';

  const [gasOther, gasOtherLoading, gasOtherError] = useEstimateTransactionGas({
    chainId: activeChainId,
    contractAddress: ADDRESSES.COMPARE_DEX_ADDRESS[activeChainId],
    abi: abi,
    functionName: functionName,
    args: [minAmountOut, [ADDRESSES.WNATIVE_ADDRESS[activeChainId], usdcAddress()], toAddress, deadline],
    value: amount,
  });

  const gasApexNumber = parseFloat(formatEther(gasApex ?? 0n));
  const gasOtherNumber = parseFloat(formatEther(gasOther ?? 0n));
  const priceUSDNumber = parseFloat(priceUSD);
  const gasApexInUsdc = numberToShortScale(gasApexNumber * priceUSDNumber);
  const gasOtherInUsdc = numberToShortScale(gasOtherNumber * priceUSDNumber);
  const percentage = numberToShortScale(((gasOtherNumber - gasApexNumber) / gasApexNumber) * 100);
  const percentCheaper = numberToShortScale(
    Math.round(gasApexNumber < gasOtherNumber ? 100 - (gasApexNumber / gasOtherNumber) * 100 : 0),
  );
  const chainSymbol = NATIVE_TOKENS.SYMBOL[activeChainId];
  const toolTipCheaper =
    'Apex: ' +
    toDisplay(gasApex ?? 0n, 6) +
    ' ' +
    chainSymbol +
    ', Other DEX: ' +
    toDisplay(gasOther ?? 0n, 6) +
    ' ' +
    chainSymbol;
  const toolTipExpensive = 'Apex: ' + gasApexInUsdc + ' USDC, Other DEX: ' + gasOtherInUsdc + ' USDC';

  return (
    <Stack direction={'column'} spacing={1}>
      <Stack direction={'row'} spacing={0.5} alignItems={'center'}>
        <Typography variant="body2" sx={{ textAlign: 'center', color: 'text.secondary' }}>
          You will save
        </Typography>
        <Tooltip title={toolTipCheaper} placement="top">
          <Typography variant="body1" sx={{ textAlign: 'center', color: secondaryColor, fontWeight: 'bold' }}>
            ~{percentCheaper}%
          </Typography>
        </Tooltip>
        <ClickAwayListener onClickAway={handleTooltipClose}>
          <Tooltip
            title="vs Other DEXes"
            open={tooltipOpen}
            onClose={handleTooltipClose}
            onMouseEnter={handleTooltipOpen}
            onMouseLeave={handleTooltipClose}
            disableFocusListener
            disableTouchListener
          >
            <Stack direction={'row'}>
              <Typography variant="body2" sx={{ textAlign: 'center', color: 'text.secondary' }}>
                on gas fees
              </Typography>
              <IconButton size="small" onClick={handleToolTip}>
                <InfoOutlined sx={{ color: 'text.secondary', fontSize: 'small' }} />
              </IconButton>
            </Stack>
          </Tooltip>
        </ClickAwayListener>
      </Stack>
    </Stack>
  );
};

export default GasFeeDifference;
