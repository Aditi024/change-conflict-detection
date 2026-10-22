import { LightningElement, api } from 'lwc';

/**
 * Agentforce panel conversation that surfaces an emerging case cluster.
 * Replaces the queue banner card: the nudge now arrives as an Agentforce message.
 *
 * Events: createincident, continuemonitoring, opencase (detail: { number }).
 */
export default class ClusterAgentPanel extends LightningElement {
    static renderMode = 'light';

    @api cluster;
    @api cases = [];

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
        return c
            ? `I've detected an emerging cluster of ${c.caseCount} similar cases that may indicate a Major Incident.`
            : '';
    }

    get facts() {
        const c = this.cluster;
        if (!c) return [];
        return [
            { label: 'Primary Symptom', value: c.symptom },
            { label: 'Affected Region', value: c.region },
            { label: 'Time Window', value: `Last ${c.windowMinutes} minutes` },
        ];
    }

    get suggestedCIs() {
        return this.cluster?.suggestedCIs ?? [];
    }

    get reasons() {
        const c = this.cluster;
        if (!c) return [];
        return [
            'Similar case descriptions across languages',
            'Same suggested Configuration Items',
            `Spread across ${c.countries.length} countries in ${c.region}`,
            `Cases arrived within a tight ${c.windowMinutes}-minute window`,
        ];
    }

    get supportCases() {
        return this.cases.slice(0, 3).map((c) => ({
            number: c.number,
            subject: c.subject,
            meta: `${c.contact} · ${c.opened.split(', ')[1]}`,
        }));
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
