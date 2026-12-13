/**
 * Copies a database backup (stdin) to a private R2 bucket and deletes copies older than
 * 30 days. Run by `deploy/site backup`: node deploy/upload-backup.mjs <file name>
 */
import { buffer } from 'node:stream/consumers';
import {
  DeleteObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';

const KEEP_DAYS = 30;
const PREFIX = 'database/';
const { R2_BACKUP_BUCKET: Bucket, R2_BUCKET, R2_ENDPOINT } = process.env;
const name = process.argv[2];
if (!name || !Bucket || !R2_ENDPOINT) throw new Error('Missing file name or R2 settings.');
// Backups hold password hashes and drafts; the uploads bucket can be public.
if (Bucket === R2_BUCKET) throw new Error('R2_BACKUP_BUCKET must not be the uploads bucket.');

const s3 = new S3Client({
  endpoint: R2_ENDPOINT,
  region: 'auto',
  forcePathStyle: true,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID ?? '',
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY ?? '',
  },
});

const Body = await buffer(process.stdin);
if (Body.length === 0) throw new Error('The backup is empty.');
await s3.send(new PutObjectCommand({ Bucket, Key: PREFIX + name, Body }));
console.log(`Copied to ${Bucket}/${PREFIX}${name} (${Body.length} bytes)`);

const { Contents = [] } = await s3.send(new ListObjectsV2Command({ Bucket, Prefix: PREFIX }));
const oldest = Date.now() - KEEP_DAYS * 24 * 60 * 60 * 1000;
for (const { Key, LastModified } of Contents) {
  if (Key && LastModified && LastModified.getTime() < oldest) {
    await s3.send(new DeleteObjectCommand({ Bucket, Key }));
  }
}
