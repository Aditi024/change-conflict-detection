import { LightningElement } from 'lwc';
import RiskConditionsModal from 'ui/riskConditionsModal';
import RiskRequestChangesModal from 'ui/riskRequestChangesModal';
import 'ui/riskScoreTile';
import 'ui/riskBreakdown';
import 'ui/riskAgentPanel';
import {
    CHANGE,
    STAGES,
    getState,
    subscribe,
    getRisk,
    setScoreState,
    resetDemo,
    approve,
    reject,
    approveWithConditions,
    requestChanges,
    simulateResubmit,
    recalculate,
} from 'data/changeRisk';

const REVIEWER = { name: 'Daniel Okafor', initials: 'DO', role: 'CAB approver (you)' };

const DEMO_STATES = [
    { value: 'current', label: 'Score current' },
    { value: 'stale', label: 'Answers changed since scoring' },
    { value: 'baseline', label: 'Baseline only (no questionnaire)' },
    { value: 'notAssessed', label: 'Not assessed yet' },
    { value: 'traceUnavailable', label: 'Breakdown unavailable' },
];

function recordField({ id, label, value = '', meta = '', isLink = false, hasAvatar = false, initials = '' }) {
    return {
        id,
        label,
        value,
        meta,
        isLink,
        hasAvatar,
        initials,
        isLocked: false,
        isEmail: false,
        isPhone: false,
        isCheckbox: false,
        checked: false,
    };
}

/**
 * Change request record for a CAB approver, with the risk score explained (S1–S7 in
 * design/risk-score-reviewer-flows.md). Same three-column console as the incident record.
 */
export default class ChangeRecord extends LightningElement {
    static renderMode = 'light';

    change = CHANGE;
    activeTab = 'summary';
    highlightId = null;
    stages = STAGES;
    store = getState();
    _unsubscribe;

    connectedCallback() {
        this._unsubscribe = subscribe((next) => {
            this.store = next;
        });
    }

    disconnectedCallback() {
        this._unsubscribe?.();
    }

    /* ---------- derived ---------- */

    get risk() {
        return getRisk(this.store);
    }

    get scoreState() {
        return this.store.scoreState;
    }

    get hasScore() {
        return this.scoreState !== 'notAssessed';
    }

    get decision() {
        return this.store.decision;
    }

    get isDecided() {
        return Boolean(this.decision);
    }

    get stage() {
        if (this.decision === 'changesRequested') return 'Assess';
        if (this.decision === 'approved' || this.decision === 'conditional') return 'Scheduled';
        return CHANGE.stage;
    }

    get highlightLeftFields() {
        return [
            recordField({ id: 'h-number', label: 'Change Number', value: CHANGE.number }),
            recordField({ id: 'h-type', label: 'Type', value: CHANGE.type }),
            recordField({ id: 'h-stage', label: 'Stage', value: this.stage }),
        ];
    }

    get highlightRightFields() {
        return [
            recordField({ id: 'h-req', label: 'Requested By', value: CHANGE.requester, isLink: true, hasAvatar: true, initials: CHANGE.requesterInitials }),
            recordField({ id: 'h-start', label: 'Planned Start', value: CHANGE.plannedStart }),
            recordField({ id: 'h-ci', label: 'Configuration Item', value: CHANGE.ci, isLink: true }),
        ];
    }

    get detailFieldsLeft() {
        return [
            recordField({ id: 'd-number', label: 'Change Number', value: CHANGE.number }),
            recordField({ id: 'd-subject', label: 'Subject', value: CHANGE.title }),
            recordField({ id: 'd-type', label: 'Type', value: CHANGE.type }),
            recordField({ id: 'd-service', label: 'Business Service', value: CHANGE.service, isLink: true }),
            recordField({ id: 'd-ci', label: 'Configuration Item', value: CHANGE.ci, isLink: true }),
        ];
    }

    get detailFieldsRight() {
        return [
            recordField({ id: 'd-req', label: 'Requested By', value: CHANGE.requester, isLink: true, hasAvatar: true, initials: CHANGE.requesterInitials }),
            recordField({ id: 'd-owner', label: 'Change Owner', value: CHANGE.owner, isLink: true, hasAvatar: true, initials: CHANGE.ownerInitials }),
            recordField({ id: 'd-group', label: 'Assigned Group', value: CHANGE.group }),
            recordField({ id: 'd-start', label: 'Planned Start', value: CHANGE.plannedStart }),
            recordField({ id: 'd-end', label: 'Planned End', value: CHANGE.plannedEnd }),
        ];
    }

    get approvals() {
        const d = this.decision;
        const mine = {
            approved: ['Approved', 'slds-theme_success'],
            conditional: ['Approved with conditions', 'slds-theme_warning'],
            rejected: ['Rejected', 'slds-theme_error'],
            changesRequested: ['Changes requested', 'slds-theme_warning'],
        }[d] ?? ['Pending', ''];
        return [
            { id: 'a1', initials: 'LH', name: 'Lena Hoffmann', role: 'Service owner · Card Payments', status: 'Approved', badgeClass: 'slds-theme_success', canDecide: false },
            { id: 'a2', initials: REVIEWER.initials, name: REVIEWER.name, role: REVIEWER.role, status: mine[0], badgeClass: mine[1], canDecide: !d },
        ];
    }

    /* ---------- summary tab ---------- */

    get whyLine() {
        const r = this.risk;
        if (!this.hasScore) return 'The risk score appears after the requester completes the assessment.';
        const top = r.factors.slice(0, 3).map((f) => `${f.label.toLowerCase()} (${f.answer.toLowerCase()})`);
        return `Scored ${r.band.label} (${r.score}) mostly because of ${top[0]}, ${top[1]} and ${top[2]}.`;
    }

    get summaryText() {
        return `${CHANGE.requester} plans a rolling upgrade of the 3-node ${CHANGE.ci} cluster on ${CHANGE.plannedStart}. ${CHANGE.service} stays online on the remaining nodes. 3 open incidents touch this CI, and a similar change failed in August.`;
    }

    /* ---------- tabs ---------- */

    handleTab(event) {
        const value = event.target.value;
        if (value === this.activeTab) return;
        this.activeTab = value;
        this.highlightId = null;
    }

    openRisk(factorId = null) {
        this.activeTab = 'risk';
        this.highlightId = factorId;
    }

    handleOpenRisk() {
        this.openRisk();
    }

    handleFocusFactor(event) {
        this.openRisk(event.detail.factorId);
    }

    handleWhyHigh() {
        this.openRisk();
    }

    /* ---------- risk actions ---------- */

    get conditionFactorIds() {
        return this.store.conditions.flatMap((c) => c.factorIds);
    }

    get requestedFactorIds() {
        return this.store.changeRequest?.factorIds ?? [];
    }

    handleRecalculate() {
        recalculate();
    }

    handleAskAgent() {
        this.querySelector('ui-risk-agent-panel')?.ask('explain');
    }

    handleRequestChangeOnFactor(event) {
        if (!this.isDecided) this.openRequestChanges([event.detail.factorId]);
    }

    handleConditionOnFactor(event) {
        if (!this.isDecided) this.openConditions([event.detail.factorId]);
    }

    /* ---------- decisions ---------- */

    handleApprove() {
        approve();
    }

    handleReject() {
        reject();
    }

    handleConditionsClick() {
        this.openConditions(this.risk.top ? [this.risk.top.id] : []);
    }

    handleRequestChangesClick() {
        this.openRequestChanges(this.risk.top ? [this.risk.top.id] : []);
    }

    async openConditions(preselected) {
        const result = await RiskConditionsModal.open({
            size: 'small',
            label: 'Approve with conditions',
            factors: this.risk.factors,
            preselected,
            owner: CHANGE.owner,
            reviewer: REVIEWER.name,
        });
        if (result) approveWithConditions(result);
    }

    async openRequestChanges(preselected) {
        const result = await RiskRequestChangesModal.open({
            size: 'small',
            label: 'Request changes',
            factors: this.risk.factors,
            preselected,
            requester: CHANGE.requester,
        });
        if (result) requestChanges(result);
    }

    handleSimulateResubmit() {
        simulateResubmit();
        this.openRisk();
    }

    get decisionBanner() {
        const d = this.decision;
        if (!d) return null;
        const labels = (ids) =>
            ids
                .map((id) => this.risk.factors.find((f) => f.id === id)?.label)
                .filter(Boolean)
                .join(', ');
        if (d === 'approved') {
            return { theme: 'slds-theme_success', icon: 'utility:success', iconText: 'Success', title: 'You approved this change.', body: `Approved at risk ${this.risk.score} (${this.risk.band.label}).` };
        }
        if (d === 'conditional') {
            const c = this.store.conditions[this.store.conditions.length - 1];
            const related = c.factorIds.length ? ` Related to ${labels(c.factorIds)}.` : '';
            return {
                theme: 'slds-theme_warning',
                icon: 'utility:checkin',
                iconText: 'Checkpoint',
                title: `Approved with conditions. Implement is blocked until ${c.confirmer} confirms them.`,
                body: `"${c.condition}"${related}`,
            };
        }
        if (d === 'rejected') {
            return { theme: 'slds-theme_error', icon: 'utility:error', iconText: 'Error', title: 'You rejected this change.', body: `${CHANGE.requester} has been told.` };
        }
        return {
            theme: 'slds-scoped-notification_light',
            icon: 'utility:info',
            iconText: 'Information',
            title: `Changes requested from ${CHANGE.requester}. The change is back at Assess.`,
            body: `Change: ${labels(this.store.changeRequest.factorIds)}. "${this.store.changeRequest.note}"`,
            canResubmit: true,
        };
    }

    get bannerClass() {
        return `slds-scoped-notification slds-media slds-media_center slds-m-top_small ${this.decisionBanner?.theme}`;
    }

    get activityItems() {
        const items = [
            { key: 'sub', icon: 'standard:change_request', title: `${CHANGE.requester} submitted for approval`, meta: CHANGE.submitted },
            { key: 'score', icon: 'standard:indicator_performance_period', title: 'Risk score calculated: 74 (High)', meta: `Enhanced · ${CHANGE.calculatedAt}` },
            { key: 'lena', icon: 'standard:approval', title: 'Lena Hoffmann approved', meta: '10:58 AM today' },
        ];
        if (this.store.changeRequest) {
            items.push({ key: 'sb', icon: 'standard:approval', title: `${REVIEWER.name} requested changes`, meta: `"${this.store.changeRequest.note}"` });
        }
        if (this.store.resubmitted) {
            items.push({ key: 'rs', icon: 'standard:change_request', title: `${CHANGE.requester} resubmitted: When scheduled → Non-business hours`, meta: `Risk score recalculated: ${this.risk.score} (${this.risk.band.label})` });
        }
        this.store.conditions.forEach((c, i) => {
            items.push({ key: `cv-${i}`, icon: 'standard:approval', title: `${REVIEWER.name} approved with conditions`, meta: c.condition });
            items.push({ key: `ck-${i}`, icon: 'standard:task', title: `Pre-implementation checkpoint created for ${c.confirmer}`, meta: 'Blocks the Implement stage until confirmed' });
        });
        if (this.decision === 'approved') items.push({ key: 'ap', icon: 'standard:approval', title: `${REVIEWER.name} approved`, meta: 'Just now' });
        if (this.decision === 'rejected') items.push({ key: 'rj', icon: 'standard:approval', title: `${REVIEWER.name} rejected`, meta: 'Just now' });
        return items.reverse();
    }

    /* ---------- demo controls ---------- */

    get demoStates() {
        return DEMO_STATES.map((s) => ({ ...s, checked: s.value === this.scoreState }));
    }

    handleDemoState(event) {
        const value = event.detail.value;
        if (value === 'reset') {
            resetDemo();
            this.activeTab = 'summary';
            this.highlightId = null;
            return;
        }
        setScoreState(value);
    }
}
