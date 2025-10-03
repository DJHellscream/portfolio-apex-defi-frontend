import React, { useState, useEffect } from 'react';
import { Address } from 'viem';
import useGetMetadataURI from '@/hooks/Core/useGetMetadataURI';
import { fetchIPFSJson } from '@/functions/ipfs';

const gateway = import.meta.env.VITE_PUBLIC_GATEWAY_URL || 'https://ipfs.io/ipfs/';

const TokenBanner = ({
  tokenAddress,
  alt,
  style,
}: {
  tokenAddress: Address;
  alt: string;
  style?: React.CSSProperties;
}) => {
  const [bannerUrl, setBannerUrl] = useState<string | null>(null);

  const [metadataUri, loading] = useGetMetadataURI(tokenAddress); // You need to implement this function

  useEffect(() => {
    const loadMetadata = async () => {
      if (!metadataUri) {
        setBannerUrl(null); // don't display anything if metadata URI is not found
        return;
      }
      const metadata = await fetchIPFSJson(metadataUri);
      if (metadata && metadata.banner) {
        const bannerIPFSPath = metadata.banner.split('://')[1];
        setBannerUrl(`${gateway}${bannerIPFSPath}`);
      } else {
        setBannerUrl(null); // don't display anything if banner is not found
      }
    };

    loadMetadata();
  }, [tokenAddress, loading]);

  return (
    <>
      {bannerUrl ? (
        <div
          style={{
            width: '100%',
            paddingBottom: '33.333%',
            position: 'relative',
            background: '#eee',
            overflow: 'hidden',
          }}
        >
          {bannerUrl && (
            <img
              src={bannerUrl}
              alt={alt || 'Token Banner'}
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          )}
        </div>
      ) : null}
    </>
  );
};

export default TokenBanner;
