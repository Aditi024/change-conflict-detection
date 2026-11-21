import { LightningElement } from 'lwc';
import { INCIDENT, RELATED_CASES } from 'data/demo';
import { getPosts, subscribePosts, postsForCase } from 'data/caseComments';

const CASE_ID = '00001024';

/** Michael's view: his Case in the Experience Cloud portal. Only Public updates reach him. */
export default class CustomerPortal extends LightningElement {
    static renderMode = 'light';
    _unsub;
    posts = getPosts();
    emailOn = true;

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

    get updates() {
        return this.posts && postsForCase(CASE_ID, true);
    }

    get noUpdates() {
        return this.updates.length === 0;
    }

    get portalUpdates() {
        return this.updates.map((p) => ({ key: p.postKey, from: 'Acme Support', when: p.postedDate, body: p.body }));
    }

    get emails() {
        if (!this.emailOn) return [];
        return this.updates.map((p) => ({
            key: p.postKey,
            subject: `Update on your case ${CASE_ID}`,
            body: p.body,
        }));
    }

    get noEmails() {
        return this.emailOn && this.updates.length === 0;
    }

    get emailNote() {
        return this.emailOn
            ? 'Sent by the standard case comment email when the update is External and "Case Comment Notification to Contacts" is on.'
            : 'The org setting "Case Comment Notification to Contacts" is off, so Michael sees updates in the portal only.';
    }

    get incidentNumber() {
        return INCIDENT.number;
    }

    handleEmailToggle(event) {
        this.emailOn = event.target.checked;
    }
}
