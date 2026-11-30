import { LightningElement } from 'lwc';
import 'ui/riskScoreTile';
import 'ui/conflictCard';
import { getState as getConflictState, subscribe as subscribeConflicts, typeLabel, markIgnored, applySlot, resetConflicts, SLOTS, openConflicts } from 'data/changeConflicts';
import 'ui/riskBreakdown';
import { CHANGE, STAGES, getState, subscribe, getRisk, setScoreState, resetDemo, recalculate } from 'data/changeRisk';

const DEMO_STATES = [
    { value: 'current', label: 'Score current' },
    { value: 'stale', label: 'Answers changed since scoring' },
    { value: 'baseline', label: 'Baseline only (no questionnaire)' },
    { value: 'notAssessed', label: 'Not assessed yet' },
    { value: 'traceUnavailable', label: 'Breakdown unavailable' },
];

const AFFECTED_COLUMNS = [
    { label: 'Name', fieldName: 'url', type: 'url', typeAttributes: { label: { fieldName: 'name' }, target: '_self' } },
    { label: 'Class', fieldName: 'ciClass' },
    { label: 'Business Criticality', fieldName: 'criticality' },
    { label: 'Owner', fieldName: 'owner' },
];
const AFFECTED_ROWS = [{ id: 'ci1', name: 'PAYDB-PRD-01', url: '#', ciClass: 'Database Cluster', criticality: 'High', owner: 'Priya Nair' }];

const CONFLICT_COLUMNS = [
    { label: 'Name', fieldName: 'url', type: 'url', typeAttributes: { label: { fieldName: 'name' }, target: '_self' } },
    { label: 'Status', fieldName: 'status', sortable: false },
    { label: 'Type', fieldName: 'typeLabel' },
    { label: 'Conflict Source', fieldName: 'source' },
    { label: 'Overlap', fieldName: 'overlap' },
];

const CHANGE_FIELDS = { priority: 'High', impact: 'High', urgency: 'Medium', category: 'Database', subCategory: 'Upgrade' };

const PREDICTION = {
    value: '0.75',
    signals: [
        { id: 'p1', text: 'A similar PAYDB upgrade failed in August (CHG-00001190).' },
        { id: 'p2', text: '3 open incidents are linked to PAYDB-PRD-01.' },
        { id: 'p3', text: 'Planned during peak business hours.' },
    ],
};

const APPROVAL_COLUMNS = [
    { label: 'Approval Work Item Name', fieldName: 'url', type: 'url', typeAttributes: { label: { fieldName: 'name' }, target: '_self' } },
    { label: 'Status', fieldName: 'status' },
    { label: 'Reviewer', fieldName: 'reviewer' },
];

const APPROVAL_ROWS = [
    { id: 'awi1', name: 'AWI-000000137', url: '#', status: 'Approved', reviewer: 'Lena Hoffmann' },
    { id: 'awi2', name: 'AWI-000000138', url: '#', status: 'Pending', reviewer: 'Daniel Okafor' },
];

const RELATED_ITEMS = [
    
    { id: 'r2', icon: 'standard:change_request', label: 'Similar Change Requests (2)' },
    { id: 'r3', icon: 'standard:task', label: 'Change Tasks (4)' },
    { id: 'r4', icon: 'standard:approval', label: 'Approval Work Items (2)' },
];

function recordField({ id, label, value = '', meta = '', isLink = false, hasAvatar = false, initials = '' }) {
    return { id, label, value, meta, isLink, hasAvatar, initials, isLocked: false, isEmail: false, isPhone: false, isCheckbox: false, checked: false };
}

/**
 * Change request record, laid out like the current production page. The Risk Score card and the
 * Risk Evaluation tab carry the detailed risk score (S1, S2 in design/risk-score-reviewer-flows.md).
 */
export default class ChangeRecord extends LightningElement {
    static renderMode = 'light';

    change = CHANGE;
    stages = STAGES;
    activeTab = 'related';
    highlightId = null;
    detailsOpen = true;
    predictionOpen = false;
    liked = false;
    disliked = false;
    approvalColumns = APPROVAL_COLUMNS;
    approvalRows = APPROVAL_ROWS;
    relatedItems = RELATED_ITEMS;
    prediction = PREDICTION;
    store = getState();
    conflictStore = getConflictState();
    affectedColumns = AFFECTED_COLUMNS;
    affectedRows = AFFECTED_ROWS;
    conflictColumns = CONFLICT_COLUMNS;
    selectedConflictIds = [];
    rescheduleOpen = false;
    _unsubscribe;
    _unsubscribeConflicts;

    connectedCallback() {
        this._unsubscribe = subscribe((next) => {
            this.store = next;
        });
        this._unsubscribeConflicts = subscribeConflicts((next) => {
            this.conflictStore = next;
        });
    }

    disconnectedCallback() {
        this._unsubscribe?.();
        this._unsubscribeConflicts?.();
    }

    /* ---------- derived ---------- */

    get risk() {
        return getRisk(this.store);
    }

    get scoreState() {
        return this.store.scoreState;
    }

    get stage() {
        return CHANGE.stage;
    }

    get riskLevel() {
        return this.scoreState === 'notAssessed' ? '' : this.risk.band.label;
    }

    get highlightLeftFields() {
        return [
            recordField({ id: 'h-number', label: 'Change Request Number', value: CHANGE.number }),
            recordField({ id: 'h-status', label: 'Status', value: this.stage }),
            recordField({ id: 'h-impact', label: 'Impact', value: CHANGE_FIELDS.impact }),
        ];
    }

    get highlightRightFields() {
        return [
            recordField({ id: 'h-priority', label: 'Priority', value: CHANGE_FIELDS.priority }),
            recordField({ id: 'h-type', label: 'Type', value: CHANGE.type }),
            recordField({ id: 'h-owner', label: 'Change Request Owner', value: CHANGE.owner, isLink: true, hasAvatar: true, initials: CHANGE.ownerInitials }),
        ];
    }

    get detailFieldsFull() {
        return [
            recordField({ id: 'd-subject', label: 'Subject', value: CHANGE.title }),
            recordField({ id: 'd-description', label: 'Description', value: CHANGE.description }),
        ];
    }

    get detailFieldsLeft() {
        return [
            recordField({ id: 'd-number', label: 'Change Request Number', value: CHANGE.number }),
            recordField({ id: 'd-risk', label: 'Risk Level', value: this.riskLevel }),
            recordField({ id: 'd-status', label: 'Status', value: this.stage }),
            recordField({ id: 'd-urgency', label: 'Urgency', value: CHANGE_FIELDS.urgency }),
            recordField({ id: 'd-category', label: 'Category', value: CHANGE_FIELDS.category }),
            recordField({ id: 'd-start', label: 'Planned Start Date', value: CHANGE.plannedStart }),
        ];
    }

    get detailFieldsRight() {
        return [
            recordField({ id: 'd-owner', label: 'Change Request Owner', value: CHANGE.owner, isLink: true, hasAvatar: true, initials: CHANGE.ownerInitials }),
            recordField({ id: 'd-priority', label: 'Priority', value: CHANGE_FIELDS.priority }),
            recordField({ id: 'd-impact', label: 'Impact', value: CHANGE_FIELDS.impact }),
            recordField({ id: 'd-completion', label: 'Completion Date' }),
            recordField({ id: 'd-subcategory', label: 'Sub Category', value: CHANGE_FIELDS.subCategory }),
            recordField({ id: 'd-end', label: 'Planned End Date', value: CHANGE.plannedEnd }),
        ];
    }

    get activityItems() {
        const items = [
            { key: 'sub', icon: 'standard:change_request', title: `${CHANGE.requester} submitted for approval`, meta: CHANGE.submitted },
            { key: 'score', icon: 'standard:indicator_performance_period', title: `Risk score calculated: ${this.risk.score} (${this.risk.band.label})`, meta: `${this.risk.mode} · ${CHANGE.calculatedAt}` },
            { key: 'lena', icon: 'standard:approval', title: 'Lena Hoffmann approved AWI-000000137', meta: '10:58 AM today' },
        ];
        return items.reverse();
    }

    /* ---------- related: conflicts ---------- */

    get conflictRows() {
        return this.conflictStore.conflicts.map((c) => ({ ...c, url: '#', typeLabel: typeLabel(c.type) }));
    }

    get conflictTitle() {
        return `Change Request Conflicts (${this.conflictStore.conflicts.length})`;
    }

    get openConflictCount() {
        return openConflicts(this.conflictStore).length;
    }

    get hasOpenConflicts() {
        return this.openConflictCount > 0;
    }

    get conflictSummary() {
        const n = this.openConflictCount;
        return `${n} open · Updated ${this.conflictStore.checkedAt.replace('Checked ', '').toLowerCase()}`;
    }

    get noOpenConflicts() {
        return !this.hasOpenConflicts;
    }

    get noSelection() {
        return this.selectedConflictIds.length === 0;
    }

    get slots() {
        return SLOTS;
    }

    get rescheduleIcon() {
        return this.rescheduleOpen ? 'utility:chevrondown' : 'utility:chevronright';
    }

    handleConflictSelect(event) {
        this.selectedConflictIds = event.detail.selectedRows.map((r) => r.id);
    }

    handleMarkIgnored() {
        markIgnored(this.selectedConflictIds);
        this.selectedConflictIds = [];
    }

    handleRescheduleToggle() {
        this.rescheduleOpen = !this.rescheduleOpen;
    }

    handleApplySlot(event) {
        if (applySlot(event.currentTarget.dataset.id)) {
            this.rescheduleOpen = false;
            this.handleReschedule();
        }
    }

    /* ---------- left column ---------- */

    get detailsToggleIcon() {
        return this.detailsOpen ? 'utility:chevronup' : 'utility:chevrondown';
    }

    get detailsToggleLabel() {
        return this.detailsOpen ? 'Collapse change request details' : 'Expand change request details';
    }

    get detailsAriaExpanded() {
        return String(this.detailsOpen);
    }

    handleDetailsToggle() {
        this.detailsOpen = !this.detailsOpen;
    }

    /* ---------- tabs ---------- */

    handleTab(event) {
        const value = event.target.value;
        if (value === this.activeTab) return;
        this.activeTab = value;
        this.highlightId = null;
    }

    handleOpenRisk() {
        this.activeTab = 'risk';
        this.highlightId = null;
    }

    handleReschedule() {
        // New dates change Schedule Lead Time, so the existing score is out of date.
        setScoreState('stale');
    }

    handleRecalculate() {
        recalculate();
    }

    handleNoop(event) {
        event.preventDefault();
    }

    /* ---------- change failure prediction ---------- */

    get predictionToggleIcon() {
        return this.predictionOpen ? 'utility:chevrondown' : 'utility:chevronright';
    }

    get predictionAriaExpanded() {
        return String(this.predictionOpen);
    }

    handlePredictionToggle() {
        this.predictionOpen = !this.predictionOpen;
    }

    handleLike() {
        this.liked = !this.liked;
        if (this.liked) this.disliked = false;
    }

    handleDislike() {
        this.disliked = !this.disliked;
        if (this.disliked) this.liked = false;
    }

    /* ---------- demo controls ---------- */

    get demoStates() {
        return DEMO_STATES.map((s) => ({ ...s, checked: s.value === this.scoreState }));
    }

    handleDemoState(event) {
        const value = event.detail.value;
        if (value === 'reset') {
            resetDemo();
            resetConflicts();
            this.selectedConflictIds = [];
            this.activeTab = 'related';
            this.highlightId = null;
            return;
        }
        setScoreState(value);
    }
}
