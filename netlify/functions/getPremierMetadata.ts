import { Handler, HandlerResponse } from '@netlify/functions';
import { PinataSDK } from 'pinata-web3';
import axios from 'axios';

const pinataJwt = process.env.PINATA_JWT;
const pinataGateway = process.env.PINATA_GATEWAY;
const pinata = new PinataSDK({
  pinataJwt: pinataJwt,
  pinataGateway: pinataGateway,
});

export const handler: Handler = async (event, context): Promise<HandlerResponse> => {
  const chainId = event.queryStringParameters?.chainId;
  const address = event.queryStringParameters?.address;

  if (!address || !chainId) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Address and chain are required' }),
    };
  }

  try {
    const groupName = address + '-' + chainId;
    const groups = await pinata.groups.list().name(groupName);

    if (groups.length === 0) {
      return {
        statusCode: 200,
        body: JSON.stringify({
          metadata: null,
          bannerUrl: null,
          logoUrl: null,
        }),
      };
    }

    const files = await pinata.listFiles().group(groups[0].id);

    console.log('files', files);

    if (files.length === 0) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: 'Premier metadata not found' }),
      };
    }

    // Use direct gateway URL to fetch metadata
    let metadataUrl;
    let bannerUrl;
    let logoUrl;

    // go through the files and set the urls based on the file names metadata.json, banner.* and logo.*
    files.forEach((file) => {
      if (file.metadata?.name === 'metadata.json') {
        metadataUrl = `https://${pinataGateway}/ipfs/${file.ipfs_pin_hash}`;
      } else if (file.metadata?.name?.includes('banner')) {
        bannerUrl = `https://${pinataGateway}/ipfs/${file.ipfs_pin_hash}`;
      } else if (file.metadata?.name?.includes('logo')) {
        logoUrl = `https://${pinataGateway}/ipfs/${file.ipfs_pin_hash}`;
      }
    });

    const [metadataResponse] = await Promise.all([axios.get(metadataUrl)]);

    const files_data = {
      metadata: metadataResponse.data,
      bannerUrl,
      logoUrl,
    };

    return {
      statusCode: 200,
      body: JSON.stringify(files_data),
    };
  } catch (error) {
    console.error('Error fetching premier metadata:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to fetch premier metadata' }),
    };
  }
};
