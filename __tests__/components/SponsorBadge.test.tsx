import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import SponsorBadge from '@/components/SponsorBadge';

describe('SponsorBadge', () => {
  it('renders nothing without a signal', () => {
    const { container } = render(<SponsorBadge signal={false} />);
    expect(container.firstChild).toBeNull();
  });

  // The signal is a heuristic (known-sponsor list or wording in the ad), so the
  // badge must not promise that this role will be sponsored.
  it('labels the signal as a likelihood, not a promise', () => {
    render(<SponsorBadge signal />);
    expect(screen.getByText('Likely sponsor')).toBeTruthy();
    expect(screen.queryByText('Sponsors visa')).toBeNull();
  });

  it('tells the user to confirm sponsorship with the employer', () => {
    render(<SponsorBadge signal />);
    expect(screen.getByTitle(/confirm with the employer/i)).toBeTruthy();
  });
});
