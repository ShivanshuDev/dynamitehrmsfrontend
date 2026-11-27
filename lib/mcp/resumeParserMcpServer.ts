/**
 * Free Resume Parser MCP Server
 * Built with @modelcontextprotocol/sdk
 * 
 * Exposes 4 standardized MCP tools and 2 resources:
 * - parse_resume: Zero-cost open-source text/PDF parsing with heuristic NLP extraction
 * - match_resume_to_job: Intelligent skill matching & fit scoring (0-100%) against job requisitions
 * - create_candidate_profile: ATS candidate profile creation
 * - process_resume_pipeline: Master automated pipeline: Upload -> Parse -> Match -> Auto-Fill Profile
 */

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { extractText as extractPdfText } from "unpdf";
import { parseResumeText, matchCandidateWithJob, ParsedResumeData, JobMatchResult } from "../resumeParser";
import { JobOpening, Candidate, CandidateStage } from "@/types/recruitment";

export const COMMON_SKILLS_TAXONOMY = [
  "React",
  "React 19",
  "Next.js",
  "TypeScript",
  "JavaScript",
  "Node.js",
  "Express",
  "Python",
  "Docker",
  "Kubernetes",
  "AWS",
  "AWS EKS",
  "GCP",
  "Azure",
  "Redis",
  "PostgreSQL",
  "MongoDB",
  "GraphQL",
  "Tailwind CSS",
  "System Design",
  "Microservices",
  "CI/CD",
  "Git",
  "Linux",
  "Terraform",
  "Zero-Trust Security",
  "Figma",
  "Figma Enterprise",
  "UI/UX",
  "Design Systems",
  "Prototyping",
  "Accessibility",
  "WCAG",
  "Wireframing",
  "User Research",
  "HRBP",
  "HR Business Partnering",
  "Payroll",
  "Payroll & Compliance",
  "Statutory Compliance",
  "Employee Relations",
  "Talent Acquisition",
  "Performance Management",
  "OKRs",
  "Agile",
  "Scrum",
  "Cloudflare R2",
  "Prisma ORM",
  "Mongoose",
];

export function createResumeParserMcpServer() {
  const server = new Server(
    {
      name: "dynamite-resume-parser-mcp",
      version: "1.0.0",
    },
    {
      capabilities: {
        tools: {},
        resources: {},
      },
    }
  );

  // 1. List Available Tools
  server.setRequestHandler(ListToolsRequestSchema, async () => {
    return {
      tools: [
        {
          name: "parse_resume",
          description:
            "Free AI resume parser that extracts candidate contact details, experience years, company, education, technical skills, and executive summary from resume text or base64 PDF.",
          inputSchema: {
            type: "object",
            properties: {
              rawText: {
                type: "string",
                description: "Plain text content or OCR extracted text of the resume.",
              },
              fileBase64: {
                type: "string",
                description: "Base64 encoded binary data of a PDF resume.",
              },
              fileName: {
                type: "string",
                description: "Optional name of the resume file (e.g. John_Doe_Resume.pdf).",
              },
            },
          },
        },
        {
          name: "match_resume_to_job",
          description:
            "Evaluates a candidate's skills and experience against an open job requisition, producing a 0-100% match score, matched skills, missing skills, and recommended ATS hiring stage.",
          inputSchema: {
            type: "object",
            properties: {
              candidateSkills: {
                type: "array",
                items: { type: "string" },
                description: "List of technical and domain skills possessed by the candidate.",
              },
              experienceYears: {
                type: "number",
                description: "Total years of relevant industry experience.",
              },
              jobRequirements: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  title: { type: "string" },
                  department: { type: "string" },
                  skills: { type: "array", items: { type: "string" } },
                  experience: { type: "string" },
                },
                required: ["title", "skills"],
                description: "Target job requisition details to evaluate against.",
              },
            },
            required: ["candidateSkills", "experienceYears", "jobRequirements"],
          },
        },
        {
          name: "create_candidate_profile",
          description:
            "Assembles a verified candidate record with pre-filled personal, professional, and matching metadata ready for insertion into the HRMS ATS pipeline.",
          inputSchema: {
            type: "object",
            properties: {
              name: { type: "string" },
              email: { type: "string" },
              phone: { type: "string" },
              jobId: { type: "string" },
              jobTitle: { type: "string" },
              department: { type: "string" },
              skills: { type: "array", items: { type: "string" } },
              experienceYears: { type: "number" },
              currentCompany: { type: "string" },
              education: { type: "string" },
              stage: {
                type: "string",
                enum: ["applied", "shortlisted", "tech_interview", "hr_round", "offered", "hired"],
              },
              matchScore: { type: "number" },
              notes: { type: "string" },
            },
            required: ["name", "email", "jobId"],
          },
        },
        {
          name: "process_resume_pipeline",
          description:
            "Master automated MCP pipeline: Ingests a resume (text or base64 PDF), parses candidate fields, matches against the target job, and returns the auto-filled candidate profile with match scorecard in a single call.",
          inputSchema: {
            type: "object",
            properties: {
              rawText: { type: "string" },
              fileBase64: { type: "string" },
              fileName: { type: "string" },
              targetJob: {
                type: "object",
                properties: {
                  id: { type: "string" },
                  title: { type: "string" },
                  department: { type: "string" },
                  skills: { type: "array", items: { type: "string" } },
                  experience: { type: "string" },
                },
              },
            },
          },
        },
      ],
    };
  });

  // 2. List Resources
  server.setRequestHandler(ListResourcesRequestSchema, async () => {
    return {
      resources: [
        {
          uri: "resume://taxonomy/skills",
          name: "Recognized Industry Skills Taxonomy",
          mimeType: "application/json",
          description: "Curated catalog of technical, cloud, design, and HR management skills recognized by the parser.",
        },
        {
          uri: "resume://schema/candidate",
          name: "ATS Candidate Profile Schema",
          mimeType: "application/json",
          description: "Data schema definition for onboarded candidates.",
        },
      ],
    };
  });

  // 3. Read Resource
  server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
    const uri = request.params.uri;
    if (uri === "resume://taxonomy/skills") {
      return {
        contents: [
          {
            uri,
            mimeType: "application/json",
            text: JSON.stringify(COMMON_SKILLS_TAXONOMY, null, 2),
          },
        ],
      };
    }
    if (uri === "resume://schema/candidate") {
      return {
        contents: [
          {
            uri,
            mimeType: "application/json",
            text: JSON.stringify(
              {
                type: "object",
                properties: {
                  id: "string",
                  name: "string",
                  email: "string",
                  phone: "string",
                  experienceYears: "number",
                  skills: "array",
                  matchScore: "number",
                  recommendedStage: "string",
                },
              },
              null,
              2
            ),
          },
        ],
      };
    }
    throw new Error(`Resource not found: ${uri}`);
  });

  // 4. Execute Tools
  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;

    // TOOL 1: parse_resume
    if (name === "parse_resume") {
      let text = (args?.rawText as string) || "";
      const fileName = (args?.fileName as string) || "resume.pdf";

      if (args?.fileBase64) {
        try {
          const buffer = Buffer.from(args.fileBase64 as string, "base64");
          const uint8 = new Uint8Array(buffer);
          const pdfResult = await extractPdfText(uint8);
          if (Array.isArray(pdfResult.text)) {
            text = pdfResult.text.join("\n");
          } else if (typeof pdfResult.text === "string") {
            text = pdfResult.text;
          }
        } catch (pdfErr: any) {
          console.warn("[MCP Resume Parser] PDF extraction fallback:", pdfErr?.message);
        }
      }

      const parsed = parseResumeText(text, fileName);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(parsed, null, 2),
          },
        ],
      };
    }

    // TOOL 2: match_resume_to_job
    if (name === "match_resume_to_job") {
      const candidateSkills = (args?.candidateSkills as string[]) || [];
      const experienceYears = (args?.experienceYears as number) || 0;
      const job = args?.jobRequirements as JobOpening;

      const match = matchCandidateWithJob(candidateSkills, experienceYears, job);
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(match, null, 2),
          },
        ],
      };
    }

    // TOOL 3: create_candidate_profile
    if (name === "create_candidate_profile") {
      const candidateId = `CAN-${Date.now().toString().slice(-4)}`;
      const candidate: Partial<Candidate> = {
        id: candidateId,
        name: args?.name as string,
        email: args?.email as string,
        phone: (args?.phone as string) || "",
        appliedJobId: (args?.jobId as string) || "JOB-101",
        appliedJobTitle: (args?.jobTitle as string) || "Role Applicant",
        department: (args?.department as string) || "General",
        stage: (args?.stage as CandidateStage) || "applied",
        jobMatchScore: (args?.matchScore as number) || 75,
        rating: 4,
        experienceYears: (args?.experienceYears as number) || 2,
        currentCompany: (args?.currentCompany as string) || "Previous Employer",
        skills: (args?.skills as string[]) || [],
        appliedDate: new Date().toISOString().split("T")[0],
        notes: (args?.notes as string) || "Auto-parsed via Free Resume Parser MCP Server",
      };

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              {
                success: true,
                message: `Candidate profile for ${candidate.name} created successfully.`,
                candidate,
              },
              null,
              2
            ),
          },
        ],
      };
    }

    // TOOL 4: process_resume_pipeline (End-to-End master tool)
    if (name === "process_resume_pipeline") {
      let text = (args?.rawText as string) || "";
      const fileName = (args?.fileName as string) || "resume.pdf";

      if (args?.fileBase64) {
        try {
          const buffer = Buffer.from(args.fileBase64 as string, "base64");
          const uint8 = new Uint8Array(buffer);
          const pdfResult = await extractPdfText(uint8);
          if (Array.isArray(pdfResult.text)) {
            text = pdfResult.text.join("\n");
          } else if (typeof pdfResult.text === "string") {
            text = pdfResult.text;
          }
        } catch (pdfErr: any) {
          console.warn("[MCP Pipeline] PDF extract:", pdfErr?.message);
        }
      }

      // Step 1: Parse
      const parsed = parseResumeText(text, fileName);

      // Step 2: Match (if target job provided)
      let matchResult: JobMatchResult | null = null;
      if (args?.targetJob) {
        matchResult = matchCandidateWithJob(parsed.skills, parsed.experienceYears, args.targetJob as JobOpening);
      }

      // Step 3: Auto-filled Candidate profile representation
      const candidateProfile: Partial<Candidate> = {
        id: `CAN-${Date.now().toString().slice(-4)}`,
        name: parsed.name,
        email: parsed.email,
        phone: parsed.phone,
        appliedJobId: (args?.targetJob as any)?.id || "JOB-101",
        appliedJobTitle: (args?.targetJob as any)?.title || "Software Engineer",
        department: (args?.targetJob as any)?.department || "Engineering & Tech",
        stage: matchResult?.recommendedStage || "applied",
        jobMatchScore: matchResult?.score || 75,
        rating: matchResult && matchResult.score >= 80 ? 5 : 4,
        experienceYears: parsed.experienceYears,
        currentCompany: parsed.currentCompany,
        skills: parsed.skills,
        appliedDate: new Date().toISOString().split("T")[0],
        notes: parsed.summary || `Extracted via Free Resume Parser MCP. Skills: ${parsed.skills.join(", ")}`,
      };

      const result = {
        success: true,
        mcpServer: "dynamite-resume-parser-mcp v1.0.0",
        parsedData: parsed,
        matchResult,
        candidateProfile,
      };

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    }

    throw new Error(`Unknown MCP Tool: ${name}`);
  });

  return server;
}
