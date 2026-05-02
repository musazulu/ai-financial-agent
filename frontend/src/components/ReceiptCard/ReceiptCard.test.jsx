import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import * as fc from 'fast-check';
import ReceiptCard from './ReceiptCard';

// ---------------------------------------------------------------------------
// Helper: build a receipt object with sensible defaults, allow overrides
// ---------------------------------------------------------------------------
function makeReceipt(overrides = {}) {
  return {
    id: 1,
    type: 'receipt',
    store_name: 'Test Store',
    date: '2024-01-15',
    time: '10:30:00',
    total_amount: 42.5,
    is_valid: true,
    confidence: 90,
    fraud_score: 5,
    category: 'Food',
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Unit tests
// ---------------------------------------------------------------------------
describe('ReceiptCard', () => {
  it('renders "Unknown Store" when store_name is null', () => {
    render(<ReceiptCard receipt={makeReceipt({ store_name: null })} onClick={() => {}} />);
    expect(screen.getByText('Unknown Store')).toBeInTheDocument();
  });

  it('renders "Unknown Store" when store_name is empty string', () => {
    render(<ReceiptCard receipt={makeReceipt({ store_name: '' })} onClick={() => {}} />);
    expect(screen.getByText('Unknown Store')).toBeInTheDocument();
  });

  it('renders "—" when total_amount is null', () => {
    render(<ReceiptCard receipt={makeReceipt({ total_amount: null })} onClick={() => {}} />);
    // The amount "—" appears in the amount div; AiBadge may also render "—" for category
    const dashes = screen.getAllByText('—');
    expect(dashes.length).toBeGreaterThan(0);
  });

  it('renders formatted amount when total_amount is a number (42.5 → "$42.50")', () => {
    render(<ReceiptCard receipt={makeReceipt({ total_amount: 42.5 })} onClick={() => {}} />);
    expect(screen.getByText('$42.50')).toBeInTheDocument();
  });

  it('calls onClick when the card is clicked', async () => {
    const handleClick = vi.fn();
    render(<ReceiptCard receipt={makeReceipt()} onClick={handleClick} />);
    await userEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('calls onClick when Enter key is pressed', async () => {
    const handleClick = vi.fn();
    render(<ReceiptCard receipt={makeReceipt()} onClick={handleClick} />);
    const card = screen.getByRole('button');
    card.focus();
    await userEvent.keyboard('{Enter}');
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('calls onClick when Space key is pressed', async () => {
    const handleClick = vi.fn();
    render(<ReceiptCard receipt={makeReceipt()} onClick={handleClick} />);
    const card = screen.getByRole('button');
    card.focus();
    await userEvent.keyboard(' ');
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('renders the receipt type label', () => {
    render(<ReceiptCard receipt={makeReceipt({ type: 'receipt' })} onClick={() => {}} />);
    expect(screen.getByText('receipt')).toBeInTheDocument();
  });

  it('renders "ecocash" type label for ecocash receipts', () => {
    render(<ReceiptCard receipt={makeReceipt({ type: 'ecocash' })} onClick={() => {}} />);
    expect(screen.getByText('ecocash')).toBeInTheDocument();
  });
});

// ---------------------------------------------------------------------------
// Property-based tests
// ---------------------------------------------------------------------------

// Feature: receipt-frontend-dashboard, Property 2: Store name fallback
describe('ReceiptCard — Property 2: Store name fallback', () => {
  it('displays "Unknown Store" for null/empty store_name, actual name otherwise', () => {
    // Validates: Requirements 2.1
    // Use alphanumeric strings to avoid special characters and whitespace
    // edge cases that complicate DOM text matching.
    const nonEmptyName = fc.stringMatching(/^[A-Za-z0-9]{1,40}$/);

    fc.assert(
      fc.property(
        fc.oneof(
          fc.constant(null),
          fc.constant(''),
          nonEmptyName
        ),
        (storeName) => {
          const { container, unmount } = render(
            <ReceiptCard receipt={makeReceipt({ store_name: storeName })} onClick={() => {}} />
          );
          const storeDiv = container.querySelector('[class*="storeName"]');
          if (!storeName) {
            expect(storeDiv.textContent).toBe('Unknown Store');
          } else {
            expect(storeDiv.textContent).toBe(storeName);
          }
          unmount();
        }
      )
    );
  });
});

// Feature: receipt-frontend-dashboard, Property 3: Currency formatting
describe('ReceiptCard — Property 3: Currency formatting', () => {
  it('displays total_amount as $X.XX for any non-null numeric value', () => {
    // Validates: Requirements 2.3
    fc.assert(
      fc.property(
        fc.float({ min: 0, max: 99999, noNaN: true }),
        (amount) => {
          const { container, unmount } = render(
            <ReceiptCard receipt={makeReceipt({ total_amount: amount })} onClick={() => {}} />
          );
          const expected = `$${Number(amount).toFixed(2)}`;
          const amountDiv = container.querySelector('[class*="amount"]');
          expect(amountDiv.textContent).toBe(expected);
          unmount();
        }
      )
    );
  });
});
