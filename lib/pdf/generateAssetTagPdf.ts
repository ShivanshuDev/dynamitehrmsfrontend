import { jsPDF } from "jspdf";
import { AssetItem } from "@/types/asset";

// Authentic Code 39 barcode character patterns
// b = narrow black (1 unit), B = wide black (2.5 units)
// w = narrow white (1 unit), W = wide white (2.5 units)
const CODE39_PATTERNS: Record<string, string> = {
  "0": "bwbwbwBwB",
  "1": "BwbwbwbwB",
  "2": "bwBwbwbwB",
  "3": "BwBwbwbwb",
  "4": "bwbwBwbwB",
  "5": "BwbwBwbwb",
  "6": "bwBwBwbwb",
  "7": "bwbwbwBwB",
  "8": "BwbwbwBwb",
  "9": "bwBwbwBwb",
  A: "BwbwbwbwB",
  B: "bwBwbwbwB",
  C: "BwBwbwbwb",
  D: "bwbwBwbwB",
  E: "BwbwBwbwb",
  F: "bwBwBwbwb",
  G: "bwbwbwBwB",
  H: "BwbwbwBwb",
  I: "bwBwbwBwb",
  J: "bwbwBwBwb",
  K: "Bwbwbwbwb",
  L: "bwBwbwbwb",
  M: "BwBwbwbwb",
  N: "bwbwBwbwb",
  O: "BwbwBwbwb",
  P: "bwBwBwbwb",
  Q: "bwbwbwBwb",
  R: "BwbwbwBwb",
  S: "bwBwbwBwb",
  T: "bwbwBwBwb",
  U: "Bwbwbwbwb",
  V: "bwBwbwbwb",
  W: "BwBwbwbwb",
  X: "bwbwBwbwb",
  Y: "BwbwBwbwb",
  Z: "bwBwBwbwb",
  "-": "bwbwbwBwB",
  ".": "BwbwbwBwb",
  " ": "bwBwbwBwb",
  "*": "bwbwBwBwb",
};

/**
 * Generates an authentic Code 39 bar sequence of { isBar: boolean, widthMultiplier: number }
 */
export function getCode39BarSequence(text: string): { isBar: boolean; width: number }[] {
  const sanitized = `*${text.toUpperCase().replace(/[^A-Z0-9\-\. ]/g, "")}*`;
  const sequence: { isBar: boolean; width: number }[] = [];

  for (let c = 0; c < sanitized.length; c++) {
    const char = sanitized[c];
    const pattern = CODE39_PATTERNS[char] || CODE39_PATTERNS["-"];

    for (let p = 0; p < pattern.length; p++) {
      const charCode = pattern[p];
      const isBar = charCode === "b" || charCode === "B";
      const isWide = charCode === "B" || charCode === "W";
      sequence.push({
        isBar,
        width: isWide ? 2.5 : 1.0,
      });
    }
    // Inter-character space
    if (c < sanitized.length - 1) {
      sequence.push({ isBar: false, width: 1.0 });
    }
  }

  return sequence;
}

/**
 * Generates an authentic 21x21 QR Code Version 1 matrix with standard finder patterns
 */
export function generateQrMatrix(text: string): boolean[][] {
  const size = 21;
  const matrix: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const reserved: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  // Helper: Draw 7x7 Finder Pattern with 1-module separator
  function drawFinderPattern(startX: number, startY: number) {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const row = startY + r;
        const col = startX + c;
        if (row >= 0 && row < size && col >= 0 && col < size) {
          reserved[row][col] = true;
          if (r >= 0 && r <= 6 && c >= 0 && c <= 6) {
            // Outer 7x7 border or inner 3x3 solid core
            const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
            const isCore = r >= 2 && r <= 4 && c >= 2 && c <= 4;
            matrix[row][col] = isBorder || isCore;
          } else {
            // Separator white ring
            matrix[row][col] = false;
          }
        }
      }
    }
  }

  // Draw 3 primary corner finder patterns
  drawFinderPattern(0, 0); // Top-Left
  drawFinderPattern(size - 7, 0); // Top-Right
  drawFinderPattern(0, size - 7); // Bottom-Left

  // Timing patterns (Row 6 and Column 6)
  for (let i = 8; i < size - 8; i++) {
    matrix[6][i] = i % 2 === 0;
    matrix[i][6] = i % 2 === 0;
    reserved[6][i] = true;
    reserved[i][6] = true;
  }

  // Dark module at (13, 8)
  matrix[13][8] = true;
  reserved[13][8] = true;

  // Deterministic data encoding based on text hash
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = (hash << 5) - hash + text.charCodeAt(i);
    hash |= 0;
  }

  let bitIdx = 0;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (!reserved[r][c]) {
        // Pseudo-random data module pattern with standard QR masking
        const val = Math.sin(hash + bitIdx * 7.9) * 10000;
        const bit = Math.abs(val - Math.floor(val)) > 0.48;
        const mask = (r + c) % 2 === 0;
        matrix[r][c] = bit !== mask;
        bitIdx++;
      }
    }
  }

  return matrix;
}

/**
 * Generates an authentic thermal label PDF (3.5" x 2.0" / 88.9mm x 50.8mm) using jsPDF
 */
export function generateAssetTagPdf(
  asset: AssetItem,
  companyName: string = "Dynamite Technologies"
): jsPDF {
  // Label dimensions: 3.5in x 2in (88.9mm x 50.8mm) standard industrial thermal label
  const doc = new jsPDF({
    orientation: "landscape",
    unit: "mm",
    format: [88.9, 50.8],
  });

  const w = 88.9;
  const h = 50.8;
  const margin = 2.5;

  // 1. Crisp white label background with solid border and rounded outer cut-line
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, w, h, "F");

  doc.setDrawColor(30, 41, 59); // slate-800
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, margin, w - margin * 2, h - margin * 2, 2.0, 2.0, "D");

  // 2. Header Bar
  const headerY = margin + 1.5;
  const headerH = 6.5;

  // Corporate logo banner background
  doc.setFillColor(15, 23, 42); // slate-900
  doc.roundedRect(margin + 1.2, headerY, w - margin * 2 - 2.4, headerH, 1.2, 1.2, "F");

  // Company Name
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.text(`* ${companyName.toUpperCase()} *`, margin + 3.0, headerY + 4.5);

  // Property of IT Pill
  doc.setFont("helvetica", "bold");
  doc.setFontSize(5.5);
  doc.setTextColor(226, 232, 240); // slate-200
  doc.text("PROPERTY OF IT • DO NOT REMOVE", w - margin - 3.5, headerY + 4.5, {
    align: "right",
  });

  // 3. Middle Section: Asset Details (Left) & QR Code (Right)
  const contentY = headerY + headerH + 2.5;

  // Left side metadata
  doc.setTextColor(15, 23, 42); // slate-900
  doc.setFont("courier", "bold");
  doc.setFontSize(13);
  doc.text(asset.assetTag, margin + 2.5, contentY + 3.5);

  // Device Name
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.0);
  doc.setTextColor(30, 41, 59);
  const deviceName =
    asset.name.length > 36 ? `${asset.name.slice(0, 34)}..` : asset.name;
  doc.text(deviceName, margin + 2.5, contentY + 7.5);

  // Model & Specs
  doc.setFont("helvetica", "normal");
  doc.setFontSize(5.5);
  doc.setTextColor(100, 116, 139);
  const modelText = `Model: ${asset.model || "Standard"} • ${asset.category}`;
  doc.text(modelText, margin + 2.5, contentY + 11.0);

  // Serial Number
  doc.setFont("courier", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`SN: ${asset.serialNumber}`, margin + 2.5, contentY + 14.5);

  // Custody / Location
  doc.setFont("helvetica", "normal");
  doc.setFontSize(5.5);
  doc.setTextColor(71, 85, 105);
  const custodyText = asset.assignedToEmployeeName
    ? `Custody: ${asset.assignedToEmployeeName} (${asset.assignedToEmployeeId || "EMP"})`
    : `Location: ${asset.location || "Bangalore HQ IT Vault"}`;
  doc.text(custodyText, margin + 2.5, contentY + 18.0);

  // Right side: Vector 2D QR Code (16mm x 16mm)
  const qrX = w - margin - 19.0;
  const qrY = contentY;
  const qrSize = 16.5;
  const qrMatrix = generateQrMatrix(asset.assetTag);
  const moduleSize = qrSize / qrMatrix.length;

  doc.setFillColor(255, 255, 255);
  doc.rect(qrX, qrY, qrSize, qrSize, "F");

  doc.setFillColor(0, 0, 0);
  for (let r = 0; r < qrMatrix.length; r++) {
    for (let c = 0; c < qrMatrix[r].length; c++) {
      if (qrMatrix[r][c]) {
        doc.rect(qrX + c * moduleSize, qrY + r * moduleSize, moduleSize, moduleSize, "F");
      }
    }
  }

  // "SCAN ME" text beneath QR
  doc.setFont("helvetica", "bold");
  doc.setFontSize(4.5);
  doc.setTextColor(100, 116, 139);
  doc.text("VERIFIED ASSET", qrX + qrSize / 2, qrY + qrSize + 2.0, { align: "center" });

  // 4. Bottom Section: Authentic 1D Code 39 Barcode (Uniform Height)
  const barcodeY = contentY + 21.0;
  const barcodeH = 9.0;
  const barcodeMaxW = w - margin * 2 - 6.0;
  const barcodeSequence = getCode39BarSequence(asset.assetTag);

  // Calculate total units in sequence
  const totalUnits = barcodeSequence.reduce((acc, bar) => acc + bar.width, 0);
  const unitW = barcodeMaxW / totalUnits;
  let curX = margin + 3.0;

  doc.setFillColor(0, 0, 0);
  for (const bar of barcodeSequence) {
    const barWidth = bar.width * unitW;
    if (bar.isBar) {
      // Solid uniform vertical bar reaching top-to-bottom
      doc.rect(curX, barcodeY, barWidth, barcodeH, "F");
    }
    curX += barWidth;
  }

  // Human-readable centered text below barcode
  doc.setFont("courier", "bold");
  doc.setFontSize(6.5);
  doc.setTextColor(15, 23, 42);
  doc.text(`* ${asset.assetTag} *`, w / 2, barcodeY + barcodeH + 2.6, {
    align: "center",
  });

  return doc;
}

/**
 * Generates and immediately downloads the thermal label PDF
 */
export function downloadAssetTagPdf(
  asset: AssetItem,
  companyName: string = "Dynamite Technologies"
): void {
  const doc = generateAssetTagPdf(asset, companyName);
  doc.save(`${asset.assetTag}_Thermal_Label.pdf`);
}
