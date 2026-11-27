import toast from "react-hot-toast";

/**
 * Utility functions for exporting data to CSV and triggering print/PDF views.
 */

export function exportToCSV<T extends Record<string, unknown>>(
  filename: string,
  rows: T[],
  headers?: { key: keyof T; label: string }[]
): void {
  if (!rows || !rows.length) {
    toast.error("No data available to export");
    return;
  }

  const columnHeaders = headers
    ? headers
    : (Object.keys(rows[0]) as (keyof T)[]).map((key) => ({
        key,
        label: String(key),
      }));

  const csvRows: string[] = [];

  // Header row
  csvRows.push(
    columnHeaders
      .map((header) => `"${String(header.label).replace(/"/g, '""')}"`)
      .join(",")
  );

  // Data rows
  for (const row of rows) {
    const values = columnHeaders.map((header) => {
      const val = row[header.key];
      if (val === null || val === undefined) return '""';
      if (typeof val === "object") return `"${JSON.stringify(val).replace(/"/g, '""')}"`;
      return `"${String(val).replace(/"/g, '""')}"`;
    });
    csvRows.push(values.join(","));
  }

  const csvContent = "data:text/csv;charset=utf-8," + encodeURIComponent(csvRows.join("\n"));
  const link = document.createElement("a");
  link.setAttribute("href", csvContent);
  link.setAttribute("download", `${filename}_${new Date().toISOString().split("T")[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function triggerPrint(): void {
  window.print();
}
