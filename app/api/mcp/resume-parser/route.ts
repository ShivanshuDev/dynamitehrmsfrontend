import { NextRequest, NextResponse } from "next/server";
import { createResumeParserMcpServer } from "@/lib/mcp/resumeParserMcpServer";
import { extractText as extractPdfText } from "unpdf";

/**
 * Free Resume Parser MCP Gateway API
 * Exposes Model Context Protocol (MCP) tool execution over HTTP/JSON.
 */
export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get("content-type") || "";

    // 1. Handle multipart/form-data (File upload directly from UI)
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file") as File | null;
      const rawText = formData.get("text") as string | null;
      const targetJobStr = formData.get("targetJob") as string | null;

      let extractedText = rawText || "";
      let fileName = file?.name || "resume.pdf";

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
            console.error("[MCP Upload] PDF extract error:", pdfErr);
          }
        } else {
          extractedText = Buffer.from(arrayBuffer).toString("utf-8");
        }
      }

      let targetJob = null;
      if (targetJobStr) {
        try {
          targetJob = JSON.parse(targetJobStr);
        } catch {}
      }

      // Execute MCP tool: process_resume_pipeline
      const mcpServer = createResumeParserMcpServer();
      const result = await (mcpServer as any).requestHandlers
        ?.get("tools/call")
        ?.({
          params: {
            name: "process_resume_pipeline",
            arguments: {
              rawText: extractedText,
              fileName,
              targetJob,
            },
          },
        });

      let parsedPayload: any = null;
      try {
        const textContent = result?.content?.[0]?.text;
        parsedPayload = textContent ? JSON.parse(textContent) : null;
      } catch {}

      return NextResponse.json({
        success: true,
        protocol: "Model Context Protocol (MCP v1.0)",
        toolExecuted: "process_resume_pipeline",
        data: parsedPayload || result,
      });
    }

    // 2. Handle JSON Tool Execution (standard MCP Client requests)
    const body = await req.json();
    const { tool = "process_resume_pipeline", arguments: args = {} } = body;

    const mcpServer = createResumeParserMcpServer();
    const handler = (mcpServer as any).requestHandlers?.get("tools/call");

    if (!handler) {
      return NextResponse.json(
        { success: false, error: "MCP Tools handler not registered" },
        { status: 500 }
      );
    }

    const toolResult = await handler({
      params: {
        name: tool,
        arguments: args,
      },
    });

    let toolData: any = null;
    try {
      const textContent = toolResult?.content?.[0]?.text;
      toolData = textContent ? JSON.parse(textContent) : toolResult;
    } catch {
      toolData = toolResult;
    }

    return NextResponse.json({
      success: true,
      protocol: "Model Context Protocol (MCP v1.0)",
      toolExecuted: tool,
      data: toolData,
    });
  } catch (error: any) {
    console.error("[MCP API Gateway Error]:", error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Failed to execute Resume Parser MCP",
      },
      { status: 500 }
    );
  }
}

/**
 * Discovery endpoint: Lists MCP tools and resources
 */
export async function GET() {
  const mcpServer = createResumeParserMcpServer();
  const toolsHandler = (mcpServer as any).requestHandlers?.get("tools/list");
  const resourcesHandler = (mcpServer as any).requestHandlers?.get("resources/list");

  const tools = toolsHandler ? await toolsHandler({}) : { tools: [] };
  const resources = resourcesHandler ? await resourcesHandler({}) : { resources: [] };

  return NextResponse.json({
    server: "dynamite-resume-parser-mcp",
    version: "1.0.0",
    protocol: "Model Context Protocol (MCP)",
    cost: "100% Free / Open Source (No Paid API Keys Required)",
    ...tools,
    ...resources,
  });
}
