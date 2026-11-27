/**
 * Universal Cursor-Based Pagination Engine
 * Provides high-performance, drift-free pagination using opaque Base64 cursors.
 */

export interface CursorPaginationParams {
  limit?: number;
  after?: string | null;  // Fetch items AFTER this cursor (Forward pagination)
  before?: string | null; // Fetch items BEFORE this cursor (Backward pagination)
  sortBy?: string;
  sortOrder?: "asc" | "desc";
}

export interface CursorPageInfo {
  hasNextPage: boolean;
  hasPrevPage: boolean;
  startCursor: string | null;
  endCursor: string | null;
  totalCount: number;
  limit: number;
}

export interface CursorPaginatedResult<T> {
  data: T[];
  pageInfo: CursorPageInfo;
}

interface DecodedCursor {
  sortValue: string;
  id: string;
}

export const cursorPagination = {
  /**
   * Encode a sort value and unique item ID into an opaque Base64 cursor
   */
  encodeCursor(sortValue: string | number, id: string): string {
    const raw = `${String(sortValue)}:::${id}`;
    if (typeof btoa !== "undefined") {
      return btoa(raw);
    }
    return Buffer.from(raw, "utf-8").toString("base64");
  },

  /**
   * Decode an opaque Base64 cursor into sort value and item ID
   */
  decodeCursor(cursor: string): DecodedCursor | null {
    if (!cursor || typeof cursor !== "string") return null;
    try {
      let raw = "";
      if (typeof atob !== "undefined") {
        raw = atob(cursor);
      } else {
        raw = Buffer.from(cursor, "base64").toString("utf-8");
      }
      const parts = raw.split(":::");
      if (parts.length >= 2) {
        return {
          sortValue: parts[0],
          id: parts.slice(1).join(":::"),
        };
      }
      return null;
    } catch {
      return null;
    }
  },

  /**
   * Paginate an in-memory or database array of items using cursor pointers
   */
  paginate<T extends { id: string }>(
    items: T[],
    params: CursorPaginationParams,
    getSortKey?: (item: T) => string | number
  ): CursorPaginatedResult<T> {
    const limit = Math.max(1, Math.min(100, params.limit || 10));
    const sortField = params.sortBy || "id";
    const sortOrder = params.sortOrder === "desc" ? "desc" : "asc";

    const defaultSortKey = (item: T): string | number => {
      const val = (item as any)[sortField];
      if (val === undefined || val === null) return item.id;
      return val;
    };

    const sortFn = getSortKey || defaultSortKey;

    // 1. Sort full collection consistently
    const sorted = [...items].sort((a, b) => {
      const aVal = sortFn(a);
      const bVal = sortFn(b);

      let cmp = 0;
      if (typeof aVal === "number" && typeof bVal === "number") {
        cmp = aVal - bVal;
      } else {
        cmp = String(aVal).localeCompare(String(bVal));
      }

      // Tie breaker using unique id
      if (cmp === 0) {
        cmp = a.id.localeCompare(b.id);
      }

      return sortOrder === "desc" ? -cmp : cmp;
    });

    const totalCount = sorted.length;

    // 2. Locate cursor index
    let startIndex = 0;
    let endIndex = sorted.length;

    if (params.after) {
      const decoded = this.decodeCursor(params.after);
      if (decoded) {
        const foundIdx = sorted.findIndex((item) => item.id === decoded.id);
        if (foundIdx !== -1) {
          startIndex = foundIdx + 1;
        }
      }
    } else if (params.before) {
      const decoded = this.decodeCursor(params.before);
      if (decoded) {
        const foundIdx = sorted.findIndex((item) => item.id === decoded.id);
        if (foundIdx !== -1) {
          endIndex = foundIdx;
          startIndex = Math.max(0, endIndex - limit);
        }
      }
    }

    // 3. Slice page window
    let paged: T[];
    let hasNextPage = false;
    let hasPrevPage = false;

    if (params.before) {
      paged = sorted.slice(startIndex, endIndex);
      hasNextPage = endIndex < sorted.length;
      hasPrevPage = startIndex > 0;
    } else {
      const candidate = sorted.slice(startIndex, startIndex + limit + 1);
      hasNextPage = candidate.length > limit;
      paged = candidate.slice(0, limit);
      hasPrevPage = startIndex > 0;
    }

    // 4. Generate boundary cursors
    const firstItem = paged[0];
    const lastItem = paged[paged.length - 1];

    const startCursor = firstItem ? this.encodeCursor(sortFn(firstItem), firstItem.id) : null;
    const endCursor = lastItem ? this.encodeCursor(sortFn(lastItem), lastItem.id) : null;

    return {
      data: paged,
      pageInfo: {
        hasNextPage,
        hasPrevPage,
        startCursor,
        endCursor,
        totalCount,
        limit,
      },
    };
  },
};
