import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import AiBadge from './AiBadge';

describe('AiBadge', () => {
  // Helper: render with sensible defaults, allow overrides
  function renderBadge(props = {}) {
    const defaults = {
      isValid: true,
      confidence: 85,
      fraudScore: 10,
      category: 'Food',
    };
    return render(<AiBadge {...defaults} {...props} />);
  }

  it('applies .invalid class to the container when isValid is false', () => {
    const { container } = renderBadge({ isValid: false });
    const badge = container.firstChild;
    expect(badge.className).toMatch(/invalid/);
  });

  it('does NOT apply .invalid class to the container when isValid is true', () => {
    const { container } = renderBadge({ isValid: true });
    const badge = container.firstChild;
    // The badge class should not contain the "invalid" module class
    // (it will contain "badge" but not "invalid")
    expect(badge.className).not.toMatch(/\binvalid\b/);
  });

  it('shows fraud warning chip when fraudScore >= 40', () => {
    const { container } = renderBadge({ fraudScore: 40 });
    // Find the chip that contains "Fraud:"
    const fraudChip = screen.getByText(/Fraud:/);
    expect(fraudChip.className).toMatch(/fraudWarning/);
  });

  it('does NOT show fraud warning chip when fraudScore < 40', () => {
    renderBadge({ fraudScore: 39 });
    const fraudChip = screen.getByText(/Fraud:/);
    expect(fraudChip.className).not.toMatch(/fraudWarning/);
  });

  it('renders all four fields: validity, confidence, fraudScore, category', () => {
    renderBadge({
      isValid: true,
      confidence: 72,
      fraudScore: 5,
      category: 'Travel',
    });

    expect(screen.getByText('✓ Valid')).toBeInTheDocument();
    expect(screen.getByText('Confidence: 72%')).toBeInTheDocument();
    expect(screen.getByText('Fraud: 5')).toBeInTheDocument();
    expect(screen.getByText('Travel')).toBeInTheDocument();
  });

  it('renders "—" for category when category is null', () => {
    renderBadge({ category: null });
    expect(screen.getByText('—')).toBeInTheDocument();
  });

  it('shows "✗ Invalid" text when isValid is false', () => {
    renderBadge({ isValid: false });
    expect(screen.getByText('✗ Invalid')).toBeInTheDocument();
  });
});
