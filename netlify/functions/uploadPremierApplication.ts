import { Handler, HandlerResponse } from '@netlify/functions';
import { PinataSDK as PinataGroups } from 'pinata';

const pinataJwt = process.env.PINATA_JWT;
const pinataGateway = process.env.PINATA_GATEWAY;

const pinataGroups = new PinataGroups({
  pinataJwt: pinataJwt,
  pinataGateway: pinataGateway,
});

interface PremierApplication {
  projectName: string;
  projectUrl: string;
  x?: string;
  email: string;
  telegram?: string;
  name: string;
  pitchDeckUrl: string;
  projectDescription: string;
  amountToRaise: number;
  hasToken: boolean;
  tokenomics: string;
}

const validateApplication = (data: any): data is PremierApplication => {
  const required: (keyof PremierApplication)[] = [
    'projectName',
    'projectUrl',
    'email',
    'name',
    'pitchDeckUrl',
    'projectDescription',
    'amountToRaise',
    'hasToken',
    'tokenomics',
  ];

  return required.every((field) => {
    if (field === 'amountToRaise') return typeof data[field] === 'number';
    if (field === 'hasToken') return typeof data[field] === 'boolean';
    return typeof data[field] === 'string' && data[field].length > 0;
  });
};

export const handler: Handler = async (event, context): Promise<HandlerResponse> => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    const application = JSON.parse(event.body || '{}') as PremierApplication;

    if (!validateApplication(application)) {
      return {
        statusCode: 400,
        body: JSON.stringify({
          error: 'Invalid application data',
          message: 'Please provide all required fields in the correct format',
        }),
      };
    }

    const groups = await pinataGroups.groups.list().name('PremierApplications');

    if (groups.groups.length === 0) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: 'PremierApplications group not found' }),
      };
    }

    const result = await pinataGroups.upload.json(application, {
      metadata: { name: application.projectName + '.json' },
      groupId: groups.groups[0].id,
    });

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: `Successfully uploaded ${application.projectName}`,
        pinataResult: result,
      }),
    };
  } catch (error) {
    console.error('Error processing application:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error',
      }),
    };
  }
};
