import { useEffect } from 'react';
import { toast } from 'react-toastify';

interface UseStatusToastsArgs {
  isSuccess: boolean;
  isPending: boolean;
  isError: boolean;
  errorDetails?: string; // Optional detailed error message
  errorCause?: string; // Optional general cause of the error
  successMessage: string;
  pendingMessage: string;
  errorMessage: string;
}

export const useStatusToasts = ({
  isSuccess,
  isPending,
  isError,
  errorDetails,
  errorCause,
  successMessage,
  pendingMessage,
  errorMessage,
}: UseStatusToastsArgs) => {
  useEffect(() => {
    if (isError) {
      const detailMessage = errorDetails ? ` ${errorDetails}` : '';
      const causeMessage = errorCause ? ` ${errorCause}` : '';
      toast.error(`${errorMessage}${detailMessage || causeMessage}`);
    }
    if (isPending) {
      toast.info(pendingMessage);
    }
    if (isSuccess) {
      toast.success(successMessage);
    }
  }, [isSuccess, isPending, isError, errorDetails, errorCause, successMessage, pendingMessage, errorMessage, toast]);
};
