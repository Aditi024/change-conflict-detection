import { LightningElement, api } from 'lwc';
import { getState, subscribe, openConflicts, typeLabel, SLOTS, applySlot, setOverride, recheck } from 'data/changeConflicts';

const TYPE_ICON = { ci: 'standard:asset_object', event: 'standard:event', resource: 'standard:user' };
const SEVERITY_BADGE = { hard: 'slds-theme_error', soft: 'slds-theme_warning' };

/**
 * Conflicts Detected card. Lists exactly which conflicts apply (record, overlap window, shared CI
 * or person, severity), recommends the top 3 conflict-free times with why each is free, and lets a
 * change manager override with a reason.
 */
export default class ConflictCard extends LightningElement {
    static renderMode = 'light';

    @api change = {};
    @api overrideAllowed = false;

    store = getState();
    overrideOpen = false;
    overrideReason = '';
    overrideError = '';
    refreshing = false;
    _unsubscribe;
    _timer;

    connectedCallback() {
        this._unsubscribe = subscribe((next) => {
            this.store = next;
        });
    }

    disconnectedCallback() {
        this._unsubscribe?.();
        clearTimeout(this._timer);
    }

    get open() {
        return openConflicts(this.store);
    }

    get isClear() {
        return this.open.length === 0;
    }

    get hasConflicts() {
        return !this.isClear;
    }

    get count() {
        return this.open.length;
    }

    get appliedSlot() {
        return this.store.appliedSlot;
    }

    get override() {
        return this.store.override;
    }

    get isOverridden() {
        return Boolean(this.store.override);
    }

    get checkedAt() {
        return this.store.checkedAt;
    }

    get clearText() {
        const slot = this.store.appliedSlot;
        return slot ? `Rescheduled to ${slot.label}. No conflicts found.` : 'No open conflicts with the planned schedule.';
    }

    get rows() {
        return this.open.map((c) => ({
            ...c,
            icon: TYPE_ICON[c.type],
            typeLabel: typeLabel(c.type),
            severityLabel: c.severity === 'hard' ? 'Hard' : 'Soft',
            badgeClass: `slds-badge ${SEVERITY_BADGE[c.severity]}`,
        }));
    }

    get slots() {
        return SLOTS;
    }

    get showSlots() {
        return this.hasConflicts && !this.isOverridden;
    }

    get overrideButtonTitle() {
        return this.overrideAllowed ? 'Proceed despite the conflicts' : 'Only a change manager can override conflicts';
    }

    get overrideDisabled() {
        return !this.overrideAllowed;
    }

    handleRefresh() {
        this.refreshing = true;
        this._timer = setTimeout(() => {
            this.refreshing = false;
            recheck();
        }, 700);
    }

    handleApplySlot(event) {
        const slot = applySlot(event.currentTarget.dataset.id);
        if (!slot) return;
        this.overrideOpen = false;
        // New dates change Schedule Lead Time, so the existing risk score is out of date.
        this.dispatchEvent(new CustomEvent('reschedule', { detail: { slot } }));
    }

    handleOverrideOpen() {
        this.overrideOpen = true;
        this.overrideError = '';
    }

    handleOverrideCancel() {
        this.overrideOpen = false;
        this.overrideReason = '';
        this.overrideError = '';
    }

    handleReason(event) {
        this.overrideReason = event.target.value;
        if (this.overrideReason.trim()) this.overrideError = '';
    }

    handleOverrideConfirm() {
        const reason = this.overrideReason.trim();
        if (!reason) {
            this.overrideError = 'Enter a reason to override.';
            return;
        }
        setOverride({ reason, by: this.change.owner, at: 'just now' });
        this.overrideOpen = false;
        this.overrideReason = '';
    }

    handleOverrideUndo() {
        setOverride(null);
    }

    handleNoop(event) {
        event.preventDefault();
    }
}
