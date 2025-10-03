import { useState } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '@/client';
import { Address } from 'viem';
import { useChainId } from 'wagmi';

interface PostCommentResponse {
  success: boolean;
  data?: any;
  error?: string;
}

const usePostBurstComment = (): [
  (walletAddress: Address, tokenAddress: Address, comment: string) => Promise<PostCommentResponse>,
  boolean,
  string | null,
] => {
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const activeChainId = useChainId();

  const postComment = async (
    walletAddress: Address,
    tokenAddress: Address,
    comment: string,
  ): Promise<PostCommentResponse> => {
    setLoading(true);
    setError(null);

    try {
      const response = await axios.post(`${API_BASE_URL}/comments/${activeChainId}`, {
        walletAddress,
        tokenAddress,
        comment,
      });

      if (response.status === 201) {
        console.log('Comment successfully posted:', response.data);
        return { success: true, data: response.data };
      } else {
        const errMsg = 'Failed to post the comment.';
        setError(errMsg);
        return { success: false, error: errMsg };
      }
    } catch (err: any) {
      const errMsg = err.response?.data?.message || 'Internal server error.';
      console.error('Error posting comment:', errMsg);
      setError(errMsg);
      return { success: false, error: errMsg };
    } finally {
      setLoading(false);
    }
  };

  return [postComment, loading, error];
};

export default usePostBurstComment;
