import { afterEach, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import StudySession from '@/app/learn/youtube/[videoId]/StudySession';

vi.mock('next/navigation', () => ({ useParams: () => ({ videoId: 'abcdefghijk' }) }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

it('lets a learner retry an offline guide and a failed quiz and reach the first question', async () => {
  const guide = { summary: 'Cloud overview', keyConcepts: [], sections: [], useCases: [], coreInsights: [], studyTips: [] };
  vi.stubGlobal('fetch', vi.fn()
    .mockRejectedValueOnce(new Error('offline'))
    .mockResolvedValueOnce(Response.json(guide))
    .mockResolvedValueOnce(Response.json({ questions: [] }))
    .mockResolvedValueOnce(Response.json({ questions: [{ q: 'Is this a cloud?', options: ['Yes', 'No'], answer: 0 }] })));
  render(<StudySession initialQuiz={[]} initialMeta={{
    id: 'abcdefghijk', title: 'Cloud', channelTitle: 'Tech', thumbnail: '', duration: 'PT2M',
  }} />);
  fireEvent.click(await screen.findByText('Try again'));
  await screen.findByText('Cloud overview');
  fireEvent.click(screen.getByRole('button', { name: /Quiz/ }));
  fireEvent.click(await screen.findByText(/Start quiz/));
  await screen.findByText(/Could not load the quiz/);
  fireEvent.click(screen.getByText(/Start quiz/));
  expect(await screen.findByText('Is this a cloud?')).toBeVisible();
});
