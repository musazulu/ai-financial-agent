import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import * as fc from 'fast-check';
import ItemsTable from './ItemsTable';

// ---------------------------------------------------------------------------
// Unit tests
// ---------------------------------------------------------------------------
describe('ItemsTable', () => {
  it('renders "No line items found" when items is an empty array', () => {
    render(<ItemsTable items={[]} />);
    expect(screen.getByText('No line items found')).toBeInTheDocument();
  });

  it('renders "No line items found" when items is undefined', () => {
    render(<ItemsTable />);
    expect(screen.getByText('No line items found')).toBeInTheDocument();
  });

  it('always renders the table header row with Name, Quantity, Price columns', () => {
    render(<ItemsTable items={[]} />);
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Quantity')).toBeInTheDocument();
    expect(screen.getByText('Price')).toBeInTheDocument();
  });

  it('renders the correct number of rows for a given items array', () => {
    const items = [
      { name: 'Apple', quantity: 2, price: 1.5 },
      { name: 'Bread', quantity: 1, price: 2.99 },
      { name: 'Milk', quantity: 3, price: 0.89 },
    ];
    render(<ItemsTable items={items} />);
    // tbody rows — one per item
    const rows = screen.getAllByRole('row');
    // rows includes the header row, so total = items.length + 1
    expect(rows).toHaveLength(items.length + 1);
  });

  it('renders item name, quantity, and price correctly', () => {
    const items = [{ name: 'Coffee', quantity: 2, price: 3.5 }];
    render(<ItemsTable items={items} />);
    expect(screen.getByText('Coffee')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('$3.50')).toBeInTheDocument();
  });

  it('formats price as $X.XX', () => {
    const items = [{ name: 'Widget', quantity: 1, price: 10 }];
    render(<ItemsTable items={items} />);
    expect(screen.getByText('$10.00')).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Property-based tests
// ---------------------------------------------------------------------------

// Feature: receipt-frontend-dashboard, Property 7: Items table row count matches items array
describe('ItemsTable — Property 7: Items table row count matches items array', () => {
  it('data row count equals N and each row has correct name/quantity/price for any non-empty items array', () => {
    // Validates: Requirements 3.4
    const itemArbitrary = fc.record({
      name: fc.stringMatching(/^[A-Za-z0-9 ]{1,30}$/),
      quantity: fc.integer({ min: 1, max: 999 }),
      price: fc.float({ min: 0, max: 9999, noNaN: true }),
    });

    fc.assert(
      fc.property(
        fc.array(itemArbitrary, { minLength: 1, maxLength: 20 }),
        (items) => {
          const { container, unmount } = render(<ItemsTable items={items} />);

          // All rows including header
          const allRows = container.querySelectorAll('tr');
          // Header row + N data rows
          expect(allRows).toHaveLength(items.length + 1);

          // Verify each data row has correct name, quantity, and price
          const dataRows = container.querySelectorAll('tbody tr');
          expect(dataRows).toHaveLength(items.length);

          dataRows.forEach((row, i) => {
            const cells = row.querySelectorAll('td');
            expect(cells[0].textContent).toBe(items[i].name);
            expect(cells[1].textContent).toBe(String(items[i].quantity));
            expect(cells[2].textContent).toBe(`$${Number(items[i].price).toFixed(2)}`);
          });

          unmount();
        }
      )
    );
  });
});
