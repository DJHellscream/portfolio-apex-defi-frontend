import { API_BASE_URL } from '@/client';
import { BurstCommentDetails } from '@/config/types';
import axios from 'axios';
import { useEffect, useState, useCallback } from 'react';
import { Address } from 'viem';
import { useChainId } from 'wagmi';

const useGetBurstCommentsByToken = (
  tokenAddress: Address,
  intervalTime?: number, // Optional interval
): [BurstCommentDetails[] | null, string | null, boolean, () => Promise<void>] => {
  const [burstCommentDetails, setBurstCommentDetails] = useState<BurstCommentDetails[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const activeChainId = useChainId();

  const fetchComments = useCallback(async () => {
    setLoading(true); // Start loading when the function is called
    try {
      const url = `${API_BASE_URL}/comments/${activeChainId}/${tokenAddress}`;
      const response = await axios.get(url);

      if (response.data && response.data.length > 0) {
        const commentDetails: BurstCommentDetails[] = response.data.map((comment: any) => ({
          _id: comment._id,
          wallet: comment.walletAddress,
          token: comment.tokenAddress,
          comment: comment.comment,
          timestamp: comment.timestamp,
        }));

        setBurstCommentDetails((prev) => {
          const newComments = commentDetails.filter(
            (newComment) => !prev.some((existingComment) => existingComment._id === newComment._id),
          );
          return [...newComments, ...prev]; // Add new comments at the beginning
        });
        setError(null); // Clear any previous errors
      } else {
        setError('No comments found for this token address.');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to fetch comments.');
    } finally {
      setLoading(false); // Stop loading
    }
  }, [tokenAddress]);

  useEffect(() => {
    // Fetch comments on mount or when tokenAddress changes
    fetchComments();

    // Set up interval if intervalTime is provided
    let interval: NodeJS.Timeout | null = null;
    if (intervalTime) {
      interval = setInterval(fetchComments, intervalTime);
    }

    return () => {
      if (interval) clearInterval(interval); // Cleanup on unmount
    };
  }, [fetchComments, intervalTime, activeChainId]);

  return [burstCommentDetails, error, loading, fetchComments]; // Return the callback as the fourth element
};

export default useGetBurstCommentsByToken;
