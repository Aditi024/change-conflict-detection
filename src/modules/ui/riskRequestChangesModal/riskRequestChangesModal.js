import { api } from 'lwc';
import LightningModal from 'lightning/modal';

const MAX_LENGTH = 1000;

/**
 * S5 · Request changes from the requester, naming for specific factors to change. Open with
 * RiskRequestChangesModal.open({ size: 'small', label, factors, preselected, requester }).
 * Closes with { factorIds, note } when sent.
 */
export default class RiskRequestChangesModal extends LightningModal {
    @api factors = [];
    @api preselected = [];
    @api requester = '';

    note = '';
    maxLength = MAX_LENGTH;
    _selected;

    get selected() {
        return this._selected ?? [...this.preselected];
    }

    get options() {
        return this.factors
            .filter((f) => f.lower || this.preselected.includes(f.id))
            .map((f) => ({ label: `${f.label}: ${f.answer} (${f.points} pts)`, value: f.id }));
    }

    get intro() {
        return `The change goes back to ${this.requester} at the Assess stage. They see "Change requested" on each factor you pick, and the score is recalculated when they resubmit.`;
    }

    handleFactors(event) {
        this._selected = event.detail.value;
    }

    handleNote(event) {
        this.note = event.detail.value;
    }

    handleCancel() {
        this.close();
    }

    handleSend() {
        const group = this.template.querySelector('.c-request-factors');
        const field = this.template.querySelector('.c-request-note');
        const okFactors = group.reportValidity();
        const okText = field.reportValidity() && this.note.trim().length > 0;
        if (!okFactors || !okText) return;
        this.close({ factorIds: this.selected, note: this.note.trim() });
    }
}
