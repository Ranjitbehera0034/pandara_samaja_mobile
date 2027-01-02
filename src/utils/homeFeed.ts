import type { Post } from '../types';

// A failed request is different from a successful response containing no posts.
// Preserve the last in-memory results only for the part that failed to load.
export function mergeHomeFeed(previous: Post[], posts: Post[] | null, notices: Post[] | null) {
  if (posts === null && notices === null) return previous;
  return [
    ...(posts ?? previous.filter(p => !p.id.startsWith('annc_'))),
    ...(notices ?? previous.filter(p => p.id.startsWith('annc_'))),
  ].sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
}
