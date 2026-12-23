import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { createId } from "@paralleldrive/cuid2";
import { extname } from "path";
import "dotenv/config";

export const r2Client = new S3Client({
  region: "auto",
  endpoint: process.env.R2_ENDPOINT,
  credentials: {
    accessKeyId: process.env.R2_ACCESS_KEY_ID as string,
    secretAccessKey: process.env.R2_SECRET_ACCESS_KEY as string,
  },
});

export async function uploadToR2(
  file: Express.Multer.File,
  folder: string,
): Promise<string> {
  const key = `${folder}/${createId()}${extname(file.originalname)}`;
  await r2Client.send(
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
      Body: file.buffer,
      ContentType: file.mimetype,
    }),
  );
  return `${process.env.R2_PUBLIC_URL}/${key}`;
}

/** Seconds a signed upload URL stays valid. Only the start of the upload
 * must happen within this window; a long upload already in flight finishes. */
const UPLOAD_URL_TTL = 60 * 60;

/** Keep only a short alphanumeric extension from a user-supplied filename. */
function safeExt(filename: string): string {
  const ext = extname(filename).toLowerCase();
  return /^\.[a-z0-9]{1,10}$/.test(ext) ? ext : "";
}

/**
 * Signs a one-off PUT so the browser can upload straight to R2, keeping large
 * audio files off the API. The browser must send exactly `contentType` as its
 * Content-Type header or R2 rejects the signature. Signed URLs only work on
 * the S3 endpoint, never on the public custom domain.
 */
export async function createUploadUrl(
  folder: string,
  filename: string,
  contentType: string,
): Promise<{ uploadUrl: string; publicUrl: string }> {
  const key = `${folder}/${createId()}${safeExt(filename)}`;
  const uploadUrl = await getSignedUrl(
    r2Client,
    new PutObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
      ContentType: contentType,
    }),
    // Sign Content-Type too: the SDK leaves it unsigned by default, which
    // would let the holder of a URL store e.g. text/html on our public domain.
    { expiresIn: UPLOAD_URL_TTL, signableHeaders: new Set(["content-type"]) },
  );
  return { uploadUrl, publicUrl: `${process.env.R2_PUBLIC_URL}/${key}` };
}

/** The R2 key behind one of our public URLs, or null for links we don't
 * host (e.g. older OneDrive links), which must never be deleted. */
export function r2KeyFromUrl(url: string | null | undefined): string | null {
  const base = process.env.R2_PUBLIC_URL;
  if (!url || !base || !url.startsWith(`${base}/`)) return null;
  return url.slice(base.length + 1) || null;
}

/** Signed downloads last a day, so a paused download can still resume. */
const DOWNLOAD_URL_TTL = 24 * 60 * 60;

/**
 * A link that saves the file as `<name>.<ext>`. Browsers play audio from the
 * public URL instead of saving it, because the site is on another domain.
 */
export function createDownloadUrl(key: string, name: string): Promise<string> {
  const filename = encodeURIComponent(name.trim() + safeExt(key)).replace(
    /['()*]/g,
    (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  return getSignedUrl(
    r2Client,
    new GetObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
      ResponseContentDisposition: `attachment; filename*=UTF-8''${filename}`,
    }),
    { expiresIn: DOWNLOAD_URL_TTL },
  );
}

export async function deleteFromR2(key: string): Promise<void> {
  await r2Client.send(
    new DeleteObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: key }),
  );
}
