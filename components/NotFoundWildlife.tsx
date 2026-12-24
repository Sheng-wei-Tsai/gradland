'use client';

import dynamic from 'next/dynamic';

/**
 * Next puts the root not-found page inside every route's payload. Loading the
 * scene through this boundary keeps its paths out of all the other pages; it is
 * still part of the server-rendered HTML on a real 404.
 */
export default dynamic(() => import('./NotFoundWildlifeScene'));
