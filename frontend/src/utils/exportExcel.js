import * as XLSX from 'xlsx';

/**
 * Build a SheetJS workbook from an array of receipts.
 * Exported for testing — allows workbook inspection without triggering a
 * file download (which requires a browser environment).
 *
 * @param {Array} receipts - Array of Receipt objects
 * @returns {Object} XLSX workbook
 */
export function buildWorkbook(receipts) {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Receipts — one row per receipt
  const receiptRows = receipts.map(r => ({
    ID: r.id,
    'Store Name': r.store_name ?? '',
    Date: r.date ?? '',
    Time: r.time ?? '',
    'Total Amount': r.total_amount ?? 0,
    Tax: r.tax ?? 0,
    'Payment Method': r.payment_method ?? '',
    Type: r.type ?? '',
    Category: r.category ?? '',
    Confidence: r.confidence ?? 0,
    'Fraud Score': r.fraud_score ?? 0,
    Valid: r.is_valid ? 'Yes' : 'No',
    Summary: r.summary ?? '',
  }));

  const ws1 = XLSX.utils.json_to_sheet(receiptRows);
  XLSX.utils.book_append_sheet(wb, ws1, 'Receipts');

  // Sheet 2: Items — one row per line item across all receipts
  // Only appended when at least one item exists
  const itemRows = receipts.flatMap(r =>
    r.items.map(item => ({
      'Receipt ID': r.id,
      'Store Name': r.store_name ?? '',
      'Item Name': item.name ?? '',
      Quantity: item.quantity ?? 0,
      Price: item.price ?? 0,
    }))
  );

  if (itemRows.length > 0) {
    const ws2 = XLSX.utils.json_to_sheet(itemRows);
    XLSX.utils.book_append_sheet(wb, ws2, 'Items');
  }

  return wb;
}

/**
 * Export an array of receipts to an Excel file and trigger a browser download.
 * Generates two sheets:
 *   - "Receipts": one row per receipt with all top-level fields
 *   - "Items": one row per line item (only included when items exist)
 *
 * @param {Array} receipts - Array of Receipt objects
 */
export function exportReceiptsToExcel(receipts) {
  const wb = buildWorkbook(receipts);

  // Trigger download with a date-stamped filename
  const date = new Date().toISOString().slice(0, 10);
  XLSX.writeFile(wb, `receipts-export-${date}.xlsx`);
}
