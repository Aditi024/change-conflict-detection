import { LightningElement, api } from 'lwc';

const TYPE_META = {
    ci: { label: 'CI', icon: 'standard:asset_object' },
    event: { label: 'Event', icon: 'standard:event' },
    resource: { label: 'Resource', icon: 'standard:user' },
};

const SEVERITY_BADGE = { hard: 'slds-theme_error', soft: 'slds-theme_warning' };

const INITIAL_CONFLICTS = [
    {
        id: 'c1',
        type: 'event',
        severity: 'hard',
        record: 'Holiday freeze: Year-end payments',
        overlap: 'Dec 11, 2:00 PM – 5:00 PM',
        detail: 'Production changes to Card Payments are blocked during this period.',
    },
    {
        id: 'c2',
        type: 'ci',
        severity: 'soft',
        record: 'CHG-00001490',
        overlap: 'Dec 11, 4:00 PM – 5:00 PM',
        detail: 'Same CI: PAYDB-PRD-01.',
    },
    {
        id: 'c3',
        type: 'resource',
        severity: 'soft',
        record: 'CHG-00001477',
        overlap: 'Dec 11, 2:00 PM – 3:00 PM',
        detail: 'Priya Nair is already scheduled on this change.',
    },
];

const SLOTS = [
    { id: 's1', label: 'Dec 12, 9:00 AM – 12:00 PM', why: 'No freeze period, no change on PAYDB-PRD-01, and Priya Nair is free.' },
    { id: 's2', label: 'Dec 13, 1:00 PM – 4:00 PM', why: 'Outside business hours for Card Payments, and no other change on PAYDB-PRD-01.' },
    { id: 's3', label: 'Dec 16, 2:00 PM – 5:00 PM', why: 'Same time of day as planned. The freeze ends Dec 14.' },
];

/**
 * Conflicts Detected card (change conflict detection epic). Counts by type, each conflict with its
 * overlap window and severity, the top 3 conflict-free slots (one click to apply), and a
 * role-gated override that needs a reason.
 */
export default class ConflictCard extends LightningElement {
    static renderMode = 'light';

    @api change = {};
    @api overrideAllowed = false;

    conflicts = INITIAL_CONFLICTS;
    appliedSlot = null;
    overrideOpen = false;
    overrideReason = '';
    overrideError = '';
    override = null;
    refreshing = false;
    checkedAt = 'Checked 10:42 AM today';
    _timer;

    disconnectedCallback() {
        clearTimeout(this._timer);
    }

    /* ---------- derived ---------- */

    get isClear() {
        return this.conflicts.length === 0;
    }

    get hasConflicts() {
        return !this.isClear;
    }

    get isOverridden() {
        return Boolean(this.override);
    }

    get count() {
        return this.conflicts.length;
    }

    get typeCounts() {
        return Object.keys(TYPE_META).map((type) => ({
            type,
            label: TYPE_META[type].label,
            count: this.conflicts.filter((c) => c.type === type).length,
        }));
    }

    get rows() {
        return this.conflicts.map((c) => ({
            ...c,
            icon: TYPE_META[c.type].icon,
            typeLabel: TYPE_META[c.type].label,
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

    get windowText() {
        return this.appliedSlot ? this.appliedSlot.label : `${this.change.plannedStart} – ${this.change.plannedEnd?.split(', ').pop()}`;
    }

    get overrideButtonDisabled() {
        return !this.overrideAllowed;
    }

    get overrideButtonTitle() {
        return this.overrideAllowed ? 'Proceed despite the conflicts' : 'Only a change manager can override conflicts';
    }

    /* ---------- actions ---------- */

    handleRefresh() {
        this.refreshing = true;
        this._timer = setTimeout(() => {
            this.refreshing = false;
            this.checkedAt = 'Checked just now';
        }, 700);
    }

    handleApplySlot(event) {
        const slot = SLOTS.find((s) => s.id === event.currentTarget.dataset.id);
        if (!slot) return;
        this.appliedSlot = slot;
        this.conflicts = [];
        this.overrideOpen = false;
        this.override = null;
        this.checkedAt = 'Checked just now';
        // Rescheduling changes Schedule Lead Time, so the risk score must be recalculated.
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
        this.override = { reason, by: this.change.owner, at: 'just now' };
        this.overrideOpen = false;
        this.overrideReason = '';
        this.dispatchEvent(new CustomEvent('override', { detail: { reason } }));
    }

    handleOverrideUndo() {
        this.override = null;
    }

    handleNoop(event) {
        event.preventDefault();
    }
}
