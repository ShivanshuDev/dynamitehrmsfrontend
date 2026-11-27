import { NextRequest, NextResponse } from "next/server";
import { parseResumeText, matchCandidateWithJob } from "@/lib/resumeParser";
import { extractText as extractPdfText } from "unpdf";
import { redisService } from "@/lib/cache/redis.service";
import { sqlSanitizer } from "@/lib/security/sqlSanitizer";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const rawText = formData.get("text") as string | null;
    const targetJobStr = formData.get("targetJob") as string | null;

    let extractedText = rawText || "";
    let fileName = file?.name || "";

    if (file) {
      fileName = file.name;
      const arrayBuffer = await file.arrayBuffer();

      if (file.name.toLowerCase().endsWith(".pdf") || file.type === "application/pdf") {
        try {
          const uint8 = new Uint8Array(arrayBuffer);
          const pdfResult = await extractPdfText(uint8);
          if (Array.isArray(pdfResult.text)) {
            extractedText = pdfResult.text.join("\n");
          } else if (typeof pdfResult.text === "string") {
            extractedText = pdfResult.text;
          }
        } catch (pdfErr) {
          console.error("PDF extraction error:", pdfErr);
        }
      } else {
        const buffer = Buffer.from(arrayBuffer);
        extractedText = buffer.toString("utf-8");
      }
    }

    // Clean out diamond question marks and unprintable control characters
    extractedText = extractedText
      .replace(/\uFFFD/g, " ")
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, " ");

    // Redis Cache-Aside: Check if identical resume has already been parsed
    const sampleSignature = `${fileName}:${extractedText.slice(0, 300)}:${targetJobStr || ""}`;
    const cacheKey = `resume:parsed:${Buffer.from(sampleSignature).toString("base64").slice(0, 48)}`;
    const cachedResult = await redisService.get<any>(cacheKey);

    if (cachedResult) {
      return NextResponse.json({
        success: true,
        data: cachedResult,
        cached: true,
      });
    }

    const parsed = parseResumeText(extractedText, fileName);

    let matchResult = null;
    if (targetJobStr) {
      try {
        const targetJob = JSON.parse(targetJobStr);
        const cleanJob = sqlSanitizer.sanitizeObject(targetJob);
        matchResult = matchCandidateWithJob(parsed.skills, parsed.experienceYears, cleanJob);
      } catch {
        // targetJob parse optional
      }
    }

    const responseData = {
      ...parsed,
      rawText: extractedText,
      fileName: sqlSanitizer.sanitizeString(fileName),
      matchResult,
    };

    // Store in Redis cache for 1 hour
    await redisService.set(cacheKey, responseData, 3600);

    return NextResponse.json({
      success: true,
      data: responseData,
      cached: false,
    });
  } catch (error: any) {
    console.error("Resume parse API error:", error);
    return NextResponse.json(
      { success: false, message: error?.message || "Failed to parse resume" },
      { status: 500 }
    );
  }
}
