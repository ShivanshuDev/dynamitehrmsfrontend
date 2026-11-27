#!/usr/bin/env node
/**
 * Standalone Stdio Executable for Free Resume Parser MCP Server
 * Connects via StdioServerTransport so standard MCP clients can launch it.
 *
 * Usage:
 *   npx ts-node scripts/resume-parser-mcp.ts
 */

import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createResumeParserMcpServer } from "../lib/mcp/resumeParserMcpServer";

async function main() {
  const server = createResumeParserMcpServer();
  const transport = new StdioServerTransport();

  await server.connect(transport);
  console.error("[Dynamite HRMS] Free Resume Parser MCP Server running on stdio.");
}

main().catch((error) => {
  console.error("[Dynamite HRMS] Fatal error in MCP Server:", error);
  process.exit(1);
});
