import { DeleteObjectCommand, S3Client } from "@aws-sdk/client-s3";

// Server only: provider logos live in S3 under a random 64-character hex key.

export const s3 = new S3Client({
  region: process.env.AWS_REGION!,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
  },
});

/** The S3 key of a logo this app uploaded, or null for anything else (seed images, other hosts). */
export function uploadedLogoKey(logoUrl: string) {
  const bucket = process.env.AWS_BUCKET_NAME;
  if (!bucket) return null;
  const prefix = `https://${bucket}.s3.${process.env.AWS_REGION}.amazonaws.com/`;
  if (!logoUrl.startsWith(prefix)) return null;
  const key = logoUrl.slice(prefix.length);
  // Upload keys are 32 random bytes in hex.
  return /^[a-f0-9]{64}$/.test(key) ? key : null;
}

/** Deletes the logo from S3 when this app uploaded it. Resolves either way. */
export async function deleteUploadedLogo(logoUrl: string) {
  const key = uploadedLogoKey(logoUrl);
  if (!key) return;
  await s3.send(new DeleteObjectCommand({ Bucket: process.env.AWS_BUCKET_NAME!, Key: key }));
}
