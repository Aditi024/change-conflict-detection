import { LightningElement } from 'lwc';
import RiskCaveatModal from 'ui/riskCaveatModal';
import RiskSendBackModal from 'ui/riskSendBackModal';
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
    approveWithCaveat,
    sendBack,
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
    detailsOpen = true;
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

    get canDecide() {
        return !this.isDecided;
    }

    get actionsDisabled() {
        return this.isDecided;
    }

    get stage() {
        return this.decision === 'sentBack' ? 'Assess' : this.decision === 'approved' || this.decision === 'caveat' ? 'Scheduled' : CHANGE.stage;
    }

    get pathSteps() {
        const current = STAGES.indexOf(this.stage);
        return STAGES.map((label, i) => {
            const status = i < current ? 'done' : i === current ? 'current' : 'upcoming';
            return {
                label,
                className: `c-path__step c-path__step_${status}`,
                ariaCurrent: status === 'current' ? 'step' : null,
                assistive: status === 'done' ? 'Complete' : status === 'current' ? 'Current stage' : '',
            };
        });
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
            approved: ['Approved', 'c-approval-badge_done'],
            caveat: ['Approved with caveat', 'c-approval-badge_warn'],
            rejected: ['Rejected', 'c-approval-badge_error'],
            sentBack: ['Sent back', 'c-approval-badge_warn'],
        }[d] ?? ['Pending', 'c-approval-badge_pending'];
        return [
            { id: 'a1', initials: 'LH', name: 'Lena Hoffmann', role: 'Service owner · Card Payments', status: 'Approved', badgeClass: 'c-approval-badge_done' },
            { id: 'a2', initials: REVIEWER.initials, name: REVIEWER.name, role: REVIEWER.role, status: mine[0], badgeClass: mine[1] },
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

    tabClass(id) {
        return id === this.activeTab ? 'c-workspace__tab c-workspace__tab_active' : 'c-workspace__tab';
    }

    get summaryTabClass() {
        return this.tabClass('summary');
    }
    get detailsTabClass() {
        return this.tabClass('details');
    }
    get riskTabClass() {
        return this.tabClass('risk');
    }
    get activityTabClass() {
        return this.tabClass('activity');
    }
    get summarySelected() {
        return String(this.activeTab === 'summary');
    }
    get detailsSelected() {
        return String(this.activeTab === 'details');
    }
    get riskSelected() {
        return String(this.activeTab === 'risk');
    }
    get activitySelected() {
        return String(this.activeTab === 'activity');
    }
    get isSummaryTab() {
        return this.activeTab === 'summary';
    }
    get isDetailsTab() {
        return this.activeTab === 'details';
    }
    get isRiskTab() {
        return this.activeTab === 'risk';
    }
    get isActivityTab() {
        return this.activeTab === 'activity';
    }

    handleTab(event) {
        this.activeTab = event.currentTarget.dataset.tab;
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

    handleDetailsToggle() {
        this.detailsOpen = !this.detailsOpen;
    }

    get detailsToggleIcon() {
        return this.detailsOpen ? 'utility:chevronup' : 'utility:chevrondown';
    }

    get detailsToggleLabel() {
        return this.detailsOpen ? 'Collapse change details' : 'Expand change details';
    }

    get detailsCardClass() {
        return this.detailsOpen ? 'c-console-card' : 'c-console-card c-console-card_collapsed';
    }

    /* ---------- risk actions ---------- */

    get caveatFactorIds() {
        return this.store.caveats.flatMap((c) => c.factorIds);
    }

    get sendBackFactorIds() {
        return this.store.sendBack?.factorIds ?? [];
    }

    handleRecalculate() {
        recalculate();
    }

    handleAskAgent() {
        this.querySelector('ui-risk-agent-panel')?.ask('explain');
    }

    handleAskChange(event) {
        this.openSendBack([event.detail.factorId]);
    }

    handleAddCaveat(event) {
        this.openCaveat([event.detail.factorId]);
    }

    /* ---------- decisions ---------- */

    handleApprove() {
        approve();
    }

    handleReject() {
        reject();
    }

    handleCaveatClick() {
        this.openCaveat(this.risk.top ? [this.risk.top.id] : []);
    }

    handleSendBackClick() {
        this.openSendBack(this.risk.top ? [this.risk.top.id] : []);
    }

    async openCaveat(preselected) {
        const result = await RiskCaveatModal.open({
            size: 'small',
            label: 'Approve with caveat',
            factors: this.risk.factors,
            preselected,
        });
        if (result) approveWithCaveat(result);
    }

    async openSendBack(preselected) {
        const result = await RiskSendBackModal.open({
            size: 'small',
            label: 'Send back to requester',
            factors: this.risk.factors,
            preselected,
            requester: CHANGE.requester,
        });
        if (result) sendBack(result);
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
            return { variant: 'success', icon: 'utility:success', title: 'You approved this change.', body: `Approved at risk ${this.risk.score} (${this.risk.band.label}).` };
        }
        if (d === 'caveat') {
            const c = this.store.caveats[this.store.caveats.length - 1];
            return { variant: 'warning', icon: 'utility:warning', title: 'Approved with caveat.', body: `${c.condition} (on ${labels(c.factorIds)})${c.notify ? ' · Implementer notified.' : ''}` };
        }
        if (d === 'rejected') {
            return { variant: 'error', icon: 'utility:error', title: 'You rejected this change.', body: `${CHANGE.requester} has been told.` };
        }
        return {
            variant: 'info',
            icon: 'utility:info',
            title: `Sent back to ${CHANGE.requester}.`,
            body: `Asked to change: ${labels(this.store.sendBack.factorIds)}. "${this.store.sendBack.note}"`,
            canResubmit: true,
        };
    }

    get bannerClass() {
        return `slds-scoped-notification slds-media slds-media_center c-decision c-decision_${this.decisionBanner?.variant}`;
    }

    get activityItems() {
        const items = [
            { key: 'sub', icon: 'standard:change_request', title: `${CHANGE.requester} submitted for approval`, meta: CHANGE.submitted },
            { key: 'score', icon: 'standard:indicator_performance_period', title: 'Risk score calculated: 74 (High)', meta: `Enhanced · ${CHANGE.calculatedAt}` },
            { key: 'lena', icon: 'standard:approval', title: 'Lena Hoffmann approved', meta: '10:58 AM today' },
        ];
        if (this.store.sendBack) {
            items.push({ key: 'sb', icon: 'standard:approval', title: `${REVIEWER.name} sent it back`, meta: `"${this.store.sendBack.note}"` });
        }
        if (this.store.resubmitted) {
            items.push({ key: 'rs', icon: 'standard:change_request', title: `${CHANGE.requester} resubmitted: When scheduled → Non-business hours`, meta: `Risk score recalculated: ${this.risk.score} (${this.risk.band.label})` });
        }
        this.store.caveats.forEach((c, i) => {
            items.push({ key: `cv-${i}`, icon: 'standard:approval', title: `${REVIEWER.name} approved with caveat`, meta: c.condition });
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
