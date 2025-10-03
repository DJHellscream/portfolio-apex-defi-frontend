// netlify/functions/getPairReserves.ts
import { Handler, HandlerResponse } from '@netlify/functions';
import axios from 'axios';

const MORALIS_API_KEY = process.env.MORALIS_API_KEY;

export const handler: Handler = async (event, context): Promise<HandlerResponse> => {
  const chain = event.queryStringParameters?.chain;
  const pairAddress = event.queryStringParameters?.address;

  if (!pairAddress || !chain) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Token Address and chain are required' }),
    };
  }

  try {
    const response = await axios.get(`https://deep-index.moralis.io/api/v2.2/${pairAddress}/reserves?`, {
      params: { chain },
      headers: {
        'X-API-Key': MORALIS_API_KEY,
        'Content-Type': 'application/json',
      },
    });

    return {
      statusCode: 200,
      body: JSON.stringify(response.data),
    };
  } catch (error) {
    console.error('Error fetching token price:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to fetch token price' }),
    };
  }
};
