import React, { useState } from 'react';
import {
  TextField,
  Button,
  CircularProgress,
  Typography,
  Stack,
  Card,
  CardContent,
  IconButton,
  ClickAwayListener,
  Box,
} from '@mui/material';
import usePostBurstComment from '@/hooks/Burst/usePostBurstComment';
import { Address } from 'viem';
import useGetBurstCommentsByToken from '@/hooks/Burst/useGetBurstCommentsByToken';
import { truncate } from '@/features/truncateAddress';
import { getTimeSinceTransaction } from '@/functions/helpers';
import { CommentBox } from '@/config/types';
import DOMPurify from 'dompurify';
import EmojiEmotionsIcon from '@mui/icons-material/EmojiEmotions';
import EmojiPicker, { EmojiClickData, Theme } from 'emoji-picker-react';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

interface CommentFormProps {
  walletAddress: Address;
  tokenAddress: Address;
}

const BurstCommentTable: React.FC<CommentFormProps> = ({ walletAddress, tokenAddress }) => {
  const account = useActiveWalletContext();
  const [comment, setComment] = useState<string>('');
  const [showPicker, setShowPicker] = useState<boolean>(false);
  const [postComment, loading, error] = usePostBurstComment();
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [commentDetails, , , refreshComments] = useGetBurstCommentsByToken(tokenAddress as Address, 5000);

  const handleSubmit = async () => {
    if (!comment) return;
    const result = await postComment(walletAddress, tokenAddress, comment);
    if (result.success) {
      setSuccessMessage('Comment posted successfully!');
      setComment('');
      refreshComments();
    }
    handlePickerClose();
  };

  const sanitizeComment = (comment: string) => DOMPurify.sanitize(comment || '');

  const handleEmojiSelect = (emoji: EmojiClickData, event: MouseEvent) => {
    setComment((prevComment) => prevComment + emoji.emoji);
  };

  const handlePickerClose = () => {
    setShowPicker(false);
  };

  return (
    <Card
      sx={{
        contentVisibility: 'auto',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
        overflow: 'visible',
      }}
    >
      <CardContent>
        <Stack spacing={2}>
          <TextField
            label=""
            placeholder="Write a comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            fullWidth
            multiline
            disabled={!account.isConnected}
          />
          <Stack direction="row" spacing={1} alignItems="center">
            <Button
              onClick={handleSubmit}
              variant="contained"
              color="primary"
              disabled={loading || !comment || !account.isConnected}
              endIcon={loading ? <CircularProgress size={20} /> : null}
            >
              {!account.isConnected ? 'Connect Wallet To Post' : 'Post Comment'}
            </Button>

            <IconButton
              disabled={!account.isConnected}
              onClick={() => setShowPicker((prev) => !prev)}
              aria-label="emoji-picker"
            >
              <EmojiEmotionsIcon color={account.isConnected ? 'primary' : 'disabled'} />
            </IconButton>
          </Stack>
          {error && <Typography color="error">{error}</Typography>}
          {successMessage && <Typography color="primary">{successMessage}</Typography>}

          {/* Picker with Fixed Position */}
          {showPicker && (
            <ClickAwayListener onClickAway={handlePickerClose}>
              <Box
              // sx={{
              //   position: 'absolute',
              //   bottom: 200,
              //   left: -10,
              //   zIndex: 1300,
              //   marginTop: 1,
              //   boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
              // }}
              >
                <EmojiPicker
                  theme={Theme.DARK}
                  onEmojiClick={handleEmojiSelect}
                  previewConfig={{ showPreview: false }}
                />
              </Box>
            </ClickAwayListener>
          )}
          {!commentDetails && <Typography variant="body2">Be the first to post!!</Typography>}
          {commentDetails && commentDetails.length > 0 && (
            <Stack spacing={1} sx={{ maxHeight: '400px', overflowY: 'auto' }}>
              {commentDetails.map((comment, index) => (
                <Stack key={index} spacing={1}>
                  <CommentBox>
                    <Stack direction="row" spacing={1} justifyContent="space-between">
                      <Typography variant="body2" color="text.secondary">
                        {truncate(comment.wallet, { nPrefix: 4, nSuffix: 4 })}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {getTimeSinceTransaction(comment.timestamp)} ago
                      </Typography>
                    </Stack>
                    <Typography
                      variant="body1"
                      dangerouslySetInnerHTML={{ __html: sanitizeComment(comment.comment) }}
                      sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}
                    />
                  </CommentBox>
                </Stack>
              ))}
            </Stack>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default BurstCommentTable;
