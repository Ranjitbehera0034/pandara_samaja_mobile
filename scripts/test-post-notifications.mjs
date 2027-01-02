import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
require.extensions['.ts'] = (mod, file) => {
  mod._compile(ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
  }).outputText, file);
};
const { feedTarget, findVisiblePost, listenForFeedTaps, openFeedTarget } =
  require('../src/utils/postNotification.ts');
const like = feedTarget('like', 41);
const comment = feedTarget('comment', '52');
assert.deepEqual(like, { screen: 'PostDetail', params: { postId: '41', openComments: false } });
assert.deepEqual(comment, { screen: 'PostDetail', params: { postId: '52', openComments: true } });
assert.equal(feedTarget('new_post', 41).params.postId, '41');
for (const id of [null, undefined, {}, '', 'a/b']) assert.equal(feedTarget('comment', id), null);
const job = feedTarget('new_job', '12');
assert.deepEqual(job, { screen: 'JobDetail', params: { id: '12' } });
assert.deepEqual(feedTarget('job_deadline_reminder', 12), job);
for (const id of [undefined, 'a/b', {}]) assert.equal(feedTarget('new_job', id).screen, 'Jobs');
assert.equal(feedTarget('message', 12), null);

const received = [];
openFeedTarget(like);
openFeedTarget(comment);
const stop = listenForFeedTaps(target => received.push(target));
assert.deepEqual(received, [comment]);
openFeedTarget(like);
stop();
listenForFeedTaps(target => received.push(target))();
assert.deepEqual(received, [comment, like]);
openFeedTarget(comment);
openFeedTarget(job);
listenForFeedTaps(target => received.push(target))();
listenForFeedTaps(target => received.push(target))();
assert.deepEqual(received, [comment, like, job]);
const now = Date.now;
openFeedTarget(job);
Date.now = () => now() + 91000;
listenForFeedTaps(target => received.push(target))();
Date.now = now;
assert.deepEqual(received, [comment, like, job]);

const { signal } = new AbortController();
const calls = [];
const fetchPage = async (page, size) => {
  calls.push(page);
  return { success: true, posts: Array.from({ length: size }, (_, i) => ({ id: (page - 1) * size + i + 1 })) };
};
assert.equal((await findVisiblePost('41', 1, signal, fetchPage)).post.id, 41);
assert.deepEqual(calls, [1, 2]);
const first = await findVisiblePost('100', 1, signal, fetchPage);
assert.equal(first.nextPage, 4);
assert.equal((await findVisiblePost('100', first.nextPage, signal, fetchPage)).post.id, 100);
for (const posts of [[], [{ id: 42 }], [{ id: '41', moderation_status: 'hidden' }]]) {
  assert.deepEqual(await findVisiblePost('41', 1, signal, async () => ({ success: true, posts })),
    { post: null, nextPage: null });
}
await assert.rejects(findVisiblePost('41', 1, signal, async () => { throw new Error('offline'); }), /offline/);
const cancelled = new AbortController();
assert.equal(await findVisiblePost('41', 1, cancelled.signal, async () => {
  cancelled.abort();
  return { success: true, posts: [{ id: 41 }] };
}), null);
console.log('Post and job targets, deferred taps, expiry, paging, visibility, cancellation and network failures passed');
