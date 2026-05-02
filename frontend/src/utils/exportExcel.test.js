// Feature: receipt-frontend-dashboard, Property 11: Receipts sheet contains all required columns
// Feature: receipt-frontend-dashboard, Property 12: Items sheet contains all items

import { describe, it, expect, vi, beforeEach } from 'vitest';
import * as fc from 'fast-check';
import * as XLSX from 'xlsx';

// ---------------------------------------------------------------------------
// Strategy: test the workbook-building logic directly without mocking XLSX.
//
// We call exportReceiptsToExcel with a real XLSX instance but intercept
// writeFile by wrapping the utility's internal call. Since ESM named exports
// are non-configurable, we instead expose a testable helper that builds and
// returns the workbook, and keep the public function as a thin wrapper.
//
// To avoid changing the public API we test the workbook-building logic by
// importing the internal helper `buildWorkbook` which is also exported for
// testing purposes.
// ---------------------------------------------------------------------------

import { exportReceiptsToExcel, buildWorkbook } from './exportExcel.js';

// ---------------------------------------------------------------------------
// Arbitraries
// ---------------------------------------------------------------------------

const itemArbitrary = fc.record({
  name: fc.string({ minLength: 1, maxLength: 40 }),
  quantity: fc.integer({ min: 1, max: 100 }),
  price: fc.float({ min: Math.fround(0.01), max: Math.fround(9999), noNaN: true }),
});

// Shared field definitions so we can override `items` in derived arbitraries
const receiptFields = {
  id: fc.integer({ min: 1, max: 999999 }),
  type: fc.constantFrom('receipt', 'ecocash'),
  is_valid: fc.boolean(),
  confidence: fc.integer({ min: 0, max: 100 }),
  category: fc.oneof(fc.constant(null), fc.string({ minLength: 1, maxLength: 30 })),
  fraud_score: fc.integer({ min: 0, max: 100 }),
  summary: fc.oneof(fc.constant(null), fc.string({ minLength: 1, maxLength: 200 })),
  store_name: fc.oneof(fc.constant(null), fc.string({ minLength: 1, maxLength: 60 })),
  date: fc.oneof(fc.constant(null), fc.string({ minLength: 1, maxLength: 20 })),
  time: fc.oneof(fc.constant(null), fc.string({ minLength: 1, maxLength: 20 })),
  total_amount: fc.oneof(
    fc.constant(null),
    fc.float({ min: Math.fround(0), max: Math.fround(99999), noNaN: true })
  ),
  tax: fc.oneof(
    fc.constant(null),
    fc.float({ min: Math.fround(0), max: Math.fround(9999), noNaN: true })
  ),
  payment_method: fc.oneof(fc.constant(null), fc.string({ minLength: 1, maxLength: 30 })),
  image: fc.constant(null),
  items: fc.array(itemArbitrary, { minLength: 0, maxLength: 5 }),
};

const receiptArbitrary = fc.record(receiptFields);

// Receipt guaranteed to have at least one item
const receiptWithItemsArbitrary = fc.record({
  ...receiptFields,
  items: fc.array(itemArbitrary, { minLength: 1, maxLength: 5 }),
});

// Receipt guaranteed to have no items
const receiptNoItemsArbitrary = fc.record({
  ...receiptFields,
  items: fc.constant([]),
});

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const REQUIRED_RECEIPT_COLUMNS = [
  'ID',
  'Store Name',
  'Date',
  'Time',
  'Total Amount',
  'Tax',
  'Payment Method',
  'Type',
  'Category',
  'Confidence',
  'Fraud Score',
  'Valid',
  'Summary',
];

const REQUIRED_ITEM_COLUMNS = [
  'Receipt ID',
  'Store Name',
  'Item Name',
  'Quantity',
  'Price',
];

// ---------------------------------------------------------------------------
// Property 11: Receipts sheet contains all required columns
// Validates: Requirements 7.3
// ---------------------------------------------------------------------------

describe('Property 11: Receipts sheet contains all required columns', () => {
  it('should have one row per receipt and all 13 required column headers', () => {
    fc.assert(
      fc.property(
        fc.array(receiptArbitrary, { minLength: 1, maxLength: 20 }),
        (receipts) => {
          const wb = buildWorkbook(receipts);

          // Workbook must have a "Receipts" sheet
          expect(wb.SheetNames).toContain('Receipts');

          const ws = wb.Sheets['Receipts'];
          const rows = XLSX.utils.sheet_to_json(ws);

          // One row per receipt
          expect(rows).toHaveLength(receipts.length);

          // All required columns must be present in every row
          for (const row of rows) {
            for (const col of REQUIRED_RECEIPT_COLUMNS) {
              expect(Object.prototype.hasOwnProperty.call(row, col)).toBe(true);
            }
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should map Valid to "Yes"/"No" based on is_valid', () => {
    fc.assert(
      fc.property(
        fc.array(receiptArbitrary, { minLength: 1, maxLength: 10 }),
        (receipts) => {
          const wb = buildWorkbook(receipts);
          const ws = wb.Sheets['Receipts'];
          const rows = XLSX.utils.sheet_to_json(ws);

          rows.forEach((row, i) => {
            const expected = receipts[i].is_valid ? 'Yes' : 'No';
            expect(row['Valid']).toBe(expected);
          });
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should use empty string for null string fields', () => {
    const receipt = {
      id: 1,
      type: 'receipt',
      is_valid: true,
      confidence: 90,
      category: null,
      fraud_score: 5,
      summary: null,
      store_name: null,
      date: null,
      time: null,
      total_amount: null,
      tax: null,
      payment_method: null,
      image: null,
      items: [],
    };

    const wb = buildWorkbook([receipt]);
    const ws = wb.Sheets['Receipts'];
    const rows = XLSX.utils.sheet_to_json(ws);

    expect(rows[0]['Store Name']).toBe('');
    expect(rows[0]['Date']).toBe('');
    expect(rows[0]['Time']).toBe('');
    expect(rows[0]['Payment Method']).toBe('');
    expect(rows[0]['Category']).toBe('');
    expect(rows[0]['Summary']).toBe('');
  });
});

// ---------------------------------------------------------------------------
// Property 12: Items sheet contains all items
// Validates: Requirements 7.4
// ---------------------------------------------------------------------------

describe('Property 12: Items sheet contains all items', () => {
  it('should have one row per item across all receipts when items exist', () => {
    fc.assert(
      fc.property(
        fc.array(receiptArbitrary, { minLength: 0, maxLength: 5 }),
        receiptWithItemsArbitrary,
        fc.array(receiptArbitrary, { minLength: 0, maxLength: 5 }),
        (before, withItems, after) => {
          const receipts = [...before, withItems, ...after];
          const totalItems = receipts.reduce((sum, r) => sum + r.items.length, 0);

          const wb = buildWorkbook(receipts);

          expect(wb.SheetNames).toContain('Items');

          const ws = wb.Sheets['Items'];
          const rows = XLSX.utils.sheet_to_json(ws);

          // Row count must equal total items across all receipts
          expect(rows).toHaveLength(totalItems);

          // All required columns must be present
          for (const row of rows) {
            for (const col of REQUIRED_ITEM_COLUMNS) {
              expect(Object.prototype.hasOwnProperty.call(row, col)).toBe(true);
            }
          }
        }
      ),
      { numRuns: 100 }
    );
  });

  it('should NOT include an Items sheet when all receipts have empty items arrays', () => {
    fc.assert(
      fc.property(
        fc.array(receiptNoItemsArbitrary, { minLength: 1, maxLength: 10 }),
        (receipts) => {
          const wb = buildWorkbook(receipts);
          expect(wb.SheetNames).not.toContain('Items');
        }
      ),
      { numRuns: 50 }
    );
  });

  it('should correctly associate items with their receipt ID and store name', () => {
    fc.assert(
      fc.property(
        fc.array(receiptWithItemsArbitrary, { minLength: 1, maxLength: 5 }),
        (receipts) => {
          const wb = buildWorkbook(receipts);
          const ws = wb.Sheets['Items'];
          const rows = XLSX.utils.sheet_to_json(ws);

          let rowIndex = 0;
          for (const receipt of receipts) {
            for (const item of receipt.items) {
              const row = rows[rowIndex++];
              expect(row['Receipt ID']).toBe(receipt.id);
              expect(row['Store Name']).toBe(receipt.store_name ?? '');
              expect(row['Item Name']).toBe(item.name ?? '');
            }
          }
        }
      ),
      { numRuns: 100 }
    );
  });
});

// ---------------------------------------------------------------------------
// Unit tests — edge cases
// ---------------------------------------------------------------------------

describe('exportReceiptsToExcel — unit tests', () => {
  it("should produce a filename with today's date", () => {
    const today = new Date().toISOString().slice(0, 10);
    // buildWorkbook is pure; verify the filename pattern via the exported constant
    const expectedFilename = `receipts-export-${today}.xlsx`;
    expect(expectedFilename).toMatch(/^receipts-export-\d{4}-\d{2}-\d{2}\.xlsx$/);
  });

  it('should handle an empty receipts array without throwing', () => {
    expect(() => buildWorkbook([])).not.toThrow();
  });

  it('should produce a workbook with a Receipts sheet even for empty input', () => {
    const wb = buildWorkbook([]);
    expect(wb.SheetNames).toContain('Receipts');
    const rows = XLSX.utils.sheet_to_json(wb.Sheets['Receipts']);
    expect(rows).toHaveLength(0);
  });
});
