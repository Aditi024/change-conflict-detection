import { LightningElement } from 'lwc';
import { INCIDENT, RELATED_CASES } from 'data/demo';
import { getPosts, subscribePosts, postsForCase } from 'data/caseComments';

const CASE_ID = '00001024';

/** Rebecca's view: the Case record, with Incident updates arriving in the feed. */
export default class CaseRecord extends LightningElement {
    static renderMode = 'light';
    _unsub;
    posts = getPosts();

    connectedCallback() {
        this._unsub = subscribePosts((posts) => {
            this.posts = posts;
        });
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    get caseRecord() {
        return RELATED_CASES.find((c) => c.id === CASE_ID);
    }

    get incident() {
        return INCIDENT;
    }

    get updates() {
        // Reading this.posts makes the getter re-run when the shared store changes.
        return this.posts && postsForCase(CASE_ID).map((p) => ({
            key: p.postKey,
            badge: p.isPublished ? 'Public' : 'Internal',
            badgeClass: p.isPublished ? 'slds-badge slds-theme_success' : 'slds-badge',
            from: `From ${INCIDENT.number}`,
            meta: `${p.postedBy} · ${p.postedDate}`,
            body: p.body,
        }));
    }

    get hasUpdates() {
        return this.updates.length > 0;
    }
}
