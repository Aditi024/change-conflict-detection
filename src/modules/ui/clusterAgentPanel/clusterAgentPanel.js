import { LightningElement, api } from 'lwc';

/**
 * Agentforce panel conversation that surfaces an emerging case cluster.
 * Replaces the queue banner card: the nudge now arrives as an Agentforce message.
 *
 * Shows a confirmation once the cluster's incident is proposed (incident.proposed).
 *
 * Events: createincident, continuemonitoring, opencase (detail: { number }).
 */
export default class ClusterAgentPanel extends LightningElement {
    static renderMode = 'light';

    @api cluster;
    @api cases = [];
    @api incidentManager = 'Raj';

    @api
    get incident() {
        return this._incident;
    }
    set incident(value) {
        if (value?.proposed && !this._incident?.proposed) {
            this._scrollToEnd = true;
        }
        this._incident = value;
    }

    _incident;

    draft = '';
    sentMessages = [];
    _scrollToEnd = false;

    renderedCallback() {
        if (this._scrollToEnd) {
            this._scrollToEnd = false;
            const thread = this.querySelector('.c-agent__thread');
            thread.scrollTop = thread.scrollHeight;
        }
    }

    get isSendDisabled() {
        return !this.draft.trim();
    }

    get intro() {
        const c = this.cluster;
        return c ? `${c.caseCount} similar cases in ${c.windowMinutes} minutes may be a Major Incident.` : '';
    }

    get facts() {
        const c = this.cluster;
        if (!c) return [];
        return [
            { label: 'Symptom', value: 'Checkout timeout at payment' },
            { label: 'Region', value: `${c.region} · ${c.countries.length} countries` },
            { label: 'Likely CIs', value: c.suggestedCIs.map((ci) => ci.split(' · ')[0]).join(', ') },
        ];
    }

    get confidenceLabel() {
        return `${this.cluster?.confidence ?? 0}% Confidence`;
    }

    get signals() {
        return (this.cluster?.signals ?? []).map((signal) => ({
            ...signal,
            scoreLabel: `${signal.score}%`,
            ariaLabel: `${signal.label} match ${signal.score}%`,
        }));
    }

    get isProposed() {
        return Boolean(this.incident?.proposed);
    }

    get showChoice() {
        return !this.isProposed;
    }

    get confirmationText() {
        const i = this.incident;
        if (!i) return '';
        return `Created ${i.number} and linked ${this.cases.length} cases as child cases.`;
    }

    get statusLabel() {
        return this.incident?.accepted ? 'In Progress' : 'Proposed';
    }

    get proposedFacts() {
        const i = this.incident;
        if (!i) return [];
        return [
            { label: 'Subject', value: i.subject },
            { label: 'Impact', value: i.impact },
            { label: 'Child Cases', value: String(this.cases.length) },
            { label: 'Incident Manager', value: i.accepted ? this.incidentManager : 'Unassigned' },
        ];
    }

    get supportCases() {
        return this.cases.slice(0, 3).map((c) => ({ number: c.number, subject: c.subject }));
    }

    handleDraftChange(event) {
        this.draft = event.detail.value;
    }

    handleComposerKeydown(event) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            this.draft = event.target.value;
            this.handleSend();
        }
    }

    handleSend() {
        const text = this.draft.trim();
        if (!text) return;
        this.sentMessages = [...this.sentMessages, { id: `msg-${this.sentMessages.length}`, text }];
        this.draft = '';
        this._scrollToEnd = true;
    }

    handleCaseClick(event) {
        event.preventDefault();
        this.dispatchEvent(
            new CustomEvent('opencase', { detail: { number: event.currentTarget.dataset.number } })
        );
    }

    handleCreate() {
        this.dispatchEvent(new CustomEvent('createincident', { detail: { clusterId: this.cluster?.id } }));
    }

    handleContinue() {
        this.dispatchEvent(new CustomEvent('continuemonitoring', { detail: { clusterId: this.cluster?.id } }));
    }
}
