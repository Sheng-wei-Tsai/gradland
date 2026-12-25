// Text alternatives for the silent application tracker walkthroughs.
export const transcripts: Record<string, string> = {
  'ai-engineer': 'An applicant asks how often they can work from home. An archived advert for job 42 says five days. Filtering to the current 18 May advert changes the answer to two days. The assistant cites that revision. When the current source disappears it asks a human instead of guessing.',
  frontend: 'The browser sends request 01 for Sydney, then request 02 for Perth. Perth arrives first. Its ID matches the latest request, so the browser shows Perth jobs. When Sydney arrives, the same check rejects the stale response.',
  fullstack: 'The applicant confirms they submitted. The server checks that they own the record before changing Saved to Applied in the database. The browser shows Applied after a successful response. If the save fails, offer a retry.',
  backend: 'The client sends a POST with key K7 scoped to the user and submission. The API saves K7 and record 42 together, but the reply gets lost. The client retries with K7. The API checks the payload matches and returns record 42 again. Two attempts create one application.',
  'data-engineer': 'The log shows two Apply clicks and two confirmations for application A. Count clicks separately. Filter to confirmations, then count distinct application IDs. Both confirmations refer to A, giving one unique confirmed submission.',
  devops: 'Deploy v2 with the last healthy build, v1, ready to restore. Repeated 503 responses from /health trigger a halt. Roll back to the compatible v1 build. Verify that /health returns 200 and test a user journey before closing the incident.',
};
