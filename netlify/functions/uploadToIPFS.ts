/* eslint-disable @typescript-eslint/no-unused-vars */
import { Handler, HandlerResponse } from '@netlify/functions';
import { PinataSDK } from 'pinata-web3';
import Busboy from 'busboy';
import { Readable } from 'stream';

const pinataJwt = process.env.PINATA_JWT;
const pinataGateway = process.env.PINATA_GATEWAY;
const pinata = new PinataSDK({
  pinataJwt: pinataJwt,
  pinataGateway: pinataGateway,
});

interface Metadata {
  name: string;
  ticker: string;
  logo: string | null;
  banner: string | null;
  website: string;
  x: string;
  telegram: string;
  discord: string;
  description: string;
  decimals: number;
  burstAudio: BurstAudioMetaData;
}

interface BurstAudioMetaData {
  name: string | null;
  ipfsURI: string | null;
}

export const handler: Handler = async (event, context): Promise<HandlerResponse> => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  return new Promise((resolve) => {
    const busboy = Busboy({ headers: event.headers, limits: { files: 3, fileSize: 5 * 1024 * 1024, fields: 11 } }); // 5MB limit
    const files: Record<string, { buffer: Buffer; mimeType: string; filename: string }> = {};
    const fields: Record<string, string> = {};

    busboy.on('file', function (fieldname, file, info) {
      const { filename, encoding, mimeType } = info;
      if (
        mimeType !== 'image/png' &&
        mimeType !== 'image/gif' &&
        mimeType !== 'image/jpeg' &&
        mimeType !== 'image/jpg' &&
        mimeType !== 'audio/mpeg' &&
        mimeType !== 'audio/wav' &&
        mimeType !== 'audio/x-wave' &&
        mimeType !== 'audio/ogg' &&
        mimeType !== 'audio/flac' &&
        mimeType !== 'audio/aac' &&
        mimeType !== 'audio/midi' &&
        mimeType !== 'audio/x-midi'
      ) {
        file.resume();
        resolve({
          statusCode: 400,
          body: JSON.stringify({
            error: `File must be a PNG, JPEG, JPG or GIF image, but got mimetype: ${mimeType}`,
          }),
        });
        return busboy.end(); // End processing since we encountered an invalid file type
      }
      const buffers: Buffer[] = [];
      file.on('data', function (data) {
        buffers.push(data);
      });
      file.on('end', function () {
        files[fieldname] = { buffer: Buffer.concat(buffers), mimeType, filename };
      });
    });

    busboy.on('field', function (fieldname, val) {
      fields[fieldname] = val;
    });

    busboy.on('finish', async function () {
      try {
        const {
          name,
          ticker,
          website,
          x,
          telegram,
          discord,
          description,
          oldURI,
          prevLogo,
          prevBanner,
          prevBurstAudioName,
          prevBurstURI,
        } = fields;
        if (!name || !ticker) {
          resolve({
            statusCode: 400,
            body: JSON.stringify({ error: 'Missing name or ticker' }),
          });
          return;
        }

        // if no files are uploaded, keep the previous logo and banner
        // otherwise, upload the new files to IPFS
        let logo: string | null = prevLogo;
        let banner: string | null = prevBanner;
        if (files) {
          if (files.logo) {
            const extension = files.logo.mimeType.split('/')[1];
            logo = await uploadFileToIPFS(files.logo.buffer, `${name}_logo.${extension}`);
          }
          if (files.banner) {
            const extension = files.banner.mimeType.split('/')[1];
            banner = await uploadFileToIPFS(files.banner.buffer, `${name}_banner.${extension}`);
          }
        }
        let burstAudioName: string | null = prevBurstAudioName;
        let burstAudioURI: string | null = prevBurstURI;

        if (files.burstAudio) {
          const extension = files.burstAudio.mimeType.split('/')[1];
          burstAudioName = files.burstAudio.filename;
          burstAudioURI = await uploadFileToIPFS(files.burstAudio.buffer, `${name}_burstAudio.${extension}`);
        }

        const burstAudioMetadata: BurstAudioMetaData = {
          name: burstAudioName,
          ipfsURI: burstAudioURI,
        };

        const metadata = {
          name: name,
          ticker: ticker,
          logo: logo,
          banner: banner,
          website: !website ? '' : website,
          x: !x ? '' : x,
          telegram: !telegram ? '' : telegram,
          discord: !discord ? '' : discord,
          description: !description ? '' : description,
          decimals: 18,
          burstAudio: burstAudioMetadata,
        };

        // pin the new metadata to IPFS
        const metadataUrl = await uploadMetadataToIPFS(metadata);

        resolve({
          statusCode: 200,
          body: JSON.stringify({ url: metadataUrl }),
        });
      } catch (error) {
        resolve({
          statusCode: 500,
          body: JSON.stringify({
            error: 'Internal server error',
            details: error.message,
          }),
        });
      }
    });

    busboy.write(Buffer.from(event.body || '', 'base64'));
    busboy.end();
  });
};

async function uploadFileToIPFS(fileBuffer: Buffer, fileName: string): Promise<string> {
  const stream = new Readable();
  stream.push(fileBuffer);
  stream.push(null); // Signal the end of the stream (EOF)

  const result = await pinata.upload.stream(stream, {
    metadata: { name: fileName },
    cidVersion: 1,
  });
  return `ipfs://${result.IpfsHash}`;
}

async function uploadMetadataToIPFS(metadata: Metadata): Promise<string> {
  const result = await pinata.upload.json(metadata, {
    metadata: { name: metadata.name + '.json' },
    cidVersion: 1,
  });
  return `ipfs://${result.IpfsHash}`;
}
