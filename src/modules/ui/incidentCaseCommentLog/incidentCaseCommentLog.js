import { LightningElement, api } from 'lwc';

const COLUMNS = [
    { label: 'Case', fieldName: 'caseId', type: 'text', initialWidth: 110 },
    { label: 'Status', fieldName: 'status', type: 'text', initialWidth: 90 },
    { label: 'Comment', fieldName: 'preview', type: 'text' },
    { label: 'Failure Reason', fieldName: 'failureReason', type: 'text' },
];

/**
 * Related list of Incident Case Comment audit rows, grouped by post (PostKey).
 * `posts`: [{ postKey, postedBy, postedDate, isPublished, commentBody, rows: [{ caseId, status, failureReason }] }]
 */
export default class IncidentCaseCommentLog extends LightningElement {
    @api posts = [];
    columns = COLUMNS;

    get hasPosts() {
        return this.posts.length > 0;
    }

    get title() {
        const rows = this.posts.reduce((n, p) => n + p.rows.length, 0);
        return `Related Case Comments (${rows})`;
    }

    get summary() {
        return `${this.posts.length} ${this.posts.length === 1 ? 'post' : 'posts'} · newest first`;
    }

    get viewPosts() {
        return this.posts.map((p) => {
            const sent = p.rows.filter((r) => r.status === 'Sent').length;
            const queued = p.rows.filter((r) => r.status === 'Queued').length;
            const failed = p.rows.length - sent - queued;
            const audience = p.isPublished ? 'External, published to Case Contacts' : 'Internal, agents only';
            const preview = p.commentBody.length > 80 ? `${p.commentBody.slice(0, 80)}…` : p.commentBody;
            return {
                postKey: p.postKey,
                visibilityLabel: p.isPublished ? 'Public' : 'Internal',
                heading: `${p.postedBy} · ${p.postedDate}`,
                counts: `${sent} sent${queued ? `, ${queued} queued` : ''}${failed ? `, ${failed} failed` : ''}`,
                audit: `${audience} · ${p.rows.length} Cases · Post ID ${p.postKey}`,
                isPosting: queued > 0,
                progress: Math.round((sent / p.rows.length) * 100),
                rows: p.rows.map((r) => ({ ...r, id: `${p.postKey}-${r.caseId}`, preview })),
            };
        });
    }

    handleViewOutcome(event) {
        this.dispatchEvent(new CustomEvent('viewoutcome', { detail: { postKey: event.target.dataset.postKey } }));
    }

    handleCompose() {
        this.dispatchEvent(new CustomEvent('compose'));
    }
}
