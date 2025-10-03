import React, { useState, MouseEvent } from 'react';
import { Menu, MenuItem, Box, IconButton, styled, Stack, Typography, Divider } from '@mui/material';
import { Check, ExpandMore } from '@mui/icons-material';
import { Address, erc20Abi, maxUint256, parseUnits, TransactionReceipt } from 'viem';
import { numberToShortScale } from '@/functions/toDisplayValue';
import CustomTransactionButton from './CustomTransactionButton';
import { ThirdwebTransactionData } from '@/config/types';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';
import { client } from '@/client';

interface ApproveTokenButtonProps {
  amount: string;
  tokenAddress: string;
  tokenSymbol: string;
  tokenDecimals: number;
  contractAddress: Address;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onTransactionConfirmed?: (receipt: TransactionReceipt) => void;
  className?: string;
}

const StyledIconButton = styled(IconButton)(({ theme }) => ({
  // Structural styles that should always apply
  borderRadius: '0 8px 8px 0', // Match the premier button radius
  borderLeft: '1px solid rgba(0, 0, 0, 0.23)',
  marginLeft: 'auto',
  padding: '0 8px',

  // Override background and effects when premier class is applied
  '&.custom-transaction-button-premier': {
    background: 'linear-gradient(45deg, #FF8F00 30%, #FFD700 90%)',
    boxShadow: '0 3px 5px 2px rgba(255, 143, 0, 0.3)',
    color: '#1A1A1A',
    fontWeight: 600,
    height: 48, // Match the premier button height
    width: 48, // Square aspect ratio

    '&:hover': {
      background: 'linear-gradient(45deg, #FFD700 30%, #FFA726 90%)',
      boxShadow: '0 6px 10px 4px rgba(255, 143, 0, 0.3)',
      transform: 'translateY(-2px)',
    },

    '&:disabled': {
      background: 'linear-gradient(45deg, rgba(255, 143, 0, 0.12) 30%, rgba(255, 215, 0, 0.12) 90%)',
      color: 'rgba(0, 0, 0, 0.26)',
      boxShadow: 'none',
      cursor: 'not-allowed',
    },
  },

  // Default styles when no premier class is applied
  '&:not(.custom-transaction-button-premier)': {
    backgroundColor: theme.palette.primary.main,
    borderRadius: '0 33px 33px 0',
    height: 45,
    width: 45,
    '&:hover': {
      backgroundColor: theme.palette.secondary.main,
      boxShadow: '0 12px 20px rgba(0, 0, 0, 0.4)',
      transform: 'translateY(-2px)',
    },
    '&:disabled': {
      color: 'rgba(255, 255, 255, 0.3)',
      backgroundColor: 'rgba(255, 255, 255, 0.12)',
    },
  },
}));

const CustomApproveButton: React.FC<ApproveTokenButtonProps> = ({
  amount,
  tokenAddress,
  tokenSymbol,
  tokenDecimals,
  contractAddress,
  className,
  onTransactionConfirmed = (receipt) => console.log('Transaction confirmed:', receipt),
}) => {
  const account = useActiveWalletContext();
  const [isPending, setIsPending] = useState<boolean>(false);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [approvalType, setApprovalType] = useState<string>('single');
  const open = Boolean(anchorEl);
  const buttonClassName = className;

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleApprovalTypeChange = (type: string) => {
    setApprovalType(type);
    handleClose();
  };

  const handleApproveTokens = (): ThirdwebTransactionData => {
    const address = tokenAddress;
    const value = approvalType === 'max' ? maxUint256 : parseUnits(amount, tokenDecimals);

    return {
      address: address as Address,
      abi: erc20Abi,
      chain: account.chain,
      method: 'approve',
      params: [contractAddress, value],
      preparingMessage: 'Preparing approval',
      successMessage: 'Approved successfully!',
      pendingMessage: 'Approving...',
    };
  };

  const singleApproval = (
    <Stack direction={'column'} display={'flex'} width={'100%'}>
      <Typography variant="body1" color="text.primary">
        {approvalType === 'single' ? <Check fontSize="small" /> : null} One-time approval
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Spend
        {amount === '0' || amount === ''
          ? ' an exact amount of tokens.'
          : ' exactly ' + numberToShortScale(Number(amount)) + ' tokens.'}
      </Typography>
    </Stack>
  );

  const maxApproval = (
    <Stack direction={'column'} display={'flex'} width={'100%'}>
      <Typography variant="body1" color="text.primary">
        {approvalType === 'max' ? <Check fontSize="small" /> : null} Unlimited approval
      </Typography>
      <Typography variant="body2" color="text.secondary">
        Spend any amount of tokens.
      </Typography>
      <Typography variant="body2" color="text.secondary">
        You won&apos;t need to approve again.
      </Typography>
    </Stack>
  );

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', position: 'relative' }}>
      <CustomTransactionButton
        style={{
          borderEndEndRadius: '0px',
          borderStartEndRadius: '0px',
          textTransform: 'none',
          flex: 1, // Make the button take up the remaining space
          position: 'relative', // Position the button relative to the container
          paddingRight: '0px',
          paddingLeft: '50px',
        }}
        className={buttonClassName}
        client={client}
        getTransactionData={handleApproveTokens}
        onClick={() => {
          setIsPending(true);
        }}
        onTransactionSent={() => {
          setIsPending(true);
        }}
        onTransactionConfirmed={(receipt) => {
          onTransactionConfirmed(receipt);
          setIsPending(false);
        }}
        onError={() => {
          setIsPending(false);
        }}
        buttonLabel={`APPROVE ${tokenSymbol} ${approvalType === 'single' ? `` : '(Unlimited)'}`}
      />
      <StyledIconButton className={buttonClassName} onClick={handleClick} disabled={isPending}>
        <ExpandMore />
      </StyledIconButton>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'right',
        }}
        sx={{ marginTop: '5px' }}
        slotProps={{
          paper: {
            sx: {
              border: '1px solid gray', // Add a border around the menu
              borderRadius: '16px 16px 16px 16px', // Rounded corners for the bottom
            },
          },
        }}
      >
        <MenuItem
          sx={{
            padding: '4px',
            '&:hover': {
              boxShadow: '0 12px 20px rgba(0, 0, 0, 0.4)',
              transform: 'translateY(-2px)',
              borderRadius: '16px 16px 0 0', // Add border radius
            },
          }}
          onClick={() => handleApprovalTypeChange('single')}
        >
          {singleApproval}
        </MenuItem>
        <Divider />
        <MenuItem
          sx={{
            marginTop: '2px',
            padding: '4px',
            '&:hover': {
              boxShadow: '0 12px 20px rgba(0, 0, 0, 0.4)',
              transform: 'translateY(-2px)',
              borderRadius: ' 0 0 16px 16px', // Add border radius
            },
          }}
          onClick={() => handleApprovalTypeChange('max')}
        >
          {maxApproval}
        </MenuItem>
      </Menu>
    </Box>
  );
};

export default CustomApproveButton;
