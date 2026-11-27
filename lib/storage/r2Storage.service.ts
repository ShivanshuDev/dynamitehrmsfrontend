/**
 * Cloudflare R2 Client Storage Service
 * Handles direct-to-R2 file uploads via presigned URLs.
 * Eliminates backend proxy bottlenecks and server memory exhaustion.
 */

export interface R2UploadResult {
  success: boolean;
  fileUrl: string;
  key: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
}

export interface R2UploadOptions {
  folder?: "resumes" | "avatars" | "offer_letters" | "assets" | "expenses" | "broadcasts";
  onProgress?: (percent: number) => void;
}

export const r2StorageService = {
  /**
   * Upload a file directly to Cloudflare R2 using an S3 Presigned URL.
   */
  async uploadFile(file: File, options: R2UploadOptions = {}): Promise<R2UploadResult> {
    const { folder = "resumes", onProgress } = options;

    // 1. Request presigned upload URL from our Next.js API route
    const presignedRes = await fetch("/api/storage/presigned-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileName: file.name,
        fileType: file.type || "application/octet-stream",
        folder,
        action: "upload",
      }),
    });

    if (!presignedRes.ok) {
      const err = await presignedRes.json().catch(() => ({}));
      throw new Error(err.error || "Failed to acquire presigned upload URL from storage gateway.");
    }

    const { uploadUrl, fileUrl, key, isSimulated } = await presignedRes.json();

    // 2. Direct upload to Cloudflare R2 via HTTP PUT (Zero backend egress / memory)
    if (isSimulated) {
      // Local dev mode fallback when R2 credentials are not set
      if (onProgress) onProgress(100);
      return {
        success: true,
        fileUrl,
        key,
        fileName: file.name,
        fileSize: file.size,
        mimeType: file.type,
      };
    }

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", uploadUrl, true);
      xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");

      if (onProgress && xhr.upload) {
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) {
            const percent = Math.round((e.loaded / e.total) * 100);
            onProgress(percent);
          }
        };
      }

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve({
            success: true,
            fileUrl,
            key,
            fileName: file.name,
            fileSize: file.size,
            mimeType: file.type,
          });
        } else {
          reject(new Error(`Cloudflare R2 direct upload failed with status code ${xhr.status}.`));
        }
      };

      xhr.onerror = () => {
        reject(new Error("Network connection error during direct R2 file upload."));
      };

      xhr.send(file);
    });
  },

  /**
   * Generates a temporary secure presigned download link for private documents.
   */
  async getSecureDownloadUrl(key: string): Promise<string> {
    const res = await fetch("/api/storage/presigned-url", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fileName: key,
        action: "read",
      }),
    });

    if (!res.ok) {
      throw new Error("Failed to generate secure download URL.");
    }

    const data = await res.json();
    return data.downloadUrl || data.fileUrl;
  },
};
