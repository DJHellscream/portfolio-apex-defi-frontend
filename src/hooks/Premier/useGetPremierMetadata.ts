import { useEffect, useState } from 'react';
import axios from 'axios';
import { ChainId } from '@/config/chains';
import { Address } from 'viem';

export interface PremierMetadata {
  premierAddress: Address;
  projectName: string;
  projectUrl: string;
  x: string;
  telegram: string;
  discord: string;
  pitchDeckUrl: string;
  projectDescription: string;
  bannerUrl: string;
  logoUrl: string;
  chainId: ChainId;
}

export interface PremierMetadataProps {
  allowPartial?: boolean;
  premierAddress: Address | null | undefined;
  chainId: ChainId;
}

const useGetPremierMetadata = ({ allowPartial, premierAddress, chainId }: PremierMetadataProps) => {
  // Allow a partial metadata object so that missing fields are acceptable in manage mode.
  const [metadata, setMetadata] = useState<Partial<PremierMetadata>>({});
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPremierMetadata = async () => {
    setIsLoading(true);
    if (!premierAddress || !chainId) return;

    try {
      const response = await axios.get(`/.netlify/functions/getPremierMetadata`, {
        params: {
          address: premierAddress,
          chainId: chainId,
        },
      });

      // For non-manage pages, we require all fields to be present.
      if (!allowPartial) {
        if (!response.data.metadata || !response.data.bannerUrl || !response.data.logoUrl) {
          throw new Error('Premier metadata not found');
        }

        if (
          !response.data.metadata.projectName ||
          !response.data.metadata.projectUrl ||
          !response.data.metadata.x ||
          !response.data.metadata.projectDescription
        ) {
          throw new Error('Premier metadata not found');
        }
      }

      // Build a partial metadata object.
      const metadataObj: Partial<PremierMetadata> = {
        premierAddress: premierAddress,
        bannerUrl: response.data.bannerUrl || '',
        logoUrl: response.data.logoUrl || '',
        chainId: chainId,
        // Use optional chaining and default to empty strings if fields are missing
        projectName: response.data.metadata?.projectName || '',
        projectUrl: response.data.metadata?.projectUrl || '',
        x: response.data.metadata?.x || '',
        telegram: response.data.metadata?.telegram || '',
        discord: response.data.metadata?.discord || '',
        pitchDeckUrl: response.data.metadata?.pitchDeckUrl || '',
        projectDescription: response.data.metadata?.projectDescription || '',
      };

      setMetadata(metadataObj);
    } catch (err: any) {
      // If allowPartial is true, simply return an empty object instead of erroring out.
      if (allowPartial) {
        setMetadata({
          projectName: '',
          projectUrl: '',
          x: '',
          telegram: '',
          discord: '',
          pitchDeckUrl: '',
          projectDescription: '',
          bannerUrl: '',
          logoUrl: '',
          chainId: chainId,
          premierAddress: premierAddress,
        });
      } else {
        setError(`Failed to fetch premier metadata for ${premierAddress}`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchPremierMetadata();
  }, [premierAddress, chainId, allowPartial]);

  return { metadata, isLoading, error, refetch: fetchPremierMetadata };
};

export default useGetPremierMetadata;
