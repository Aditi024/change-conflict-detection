import { api } from 'lwc';
import LightningModal from 'lightning/modal';

const MAX_LENGTH = 500;

/**
 * S4 · Approve with conditions. The approval only counts once the conditions are confirmed:
 * they become a checkpoint that blocks the Implement stage. Open with
 * RiskConditionsModal.open({ size: 'small', label, factors, preselected, owner, reviewer }).
 * Closes with { factorIds, condition, confirmer } when confirmed.
 */
export default class RiskConditionsModal extends LightningModal {
    @api factors = [];
    @api preselected = [];
    @api owner = '';
    @api reviewer = '';

    condition = '';
    maxLength = MAX_LENGTH;
    _confirmer;
    _selected;

    get intro() {
        return `Your approval only counts once these conditions are met. They become a checkpoint that blocks the Implement stage until it's confirmed.`;
    }

    get selected() {
        return this._selected ?? [...this.preselected];
    }

    get confirmer() {
        return this._confirmer ?? this.owner;
    }

    get confirmerOptions() {
        return [
            { label: `${this.owner} (change owner)`, value: this.owner },
            { label: `${this.reviewer} (you)`, value: this.reviewer },
        ];
    }

    get options() {
        return this.factors.map((f) => ({ label: `${f.label}: ${f.answer} (${f.points} pts)`, value: f.id }));
    }

    handleCondition(event) {
        this.condition = event.detail.value;
    }

    handleConfirmer(event) {
        this._confirmer = event.detail.value;
    }

    handleFactors(event) {
        this._selected = event.detail.value;
    }

    handleCancel() {
        this.close();
    }

    handleConfirm() {
        const field = this.template.querySelector('.c-conditions-text');
        if (!field.reportValidity() || !this.condition.trim()) return;
        this.close({ factorIds: this.selected, condition: this.condition.trim(), confirmer: this.confirmer });
    }
}
