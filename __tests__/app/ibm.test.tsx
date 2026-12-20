import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import LearnIBMPage from '@/app/learn/ibm/page';

vi.mock('next/image', () => ({ default: () => null }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const video = { title: 'Cloud basics', id: 'abcdefghijk', publishedAt: '2026-01-01' };
const guide = { summary: 'Cloud overview', keyConcepts: [], coreInsights: [] };
const click = async (name: RegExp) => fireEvent.click(await screen.findByRole('button', { name }));

it('recovers from unavailable videos, a streamed error and an empty quiz, and reports unsaved scores', async () => {
  const fetchMock = vi.fn()
    .mockResolvedValueOnce(new Response(null, { status: 503 }))
    .mockResolvedValueOnce(Response.json({ progress: [] }))
    .mockResolvedValueOnce(Response.json({ videos: [video] }))
    .mockResolvedValueOnce(Response.json({ error: 'busy' }))
    .mockResolvedValueOnce(Response.json(guide))
    .mockResolvedValueOnce(Response.json({ questions: [] }))
    .mockResolvedValueOnce(Response.json({ questions: [{ q: 'Pick one', options: ['Yes', 'No'], answer: 0 }] }))
    .mockResolvedValueOnce(new Response(null, { status: 401 }));
  vi.stubGlobal('fetch', fetchMock);
  render(<LearnIBMPage />);
  await click(/Retry videos/);
  await click(/Cloud basics/);
  await click(/Retry guide/);
  await screen.findByText(guide.summary);
  await click(/Quiz/);
  await click(/Retry quiz/);
  await click(/Yes/);
  await click(/See results/);
  await screen.findByText(/Sign in to save/);
  await click(/Back to videos/);
  expect(screen.queryByText('100%')).toBeNull();
});

it('keeps existing videos and retries the same page after a network failure', async () => {
  const fetchMock = vi.fn()
    .mockResolvedValueOnce(Response.json({ videos: [video], nextPageToken: 'a+b' }))
    .mockResolvedValueOnce(Response.json({ progress: [] }))
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(Response.json({ videos: [{ ...video, id: 'another', title: 'Networking' }] }));
  vi.stubGlobal('fetch', fetchMock);
  render(<LearnIBMPage />);
  await click(/Load more/);
  await click(/Retry videos/);
  await screen.findByText('Networking');
  expect(screen.getByText(video.title)).toBeTruthy();
  expect(fetchMock.mock.calls[3][0]).toBe('/api/learn/videos?pageToken=a%2Bb');
});
