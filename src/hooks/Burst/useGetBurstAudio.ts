import { Address } from 'viem';
import { useEffect, useState } from 'react';
import useGetMetadataURI from '../Core/useGetMetadataURI';
import { fetchIPFSJson } from '@/functions/ipfs';

const gateway = import.meta.env.VITE_PUBLIC_GATEWAY_URL || 'https://ipfs.io/ipfs/';
const useGetBurstAudio = (tokenAddress: Address): [string, boolean] => {
  const [audioFile, setAudioFile] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const [metadataUri] = useGetMetadataURI(tokenAddress);

  useEffect(() => {
    if (!metadataUri) return;
    setIsLoading(true);

    const loadMetadata = async () => {
      try {
        const metadata = await fetchIPFSJson(metadataUri);

        if (metadata && metadata.burstAudio) {
          // need to check if it's V1 or V2 metadata
          const v1: boolean = !metadata?.burstAudio?.ipfsURI; // if it doesn't have ipfsURI, it's V1
          // check if burstAudio is an empty object or undefined
          const isEmptyObject: boolean = Object.keys(metadata.burstAudio).length === 0;
          if (isEmptyObject) {
            setAudioFile('');
            return;
          }
          const burstAudioIPFSPath = v1
            ? metadata.burstAudio.split('://')[1]
            : metadata.burstAudio.ipfsURI.split('://')[1];
          const newAudioUrl = `${gateway}${burstAudioIPFSPath}?`;
          // Only update if the URL has changed
          if (audioFile !== newAudioUrl) {
            setAudioFile(newAudioUrl);
          } else {
            setAudioFile('');
          }
        }
      } catch (error) {
        console.error('Error loading burst audio', error);
        setAudioFile('');
      } finally {
        setIsLoading(false);
      }
    };

    loadMetadata();
  }, [tokenAddress, metadataUri]);

  return [audioFile, isLoading];
};

export default useGetBurstAudio;
