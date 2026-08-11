'use server';

import {
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { r2Client, R2_BUCKET_NAME, R2_PUBLIC_DOMAIN } from './client';
import { v4 as uuidv4 } from 'uuid';

export async function uploadToR2(
  fileBuffer: Buffer,
  fileName: string,
  contentType: string,
  folder: string = 'uploads',
) {
  try {
    const ext = fileName.split('.').pop() || 'png';
    const key = `${folder}/${Date.now()}-${uuidv4().slice(0, 8)}.${ext}`;

    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      Body: fileBuffer,
      ContentType: contentType,
    });

    await r2Client.send(command);

    const publicUrl = R2_PUBLIC_DOMAIN
      ? `${R2_PUBLIC_DOMAIN.replace(/\/$/, '')}/${key}`
      : `https://${R2_BUCKET_NAME}.r2.dev/${key}`;

    return {
      success: true,
      key,
      url: publicUrl,
    };
  } catch (error: any) {
    console.error('Cloudflare R2 Upload Error:', error);
    return {
      success: false,
      error: error.message || 'Failed to upload to Cloudflare R2',
    };
  }
}

export async function getR2PresignedUploadUrl(
  fileName: string,
  contentType: string,
  folder: string = 'uploads',
) {
  try {
    const ext = fileName.split('.').pop() || 'png';
    const key = `${folder}/${Date.now()}-${uuidv4().slice(0, 8)}.${ext}`;

    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
      ContentType: contentType,
    });

    const uploadUrl = await getSignedUrl(r2Client, command, {
      expiresIn: 3600,
    });

    const publicUrl = R2_PUBLIC_DOMAIN
      ? `${R2_PUBLIC_DOMAIN.replace(/\/$/, '')}/${key}`
      : `https://${R2_BUCKET_NAME}.r2.dev/${key}`;

    return {
      success: true,
      uploadUrl,
      key,
      url: publicUrl,
    };
  } catch (error: any) {
    console.error('Cloudflare R2 Presigned URL Error:', error);
    return {
      success: false,
      error: error.message || 'Failed to generate presigned upload URL',
    };
  }
}


export async function deleteFromR2(fileKeyOrUrl: string) {
  try {
    let key = fileKeyOrUrl;

    if (fileKeyOrUrl.startsWith('http')) {
      const urlObj = new URL(fileKeyOrUrl);
      key = urlObj.pathname.replace(/^\//, '');
    }

    const command = new DeleteObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: key,
    });

    await r2Client.send(command);

    return {
      success: true,
      message: `File ${key} deleted from Cloudflare R2`,
    };
  } catch (error: any) {
    console.error('Cloudflare R2 Delete Error:', error);
    return {
      success: false,
      error: error.message || 'Failed to delete file from Cloudflare R2',
    };
  }
}
