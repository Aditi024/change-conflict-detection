import { LightningElement, api } from 'lwc';
import { AGENT_PROMPTS, AGENT_ANSWERS } from 'data/changeRisk';

/**
 * Right column: approval steps (the reviewer decides on their own step) and
 * S3 · Agentforce deep dive. Suggested prompts only; every answer cites
 * factor rows as chips, and a chip jumps to that row in the Risk tab.
 */
export default class RiskAgentPanel extends LightningElement {
    static renderMode = 'light';

    @api risk;
    @api approvals = [];

    messages = [];
    thinking = false;
    _seq = 0;

    @api
    ask(promptId) {
        const prompt = AGENT_PROMPTS.find((p) => p.id === promptId);
        if (!prompt || this.thinking) return;
        this._seq += 1;
        const seq = this._seq;
        this.messages = [...this.messages, { key: `q-${seq}`, isUser: true, text: prompt.label }];
        this.thinking = true;
        // eslint-disable-next-line @lwc/lwc/no-async-operation
        setTimeout(() => {
            const answer = AGENT_ANSWERS[promptId];
            this.messages = [
                ...this.messages,
                { key: `a-${seq}`, isUser: false, text: answer.text, factorIds: answer.factors },
            ];
            this.thinking = false;
        }, 700);
    }

    get prompts() {
        return AGENT_PROMPTS;
    }

    get hasMessages() {
        return this.messages.length > 0;
    }

    get renderedMessages() {
        const byId = Object.fromEntries((this.risk?.factors ?? []).map((f) => [f.id, f]));
        return this.messages.map((m) => ({
            ...m,
            itemClass: m.isUser ? 'slds-chat-listitem slds-chat-listitem_outbound' : 'slds-chat-listitem slds-chat-listitem_inbound',
            textClass: m.isUser
                ? 'slds-chat-message__text slds-chat-message__text_outbound'
                : 'slds-chat-message__text slds-chat-message__text_inbound',
            chips: (m.factorIds || [])
                .filter((id) => byId[id])
                .map((id) => ({
                    key: `${m.key}-${id}`,
                    id,
                    label: `${byId[id].label} · ${byId[id].points} pts`,
                    title: `Show ${byId[id].label} in the breakdown`,
                })),
        }));
    }

    get hasApprovals() {
        return this.approvals && this.approvals.length > 0;
    }

    handlePrompt(event) {
        this.ask(event.currentTarget.dataset.id);
    }

    handleApprove() {
        this.dispatchEvent(new CustomEvent('approve'));
    }

    handleApproveMenu(event) {
        if (event.detail.value === 'conditions') this.dispatchEvent(new CustomEvent('approvewithconditions'));
    }

    handleRequestChanges() {
        this.dispatchEvent(new CustomEvent('requestchanges'));
    }

    handleReject() {
        this.dispatchEvent(new CustomEvent('reject'));
    }

    handleChip(event) {
        this.dispatchEvent(new CustomEvent('focusfactor', { detail: { factorId: event.currentTarget.dataset.id } }));
    }
}
