import type { NextRequest } from 'next/server';
import { handleGithotVideoRequest } from '@/lib/githot-videos';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type RouteContext = { params: Promise<{ slug: string }> };

export async function GET(request: NextRequest, { params }: RouteContext) {
  const { slug } = await params;
  return handleGithotVideoRequest(slug, {
    method: 'GET',
    rangeHeader: request.headers.get('range'),
    ifNoneMatch: request.headers.get('if-none-match'),
  });
}

export async function HEAD(request: NextRequest, { params }: RouteContext) {
  const { slug } = await params;
  return handleGithotVideoRequest(slug, {
    method: 'HEAD',
    rangeHeader: request.headers.get('range'),
    ifNoneMatch: request.headers.get('if-none-match'),
  });
}
