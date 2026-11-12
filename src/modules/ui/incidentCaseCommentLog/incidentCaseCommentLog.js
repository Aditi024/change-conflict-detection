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
            const failed = p.rows.length - sent;
            const preview = p.commentBody.length > 80 ? `${p.commentBody.slice(0, 80)}…` : p.commentBody;
            return {
                postKey: p.postKey,
                visibilityLabel: p.isPublished ? 'Public' : 'Internal',
                heading: `${p.postedBy} · ${p.postedDate}`,
                counts: `${sent} sent${failed ? `, ${failed} failed` : ''}`,
                rows: p.rows.map((r) => ({ ...r, id: `${p.postKey}-${r.caseId}`, preview })),
            };
        });
    }

    handleCompose() {
        this.dispatchEvent(new CustomEvent('compose'));
    }
}
