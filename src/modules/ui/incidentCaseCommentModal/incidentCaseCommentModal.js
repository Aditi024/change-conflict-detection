import { api } from 'lwc';
import LightningModal from 'lightning/modal';

const COLUMNS = [
    { label: 'Case Number', fieldName: 'id', type: 'text', initialWidth: 120 },
    { label: 'Subject', fieldName: 'subject', type: 'text' },
    { label: 'Status', fieldName: 'status', type: 'text', initialWidth: 100 },
    { label: 'Owner', fieldName: 'owner', type: 'text', initialWidth: 140 },
];

const MAX_LENGTH = 4000;

/**
 * "Comment on Related Cases" modal. Open with
 * IncidentCaseCommentModal.open({ size: 'medium', label, incidentNumber, cases }).
 * Closes with { commentBody, isPublished, caseIds } when posted.
 */
export default class IncidentCaseCommentModal extends LightningModal {
    @api incidentNumber = '';
    @api cases = [];

    commentBody = '';
    visibility = 'internal';
    searchTerm = '';
    _selected;
    maxLength = MAX_LENGTH;
    columns = COLUMNS;

    get selectedSet() {
        // All related cases are selected by default.
        return this._selected ?? new Set(this.cases.map((c) => c.id));
    }

    get selectedIds() {
        return [...this.selectedSet];
    }

    get visibleCases() {
        const term = this.searchTerm.trim().toLowerCase();
        if (!term) return this.cases;
        return this.cases.filter((c) =>
            [c.id, c.subject, c.status, c.owner].some((v) => v.toLowerCase().includes(term))
        );
    }

    get noMatches() {
        return this.visibleCases.length === 0;
    }

    get visibilityOptions() {
        return [
            { label: 'Internal', value: 'internal' },
            { label: 'Public', value: 'public' },
        ];
    }

    get isPublic() {
        return this.visibility === 'public';
    }

    get selectedCount() {
        return this.selectedSet.size;
    }

    get selectedSummary() {
        return `${this.selectedCount} of ${this.cases.length} selected`;
    }

    get postLabel() {
        const n = this.selectedCount;
        return `Post to ${n} ${n === 1 ? 'case' : 'cases'}`;
    }

    get postDisabled() {
        return this.selectedCount === 0;
    }

    handleBodyChange(event) {
        this.commentBody = event.detail.value;
    }

    handleVisibilityChange(event) {
        this.visibility = event.detail.value;
    }

    handleSearch(event) {
        this.searchTerm = event.detail.value ?? '';
    }

    handleRowSelection(event) {
        // The table only reports the visible rows, so keep selections made while filtered.
        const visibleIds = new Set(this.visibleCases.map((c) => c.id));
        const next = new Set([...this.selectedSet].filter((id) => !visibleIds.has(id)));
        event.detail.selectedRows.forEach((row) => next.add(row.id));
        this._selected = next;
    }

    handleCancel() {
        this.close();
    }

    handlePost() {
        const field = this.template.querySelector('.c-comment-body');
        if (!field.reportValidity() || !this.commentBody.trim()) return;
        this.close({
            commentBody: this.commentBody.trim(),
            isPublished: this.isPublic,
            caseIds: this.selectedIds,
        });
    }
}
