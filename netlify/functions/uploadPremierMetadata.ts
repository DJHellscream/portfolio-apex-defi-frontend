import { Handler, HandlerResponse } from '@netlify/functions';
import { GroupResponseItem, PinataSDK } from 'pinata-web3';
import Busboy from 'busboy';
import path from 'path';
import { Readable } from 'stream';

const pinataJwt = process.env.PINATA_JWT;
const pinataGateway = process.env.PINATA_GATEWAY;

const pinata = new PinataSDK({
  pinataJwt: pinataJwt,
  pinataGateway: pinataGateway,
});

interface PremierMetadata {
  premierAddress: string;
  projectName: string;
  projectUrl: string;
  x: string;
  telegram: string;
  discord: string;
  pitchDeckUrl: string;
  projectDescription: string;
  chainId: number;
}

interface BufferFile {
  buffer: Buffer;
  name: string;
  type: string;
}

export const handler: Handler = async (event, context): Promise<HandlerResponse> => {
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  return new Promise((resolve) => {
    const busboy = Busboy({
      headers: event.headers,
      limits: { files: 2, fileSize: 5 * 1024 * 1024, fields: 13 }, // 5MB limit
    });

    const files: BufferFile[] = [];
    const fields: Record<string, string> = {};

    busboy.on('file', (fieldname, file, info) => {
      const { filename, mimeType } = info;

      // Validate file type
      if (!['image/jpeg', 'image/png', 'image/gif', 'image/jpg'].includes(mimeType)) {
        file.resume();
        return;
      }

      const chunks: Buffer[] = [];

      file.on('data', (data) => chunks.push(data));

      file.on('end', () => {
        const buffer = Buffer.concat(chunks);
        files.push({
          buffer,
          name: fieldname + path.extname(filename),
          type: mimeType,
        });
        fields[fieldname] = 'true';
      });
    });

    busboy.on('field', (fieldname, val) => {
      fields[fieldname] = val;
    });

    busboy.on('error', (error) => {
      console.error('Error processing upload:', error);
      resolve({
        statusCode: 500,
        body: JSON.stringify({ error: 'Internal server error' }),
      });
    });

    busboy.on('finish', async () => {
      try {
        const metadata: PremierMetadata = {
          premierAddress: fields.premierAddress,
          projectName: fields.projectName,
          projectUrl: fields.projectUrl,
          x: fields.x || '',
          telegram: fields.telegram || '',
          discord: fields.discord || '',
          pitchDeckUrl: fields.pitchDeckUrl,
          projectDescription: fields.projectDescription,
          chainId: Number(fields.chainId),
        };

        // Add metadata as a file
        const metadataBuffer: BufferFile = {
          buffer: Buffer.from(JSON.stringify(metadata, null, 2)),
          name: 'metadata.json',
          type: 'application/json',
        };
        files.push(metadataBuffer);

        const groupName = fields.premierAddress + '-' + fields.chainId;

        // Check if group exists
        const groups = await pinata.groups.list().name(groupName);
        let unpinFirst = false;
        let group: GroupResponseItem;

        if (groups && groups.length > 0) {
          group = groups[0];
          unpinFirst = true;
        } else {
          // create group for the premier
          group = await pinata.groups.create({
            name: groupName,
          });
        }

        // if the group already existed then we are updating metadata
        // get the ids and then remove them from the group
        if (unpinFirst) {
          const files = await pinata.listFiles().group(group.id);

          if (files && files.length > 0) {
            const hashes: string[] = [];
            // go through the files and set the urls based on the file names metadata.json, banner.* and logo.*
            files.forEach((file) => {
              if (file.metadata?.name === 'metadata.json') {
                hashes.push(file.ipfs_pin_hash);
              } else if (file.metadata?.name?.startsWith('banner.') && fields.banner) {
                hashes.push(file.ipfs_pin_hash);
              } else if (file.metadata?.name?.startsWith('logo.') && fields.logo) {
                hashes.push(file.ipfs_pin_hash);
              }
            });

            console.log('hashes to unpin', hashes);

            await pinata.unpin(hashes);
          }
        }

        // upload each file individually as we do *NOT* want a folder
        const uploadResults = await Promise.all(
          files.map((file) =>
            pinata.upload.stream(
              (() => {
                const stream = new Readable();
                stream.push(file.buffer);
                stream.push(null);
                return stream;
              })(),
              {
                metadata: {
                  name: file.name,
                  keyValues: {
                    chainId: Number(fields.chainId),
                    address: fields.premierAddress,
                  },
                },
                cidVersion: 1,
              },
            ),
          ),
        );

        const uploadedFiles = uploadResults.map((result) => result.IpfsHash);

        await pinata.groups.addCids({ groupId: group.id, cids: uploadedFiles });

        resolve({
          statusCode: 200,
          body: JSON.stringify({
            message: `Successfully uploaded metadata to group ${group.id} for ${metadata.projectName}`,
            PinResponse: uploadResults,
          }),
        });
      } catch (error) {
        console.error('Error processing upload:', error);
        resolve({
          statusCode: 500,
          body: JSON.stringify({
            error: 'Internal server error',
            details: error instanceof Error ? error.message : 'Unknown error',
          }),
        });
      }
    });

    const encoding = event.isBase64Encoded ? 'base64' : 'utf8';
    const bodyBuffer = Buffer.from(event.body || '', encoding);
    busboy.end(bodyBuffer);
  });
};
