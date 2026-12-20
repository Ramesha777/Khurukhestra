import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

const types: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

export const bannerByteLimit = 8 * 1024 * 1024;

function required(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing ${name}.`);
  return value;
}

export function r2Config() {
  const accountId = required("R2_ACCOUNT_ID");
  const bucket = required("R2_BUCKET");
  const publicBaseUrl = required("R2_PUBLIC_BASE_URL").replace(/\/$/, "");
  const endpoint = process.env.R2_ENDPOINT?.trim() || `https://${accountId}.r2.cloudflarestorage.com`;
  return {
    bucket,
    publicBaseUrl,
    client: new S3Client({
      region: "auto",
      endpoint,
      credentials: {
        accessKeyId: required("R2_ACCESS_KEY_ID"),
        secretAccessKey: required("R2_SECRET_ACCESS_KEY"),
      },
    }),
  };
}

export function bannerExtension(type: string) {
  return types[type];
}

export async function uploadBanner(
  file: { type: string; bytes: Uint8Array },
  slug: string,
  folder: "tournaments" | "payments" | "registrations" = "tournaments",
) {
  const extension = bannerExtension(file.type);
  if (!extension) throw new Error("Use a JPG, PNG, WEBP, or GIF image.");
  if (file.bytes.byteLength > bannerByteLimit) throw new Error("Image must be 8 MB or smaller.");

  const { bucket, client, publicBaseUrl } = r2Config();
  const safeSlug = slug.toLowerCase().replace(/[^a-z0-9-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "tournament";
  const key = `${folder}/${safeSlug}-${Date.now()}.${extension}`;

  await client.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: file.bytes,
      ContentType: file.type,
      CacheControl: "public, max-age=31536000",
    }),
  );

  return `${publicBaseUrl}/${key}`;
}

export async function deleteBanner(key: string) {
  const { bucket, client } = r2Config();
  await client.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

export function r2KeyFromUrl(url: string) {
  const value = url.trim();
  if (!value) return "";
  try {
    const { publicBaseUrl } = r2Config();
    if (!value.startsWith(`${publicBaseUrl}/`)) return "";
    const key = decodeURIComponent(value.slice(publicBaseUrl.length + 1).split(/[?#]/)[0] ?? "");
    if (!/^(tournaments|registrations)\/[A-Za-z0-9._-]+$/.test(key)) return "";
    return key;
  } catch {
    return "";
  }
}

export async function deleteR2Keys(keys: string[]) {
  const unique = [...new Set(keys.filter(Boolean))];
  await Promise.all(unique.map(async (key) => {
    try {
      await deleteBanner(key);
    } catch (error) {
      console.error(error);
    }
  }));
}
