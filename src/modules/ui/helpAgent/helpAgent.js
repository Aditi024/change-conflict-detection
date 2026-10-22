import { LightningElement } from 'lwc';
import { INCIDENT, getState, subscribe, linkCase, queueNotify } from 'data/demo';

const PROMPT_STATUS = 'What\'s going on with my internet? When will it be fixed?';
const PROMPT_NOTIFY = 'Notify me when it\'s resolved.';

export default class HelpAgent extends LightningElement {
    static renderMode = 'light';

    isOpen = false;
    composerValue = '';
    messages = [];
    thinking = false;
    caseLinked = false;
    notified = false;
    _unsub;

    get incidentNumber() {
        return INCIDENT.number;
    }

    get incidentTitle() {
        return `${INCIDENT.number} — ${INCIDENT.title}`;
    }

    connectedCallback() {
        this._unsub = subscribe(() => {
            this.caseLinked = getState().caseLinked;
            this.notified = getState().notified;
        });
        const state = getState();
        this.caseLinked = state.caseLinked;
        this.notified = state.notified;
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    get hasMessages() {
        return this.messages.length > 0;
    }

    get showStatusChip() {
        return !this.messages.some((message) => message.id === 'user-status');
    }

    get showNotifyChip() {
        return this.caseLinked && !this.notified && !this.thinking;
    }

    get panelClass() {
        return this.isOpen ? 'c-help c-help_open' : 'c-help';
    }

    get toggleLabel() {
        return this.isOpen ? 'Close Help Agent' : 'Open Help Agent';
    }

    handleToggle() {
        this.isOpen = !this.isOpen;
        if (this.isOpen && this.messages.length === 0) {
            this.messages = this._withClasses([
                {
                    id: 'greet',
                    role: 'agent',
                    text: 'Hi Ankit — I can check live incident status for Bangalore Tech Corp. What do you need?',
                },
            ]);
        }
    }

    handleComposerInput(event) {
        this.composerValue = event.detail.value;
    }

    handleComposerKey(event) {
        if (event.key === 'Enter' && !event.shiftKey) {
            event.preventDefault();
            this.handleSend();
        }
    }

    handleChipStatus() {
        this.composerValue = PROMPT_STATUS;
        this.handleSend();
    }

    handleChipNotify() {
        this.composerValue = PROMPT_NOTIFY;
        this.handleSend();
    }

    handleSend() {
        const text = (this.composerValue || '').trim();
        if (!text || this.thinking) return;
        this.composerValue = '';
        const isNotify = /notify/i.test(text);
        const userId = isNotify ? 'user-notify' : 'user-status';
        this.messages = this._withClasses([
            ...this.messages,
            { id: userId, role: 'user', text },
        ]);
        this.thinking = true;
        window.setTimeout(() => {
            this.thinking = false;
            if (isNotify) {
                queueNotify();
                this.messages = this._withClasses([
                    ...this.messages,
                    {
                        id: 'agent-notify',
                        role: 'agent',
                        text: `You will be notified as soon as ${INCIDENT.number} is resolved. I will send the update to your case and email.`,
                    },
                ]);
            } else {
                linkCase();
                this.messages = this._withClasses([
                    ...this.messages,
                    {
                        id: 'agent-status',
                        role: 'agent',
                        isIncident: true,
                        text: `We've detected a regional fiber cut affecting your area (${INCIDENT.number}). Our engineers are already on-site and the estimated restoration time is ${INCIDENT.eta}. I've linked your case to this incident and you'll be notified the moment it's resolved.`,
                    },
                ]);
            }
        }, 900);
    }

    _withClasses(messages) {
        return messages.map((message) => ({
            ...message,
            rowClass: message.role === 'user' ? 'c-help__row-user' : 'c-help__row-agent',
            bubbleClass: message.role === 'user' ? 'c-help__bubble-user' : 'c-help__bubble-agent',
            avatarClass: message.role === 'user' ? 'c-help__avatar-user' : 'c-help__avatar-agent',
            avatar: message.role === 'user' ? 'AA' : 'HA',
        }));
    }
}
