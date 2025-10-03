// netlify/functions/getTokenBalances.ts
import { Handler, HandlerResponse } from '@netlify/functions';
import axios from 'axios';

const MORALIS_API_KEY = process.env.MORALIS_API_KEY;

export const handler: Handler = async (event, context): Promise<HandlerResponse> => {
  const chain = event.queryStringParameters?.chain;
  const address = event.queryStringParameters?.address;
  const limit = event.queryStringParameters?.limit;
  const order = 'DESC';

  if (!address || !chain) {
    return {
      statusCode: 400,
      body: JSON.stringify({ error: 'Address and chain are required' }),
    };
  }

  try {
    const response = await axios.get(`https://deep-index.moralis.io/api/v2.2/erc20/${address}/owners`, {
      params: { chain, limit, order },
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
    console.error('Error fetching token balances:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Failed to fetch token balances' }),
    };
  }
};
