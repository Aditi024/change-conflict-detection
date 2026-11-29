import { api } from 'lwc';
import LightningModal from 'lightning/modal';

const MAX_LENGTH = 500;

/**
 * S4 · Approve with caveat. Open with
 * RiskCaveatModal.open({ size: 'small', label, factors, preselected }).
 * Closes with { factorIds, condition, notify } when confirmed.
 */
export default class RiskCaveatModal extends LightningModal {
    @api factors = [];
    @api preselected = [];

    condition = '';
    notify = true;
    maxLength = MAX_LENGTH;
    _selected;

    get selected() {
        return this._selected ?? [...this.preselected];
    }

    get options() {
        return this.factors.map((f) => ({ label: `${f.label}: ${f.answer} (${f.points} pts)`, value: f.id }));
    }

    get noneSelected() {
        return this.selected.length === 0;
    }

    handleFactors(event) {
        this._selected = event.detail.value;
    }

    handleCondition(event) {
        this.condition = event.detail.value;
    }

    handleNotify(event) {
        this.notify = event.detail.checked;
    }

    handleCancel() {
        this.close();
    }

    handleConfirm() {
        const group = this.template.querySelector('.c-caveat-factors');
        const field = this.template.querySelector('.c-caveat-condition');
        const okFactors = group.reportValidity();
        const okText = field.reportValidity() && this.condition.trim().length > 0;
        if (!okFactors || !okText) return;
        this.close({ factorIds: this.selected, condition: this.condition.trim(), notify: this.notify });
    }
}
