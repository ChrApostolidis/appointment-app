import { getSignedURL } from "@/auth/actions/uploadActions";
import { computeSHA256 } from "./helper";

export type UploadedLogo = { logoId: string; logoUrl: string };

/** Uploads a logo straight from the browser to S3 through a pre-signed URL. */
export async function uploadLogo(file: File): Promise<UploadedLogo | { error: string }> {
  try {
    const checksum = await computeSHA256(file);
    const signed = await getSignedURL(file.type, file.size, checksum);
    if (signed.failure) return { error: signed.failure };
    if (!signed.success) return { error: "Failed to get signed URL" };

    const { url, key, logoUrl } = signed.success;
    const res = await fetch(url, {
      method: "PUT",
      body: file,
      headers: { "Content-Type": file.type },
    });
    if (!res.ok) return { error: "Upload failed. Please try again." };
    return { logoId: key, logoUrl };
  } catch (err) {
    console.error(err);
    return { error: "Upload failed. Please try again." };
  }
}
