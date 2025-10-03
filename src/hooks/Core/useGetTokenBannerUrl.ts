import { useState, useEffect } from 'react';
import { Address } from 'viem';
import useGetMetadataURI from '@/hooks/Core/useGetMetadataURI';
import { fetchIPFSJson } from '@/functions/ipfs';

const gateway = import.meta.env.VITE_PUBLIC_GATEWAY_URL || 'https://ipfs.io/ipfs/';

const useGetTokenBannerUrl = (tokenAddress: Address, url?: string, fallback?: boolean): string | undefined => {
  const [bannerUrl, setBannerUrl] = useState<string | undefined>(undefined);
  const [metadataUri] = useGetMetadataURI(url ? undefined : tokenAddress);
  const fallbackBanner = fallback ? '/images/apexburstbanner.png' : undefined;

  useEffect(() => {
    const loadMetadata = async () => {
      if (!metadataUri && !url) {
        setBannerUrl(fallbackBanner); // Fallback to token list
        return;
      }

      if (url) {
        setBannerUrl(url);
        return;
      }

      try {
        const metadata = await fetchIPFSJson(metadataUri);
        if (metadata?.banner) {
          const bannerIPFSPath = metadata.banner.split('://')[1];
          const newBannerUrl = `${gateway}${bannerIPFSPath}?`;
          if (bannerUrl !== newBannerUrl) {
            setBannerUrl(newBannerUrl);
          }
        } else {
          setBannerUrl(fallbackBanner); // Fallback to token list
        }
      } catch (error) {
        console.error('Error fetching metadata:', error);
        setBannerUrl(fallbackBanner); // Fallback to token list
      }
    };

    loadMetadata();
  }, [tokenAddress, metadataUri, url]);

  return bannerUrl;
};

export default useGetTokenBannerUrl;
