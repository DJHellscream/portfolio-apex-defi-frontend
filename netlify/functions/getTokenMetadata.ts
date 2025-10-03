// netlify/functions/getTokenMetadata.ts
import { Handler, HandlerResponse } from '@netlify/functions';
import axios from 'axios';

const MORALIS_API_KEY = process.env.MORALIS_API_KEY;

export const handler: Handler = async (event, context): Promise<HandlerResponse> => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed, please use POST' }),
    };
  }

  const { chain, addresses } = JSON.parse(event.body || '');

  if (!addresses || !chain || !Array.isArray(addresses)) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Chain and addresses (array) are required' }),
    };
  }

  // Convert addresses array to the format addresses[0]=addr1&addresses[1]=addr2
  const params = { chain };
  addresses.forEach((address, index) => {
    params[`addresses[${index}]`] = address;
  });

  try {
    const response = await axios.get('https://deep-index.moralis.io/api/v2.2/erc20/metadata', {
      params,
      headers: {
        'X-API-Key': MORALIS_API_KEY,
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
    });

    return {
      statusCode: 200,
      body: JSON.stringify(response.data),
    };
  } catch (error) {
    console.error('Error fetching token metadata:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to fetch token metadata' }),
    };
  }
};
