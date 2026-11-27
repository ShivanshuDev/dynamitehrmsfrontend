import { NextRequest, NextResponse } from "next/server";

/**
 * Cloudflare R2 Presigned URL Generator
 * Generates temporary cryptographically signed PUT URLs for direct browser-to-R2 uploads
 * and presigned GET URLs for secure, private file retrieval.
 */

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fileName, fileType, folder = "uploads", action = "upload" } = body;

    if (!fileName) {
      return NextResponse.json({ error: "fileName is required" }, { status: 400 });
    }

    const accountId = process.env.R2_ACCOUNT_ID;
    const accessKeyId = process.env.R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
    const bucketName = process.env.R2_BUCKET_NAME || "hrms-storage-dev";
    const publicDomain = process.env.R2_PUBLIC_DOMAIN; // e.g. https://pub-xxxx.r2.dev or https://cdn.yourdomain.com

    // Sanitize file path
    const sanitizedFileName = fileName.replace(/[^a-zA-Z0-9.-]/g, "_");
    const timestamp = Date.now();
    const key = `${folder}/${timestamp}-${sanitizedFileName}`;

    // If R2 credentials are not configured yet, return a clean simulated endpoint for local development
    if (!accountId || !accessKeyId || !secretAccessKey) {
      return NextResponse.json({
        success: true,
        isSimulated: true,
        message: "R2 credentials not set in environment. Running in development simulation mode.",
        uploadUrl: `/api/storage/mock-upload?key=${encodeURIComponent(key)}`,
        fileUrl: publicDomain ? `${publicDomain}/${key}` : `/uploads/${key}`,
        key,
        expiresInSeconds: 900,
      });
    }

    // Dynamic import to support environments before npm install
    // @ts-expect-error optional peer dependency until npm install @aws-sdk/client-s3
    const { S3Client, PutObjectCommand, GetObjectCommand } = await import("@aws-sdk/client-s3");
    // @ts-expect-error optional peer dependency until npm install @aws-sdk/s3-request-presigner
    const { getSignedUrl } = await import("@aws-sdk/s3-request-presigner");

    const s3 = new S3Client({
      region: "auto",
      endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });

    if (action === "read") {
      const command = new GetObjectCommand({
        Bucket: bucketName,
        Key: key,
      });
      const downloadUrl = await getSignedUrl(s3, command, { expiresIn: 3600 }); // 1 hour
      return NextResponse.json({
        success: true,
        downloadUrl,
        key,
      });
    }

    // Default: Presigned PUT URL for upload
    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: key,
      ContentType: fileType || "application/octet-stream",
    });

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 900 }); // 15 minutes
    const fileUrl = publicDomain ? `${publicDomain}/${key}` : `https://${accountId}.r2.cloudflarestorage.com/${bucketName}/${key}`;

    return NextResponse.json({
      success: true,
      uploadUrl,
      fileUrl,
      key,
      expiresInSeconds: 900,
    });
  } catch (error: any) {
    console.error("[R2 Presigned URL Error]:", error);
    return NextResponse.json(
      { error: "Failed to generate presigned URL", details: error.message },
      { status: 500 }
    );
  }
}
