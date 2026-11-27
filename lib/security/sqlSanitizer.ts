/**
 * Enterprise SQL/NoSQL & XSS Injection Sanitization Engine
 * Protects database queries, search filters, and user inputs against malicious code injection.
 */

// Common SQL Injection Signatures & Dangerous Keywords
const SQL_INJECTION_PATTERNS = [
  /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|ALTER|CREATE|TRUNCATE|EXEC|DECLARE)\b)/i,
  /(--|\/\*|\*\/|;|xp_|sp_)/i,
  /('|\b)(OR|AND)\s+(['"]?\w+['"]?)\s*=\s*(['"]?\w+['"]?)/i, // e.g. ' OR '1'='1'
  /\b(WAITFOR\s+DELAY|SLEEP\s*\(|BENCHMARK\s*\()/i,           // Time-based blind SQLi
  /\b(CONCAT|CHAR|ASCII|HEX|UNHEX)\s*\(/i,
  /\b0x[0-9a-f]+/i,                                          // Hexadecimal literal injection
];

// Dangerous XSS script and event handler patterns
const XSS_PATTERNS = [
  /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
  /javascript\s*:/gi,
  /vbscript\s*:/gi,
  /data\s*:\s*text\/html/gi,
  /on\w+\s*=/gi, // e.g. onload=, onclick=, onerror=
];

export interface SanitizationResult<T> {
  sanitized: T;
  isClean: boolean;
  threatsDetected: string[];
}

export const sqlSanitizer = {
  /**
   * Check if a string contains SQL injection signatures
   */
  hasSqlInjection(input: string): boolean {
    if (!input || typeof input !== "string") return false;
    const decoded = this.deepDecode(input);
    return SQL_INJECTION_PATTERNS.some((pattern) => pattern.test(decoded));
  },

  /**
   * Check if a string contains XSS or script injection patterns
   */
  hasXss(input: string): boolean {
    if (!input || typeof input !== "string") return false;
    const decoded = this.deepDecode(input);
    return XSS_PATTERNS.some((pattern) => pattern.test(decoded));
  },

  /**
   * Recursively URL-decode and unescape to counter obfuscated/encoded payloads
   */
  deepDecode(input: string, maxDepth = 3): string {
    let current = input;
    for (let i = 0; i < maxDepth; i++) {
      try {
        const next = decodeURIComponent(current);
        if (next === current) break;
        current = next;
      } catch {
        break;
      }
    }
    return current;
  },

  /**
   * Sanitize a string: neutralizes dangerous SQL meta-characters, strip script tags, and escape HTML
   */
  sanitizeString(input?: string | null, preserveWhitespace = true): string {
    if (!input || typeof input !== "string") return "";

    let sanitized = this.deepDecode(input);

    // 1. Remove XSS patterns
    XSS_PATTERNS.forEach((pattern) => {
      sanitized = sanitized.replace(pattern, "");
    });

    // 2. Remove null bytes and control chars
    sanitized = sanitized.replace(/\0/g, "");

    // 3. Escape dangerous SQL operators and escape quotes safely
    sanitized = sanitized
      .replace(/'/g, "''") // Standard SQL single quote doubling
      .replace(/\\/g, "\\\\")
      .replace(/--/g, "")  // Remove comment sequences
      .replace(/\/\*[\s\S]*?\*\//g, ""); // Remove block comments

    // 4. HTML character escaping for display safety
    sanitized = sanitized
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");

    return preserveWhitespace ? sanitized : sanitized.trim();
  },

  /**
   * Sanitize a search query term, removing SQL injection patterns while preserving valid alphanumeric search text
   */
  sanitizeSearchTerm(term?: string | null): string {
    if (!term || typeof term !== "string") return "";

    // If active SQL injection attempt is found, strip SQL keywords
    let clean = term;
    if (this.hasSqlInjection(term)) {
      clean = clean.replace(/(\b(SELECT|UNION|INSERT|UPDATE|DELETE|DROP|ALTER|OR|AND)\b)/gi, "");
      clean = clean.replace(/['"`;\\]/g, "");
    }

    return clean.replace(/<[^>]*>?/gm, "").trim();
  },

  /**
   * Deep sanitize an object, form data, or array of fields and return clean data
   */
  sanitizeObject<T>(obj: T): T {
    const sanitizeRecursively = (val: unknown): unknown => {
      if (typeof val === "string") {
        return this.sanitizeString(val);
      }

      if (Array.isArray(val)) {
        return val.map((item) => sanitizeRecursively(item));
      }

      if (val !== null && typeof val === "object") {
        const cleanObj: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
          cleanObj[k] = sanitizeRecursively(v);
        }
        return cleanObj;
      }

      return val;
    };

    return sanitizeRecursively(obj) as T;
  },

  /**
   * Inspect an object for threats and return detailed diagnostics
   */
  inspectObject<T>(obj: T): SanitizationResult<T> {
    const threats: string[] = [];

    const sanitizeRecursively = (val: unknown, path = ""): unknown => {
      if (typeof val === "string") {
        if (this.hasSqlInjection(val)) {
          threats.push(`SQL Injection signature in field '${path}'`);
        }
        if (this.hasXss(val)) {
          threats.push(`XSS signature in field '${path}'`);
        }
        return this.sanitizeString(val);
      }

      if (Array.isArray(val)) {
        return val.map((item, idx) => sanitizeRecursively(item, `${path}[${idx}]`));
      }

      if (val !== null && typeof val === "object") {
        const cleanObj: Record<string, unknown> = {};
        for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
          cleanObj[k] = sanitizeRecursively(v, path ? `${path}.${k}` : k);
        }
        return cleanObj;
      }

      return val;
    };

    const sanitized = sanitizeRecursively(obj) as T;

    return {
      sanitized,
      isClean: threats.length === 0,
      threatsDetected: threats,
    };
  },

  /**
   * Parameterized Filter Builder: validates that column names and sort orders strictly match allowed schemas
   */
  validateSortOrder(order?: string | null, fallback: "asc" | "desc" = "asc"): "asc" | "desc" {
    const lower = (order || "").toLowerCase().trim();
    return lower === "desc" ? "desc" : "asc";
  },

  validateColumnName(column?: string | null, allowedColumns: string[] = [], fallback = allowedColumns[0] || "id"): string {
    if (!column) return fallback;
    const clean = column.trim().toLowerCase();
    const matched = allowedColumns.find((col) => col.toLowerCase() === clean);
    return matched || fallback;
  },
};
