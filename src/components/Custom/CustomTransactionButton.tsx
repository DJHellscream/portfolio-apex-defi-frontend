import { ThirdwebClient, getContract, prepareContractCall } from 'thirdweb';
import { TransactionButton } from 'thirdweb/react';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { CSSProperties, ReactNode, useState } from 'react';
import { ThirdwebTransactionData } from '@/config/types';
import { TransactionReceipt } from 'viem';

interface CustomTransactionButtonProps {
  client: ThirdwebClient;
  getTransactionData: () => ThirdwebTransactionData | Promise<ThirdwebTransactionData>; // Support both sync and async
  buttonLabel?: string;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onTransactionSent?: (transactionResult: any) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onTransactionConfirmed?: (receipt: TransactionReceipt) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onError?: (error: any) => void;
  onClick?: () => void;
  disabled?: boolean;
  fullWidth?: boolean;
  style?: CSSProperties; // Use CSSProperties for inline styles
  children?: ReactNode; // Optional children prop
  className?: string;
}

const CustomTransactionButton = ({
  client,
  getTransactionData,
  buttonLabel = 'Submit Transaction',
  onTransactionSent = (tx) => console.log('Transaction sent:', tx),
  onTransactionConfirmed = (receipt) => console.log('Transaction confirmed:', receipt),
  onError = (error) => console.error('Transaction error:', error),
  onClick = () => {},
  disabled = false,
  style = {}, // Default to an empty object
  children, // Accept children prop
  className,
}: CustomTransactionButtonProps) => {
  const [preparingMessage, setPreparingMessage] = useState<string | undefined>('Preparing transaction');
  const [pendingMessage, setPendingMessage] = useState<string | undefined>('Transaction pending');
  const [successMessage, setSuccessMessage] = useState<string | undefined>('Transaction successful');
  const [disableButton, setDisableButton] = useState<boolean>(false);
  const buttonClassName = className || 'custom-transaction-button';

  const transaction = async () => {
    try {
      const data = await Promise.resolve(getTransactionData()); // Ensure it handles both sync/async

      const { address, abi, chain, method, params, value, preparingMessage, successMessage, pendingMessage } = data;

      setPreparingMessage(preparingMessage);
      setPendingMessage(pendingMessage);
      setSuccessMessage(successMessage);

      const contract = getContract({
        address,
        abi,
        chain,
        client,
      });

      return prepareContractCall({
        contract,
        method,
        params,
        value,
      });
    } catch (error) {
      console.error('Error preparing contract call:', error);
      throw error;
    }
  };

  return (
    <TransactionButton
      unstyled
      style={{
        cursor: disabled || disableButton ? 'not-allowed' : 'pointer',
        ...style,
      }}
      className={buttonClassName}
      disabled={disabled || disableButton}
      onClick={() => {
        onClick();

        toast.info(preparingMessage);
        setDisableButton(true);
      }}
      transaction={transaction}
      onTransactionSent={(tx) => {
        onTransactionSent(tx);
        toast.info(pendingMessage);
      }}
      onTransactionConfirmed={(receipt) => {
        onTransactionConfirmed(receipt);
        receipt.status === 'success' ? toast.success(successMessage) : toast.error('Transaction reverted!');
        setDisableButton(false);
      }}
      onError={(err) => {
        onError(err);
        if (err.message.includes('0xa9a44dff')) {
          // Max Wallet Percent error
          toast.error('Max Wallet Exceeded');
        } else {
          toast.error(err.message);
        }
        setDisableButton(false);
      }}
    >
      {buttonLabel} {children}
    </TransactionButton>
  );
};

export default CustomTransactionButton;
