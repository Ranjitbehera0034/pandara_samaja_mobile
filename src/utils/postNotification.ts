// Both the notification inbox and the OS pass identifiers, never post data.
export function postTarget(type: unknown, id: unknown) {
  if (type !== 'like' && type !== 'comment' && type !== 'new_post') return null;
  if (typeof id !== 'string' && typeof id !== 'number') return null;
  const postId = String(id);
  if (!/^[a-zA-Z0-9_-]{1,100}$/.test(postId)) return null;
  return { postId, openComments: type === 'comment' };
}

type Target = NonNullable<ReturnType<typeof postTarget>>;
type OpenPost = (target: Target) => void;
let open: OpenPost | undefined;
let pending: { target: Target; expires: number } | undefined;

// The member navigator isn't mounted during splash, OTP or biometric lock.
// Keep only the newest tap briefly, without persisting any notification text.
export function openNotificationPost(target: Target) {
  if (open) open(target);
  else pending = { target, expires: Date.now() + 90_000 };
}

export function listenForPostTaps(handler: OpenPost) {
  open = handler;
  const tap = pending;
  pending = undefined;
  if (tap && tap.expires > Date.now()) handler(tap.target);
  return () => { if (open === handler) open = undefined; };
}

type Row = { id: string | number; moderation_status?: string | null };
type Page = { success: boolean; posts: Row[] };

// The portal exposes a paginated, moderated feed only. /posts/:id serves
// announcements in another ID namespace. Bound lookup traffic per tap and
// let members decide whether to search further for an older post.
export async function findVisiblePost(
  id: string, fromPage: number, signal: AbortSignal,
  fetchPage: (page: number, limit: number, signal: AbortSignal) => Promise<Page>,
) {
  const limit = 25;
  for (let page = fromPage; page < fromPage + 3; page++) {
    if (signal.aborted) return null;
    const { success, posts } = await fetchPage(page, limit, signal);
    if (signal.aborted) return null;
    if (!success || !Array.isArray(posts)) throw new Error('Feed unavailable');
    const post = posts.find(row => row.id != null && String(row.id) === id);
    if (post && (post.moderation_status == null || post.moderation_status === 'visible')) {
      return { post, nextPage: null };
    }
    if (post || posts.length < limit) return { post: null, nextPage: null };
  }
  return { post: null, nextPage: fromPage + 3 };
}
