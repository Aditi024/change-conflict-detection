/**
 * Shared Case Comment posts, so Maria (Incident), Rebecca (Case) and Michael (Portal)
 * see the same propagation. Lives outside the pages so batching continues when the
 * demo view changes.
 */

export const INCIDENT_AUTHOR = 'Maria Chen';

const SEED_POSTS = [
    {
        postKey: 'a1b2c3d4-0001',
        postedBy: INCIDENT_AUTHOR,
        postedDate: 'Today, 09:14',
        isPublished: false,
        commentBody: 'Root cause identified in the Bangalore edge router. ETA for fix 18:00 UTC.',
        rows: [
            { caseId: '00001024', status: 'Sent', failureReason: '' },
            { caseId: '00001018', status: 'Sent', failureReason: '' },
            { caseId: '00001021', status: 'Failed', failureReason: 'Insufficient access' },
        ],
    },
];

let posts = SEED_POSTS;
let timer;
const listeners = new Set();

function emit() {
    listeners.forEach((fn) => fn(posts));
}

export function getPosts() {
    return posts;
}

export function subscribePosts(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
}

export function addPost(post) {
    posts = [post, ...posts];
    emit();
}

/** Simulates the async fan-out: each tick finishes one batch of queued Cases. */
export function runBatches(postKey, onDone) {
    const total = posts.find((p) => p.postKey === postKey)?.rows.length ?? 0;
    const batch = Math.max(1, Math.ceil(total / 3));
    clearInterval(timer);
    timer = setInterval(() => {
        posts = posts.map((p) => {
            if (p.postKey !== postKey) return p;
            let left = batch;
            const rows = p.rows.map((r) => (r.status === 'Queued' && left-- > 0 ? { ...r, status: 'Sent' } : r));
            return { ...p, rows };
        });
        emit();
        const post = posts.find((p) => p.postKey === postKey);
        if (post.rows.every((r) => r.status === 'Sent')) {
            clearInterval(timer);
            onDone?.(post);
        }
    }, 700);
}

/** Posts that landed on one Case, newest first. `publicOnly` is what a portal contact can see. */
export function postsForCase(caseId, publicOnly = false) {
    return posts
        .filter((p) => (!publicOnly || p.isPublished) && p.rows.some((r) => r.caseId === caseId && r.status === 'Sent'))
        .map((p) => ({ postKey: p.postKey, isPublished: p.isPublished, body: p.commentBody, postedBy: p.postedBy, postedDate: p.postedDate }));
}
