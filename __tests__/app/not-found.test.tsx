import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import NotFound, { metadata } from '@/app/not-found';

it('has a clean title that leaves the brand to the root layout', () => {
  expect(metadata.title).toBe('Page not found');
});

it('says what happened and sends people to the jobs board first', () => {
  render(<NotFound />);
  expect(screen.getByRole('heading', { level: 1, name: 'This page has gone bush.' })).toBeVisible();
  expect(screen.getByText(/Page not found/)).toBeVisible();
  const links = screen.getAllByRole('link');
  expect(links[0]).toHaveAccessibleName('Browse jobs');
  expect(links[0]).toHaveAttribute('href', '/jobs');
  expect(links[1]).toHaveAccessibleName('Back to home');
  expect(links[1]).toHaveAttribute('href', '/');
});

it('lists the core pages in a labelled nav, without nesting links', () => {
  const { container } = render(<NotFound />);
  const nav = screen.getByRole('navigation', { name: 'Or pick another track' });
  expect(within(nav).getAllByRole('link').map(link => link.getAttribute('href')))
    .toEqual(['/jobs', '/au-insights', '/resume-analyser', '/posts']);
  expect(container.querySelector('a a, a button, button a')).toBeNull();
});

it('keeps the wildlife scene decorative and on theme tokens', async () => {
  const { container } = render(<NotFound />);
  await waitFor(() => expect(container.querySelector('svg.not-found-art')).not.toBeNull());
  for (const svg of container.querySelectorAll('svg')) {
    expect(svg).toHaveAttribute('aria-hidden', 'true');
    expect(svg.closest('a, button')).toBeNull();
    expect(svg.outerHTML).not.toMatch(/(?:fill|stroke)="#/);
    expect(svg.outerHTML).not.toMatch(/NaN|undefined/);
  }
});

it('stays a server component, with the scene behind a lazy boundary', () => {
  expect(readFileSync('app/not-found.tsx', 'utf8')).not.toContain('use client');
  // A direct import would put the whole SVG in every page's payload.
  expect(readFileSync('components/NotFoundWildlife.tsx', 'utf8')).toContain("dynamic(() => import('./NotFoundWildlifeScene'))");
});
