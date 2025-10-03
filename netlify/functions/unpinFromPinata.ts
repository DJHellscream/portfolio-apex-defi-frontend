import { Handler, HandlerResponse } from '@netlify/functions';
import { PinataSDK } from 'pinata-web3';

const pinataJwt = process.env.PINATA_JWT;
const pinataGateway = process.env.PINATA_GATEWAY;
const pinata = new PinataSDK({
  pinataJwt: pinataJwt,
  pinataGateway: pinataGateway,
});

export const handler: Handler = async (event, context): Promise<HandlerResponse> => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    const { ipfsHash } = JSON.parse(event.body || '{}');
    if (!ipfsHash) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Missing IPFS hash' }),
      };
    }

    await pinata.unpin(ipfsHash);

    return {
      statusCode: 200,
      body: JSON.stringify({ message: `Successfully unpinned ${ipfsHash}` }),
    };
  } catch (error) {
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: 'Internal server error',
        details: error.message,
      }),
    };
  }
};
