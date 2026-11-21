import { api } from 'lwc';
import LightningModal from 'lightning/modal';

/**
 * Shows what a posted Incident comment looks like on a related Case, in the portal and by email.
 * Open with CaseCommentOutcomeModal.open({ size: 'medium', post, cases, incidentNumber }).
 */
export default class CaseCommentOutcomeModal extends LightningModal {
    @api incidentNumber = '';
    @api post;
    @api cases = [];

    selectedCaseId;
    emailSetting = true;

    get postedCases() {
        const ids = new Set(this.post.rows.map((r) => r.caseId));
        return this.cases.filter((c) => ids.has(c.id));
    }

    get caseOptions() {
        return this.postedCases.map((c) => ({ label: `${c.id} · ${c.subject}`, value: c.id }));
    }

    get selectedCase() {
        return this.postedCases.find((c) => c.id === (this.selectedCaseId ?? this.postedCases[0]?.id)) ?? {};
    }

    get selectedCaseIdValue() {
        return this.selectedCase.id;
    }

    get isPublished() {
        return this.post.isPublished;
    }

    get postedBy() {
        return this.post.postedBy;
    }

    get postedDate() {
        return this.post.postedDate;
    }

    get commentBody() {
        return this.post.commentBody;
    }

    get visibilityLabel() {
        return this.isPublished ? 'Public' : 'Internal';
    }

    get authorInitials() {
        return this.postedBy.split(' ').map((n) => n[0]).join('');
    }

    get contactName() {
        return this.selectedCase.contact;
    }

    get accountName() {
        return this.selectedCase.account;
    }

    get contactEmail() {
        const name = (this.selectedCase.contact ?? '').toLowerCase().replace(/\s+/g, '.');
        return `${name}@example.com`;
    }

    get emailSubject() {
        return `Update on your case ${this.selectedCase.id}`;
    }

    get summary() {
        const n = this.post.rows.length;
        return this.isPublished
            ? `Public: published on ${n} ${n === 1 ? 'Case' : 'Cases'}. Each Case Contact sees it in the portal and gets the standard case comment email.`
            : `Internal: added to ${n} ${n === 1 ? 'Case' : 'Cases'}, visible to agents only.`;
    }

    get rules() {
        return [
            'One-way: Incident to Case. Replies from the customer stay on the Case.',
            'Later edits or deletes on the Incident are not copied to the Case.',
            `Retries are safe: each copy stores ${this.incidentNumber} and post ${this.post.postKey}.`,
        ];
    }

    handleCaseChange(event) {
        this.selectedCaseId = event.detail.value;
    }

    handleEmailSetting(event) {
        this.emailSetting = event.detail.checked;
    }

    handleClose() {
        this.close();
    }
}
