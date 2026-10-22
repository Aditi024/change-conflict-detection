import { LightningElement, api } from 'lwc';
import {
    INCIDENT,
    getState,
    subscribe,
    linkCase,
    associateImpact,
    queueNotify,
} from 'data/demo';

export default class CoworkerChat extends LightningElement {
    static renderMode = 'light';

    /** csr | itsm */
    @api persona = 'csr';
    @api flush = false;

    composerValue = '';
    messages = [];
    thinking = false;
    caseLinked = false;
    associated = false;
    notified = false;
    started = false;
    _unsub;

    connectedCallback() {
        this._unsub = subscribe(() => this._sync());
        this._sync();
        this._seed();
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    _sync() {
        const state = getState();
        this.caseLinked = state.caseLinked;
        this.associated = state.associated;
        this.notified = state.notified;
    }

    get isCsr() {
        return this.persona !== 'itsm';
    }

    get rootClass() {
        return this.flush ? 'c-coworker c-coworker_flush' : 'c-coworker';
    }

    get heading() {
        return this.isCsr ? 'Service Assistant' : 'Coworker';
    }

    get subtitle() {
        return this.isCsr ? 'Helping Chris with this case' : 'Triage assist for this incident';
    }

    get composerLabel() {
        return this.isCsr ? 'Message Service Assistant' : 'Message Coworker';
    }

    get placeholder() {
        return this.isCsr ? 'Ask about this case...' : 'Associate impacted customers and notify them';
    }

    get thinkingLabel() {
        return this.isCsr ? 'Matching this case to live incidents' : 'Reading CMDB service topology';
    }

    get showPrimaryAction() {
        if (this.thinking) return false;
        if (this.isCsr) return this.started && !this.caseLinked;
        return this.started && !this.associated;
    }

    get primaryLabel() {
        return this.isCsr ? 'Add to Case' : 'Do it';
    }

    handleComposerInput(event) {
        this.composerValue = event.detail.value;
    }

    handleSend() {
        const text = (this.composerValue || '').trim() || this.placeholder;
        this.composerValue = '';
        this.started = true;
        this.messages = this._withClasses([
            ...this.messages,
            { id: `user-${this.messages.length}`, role: 'user', text },
        ]);
        this._respond();
    }

    handlePrimary() {
        if (this.isCsr) {
            this._confirmLink();
        } else {
            this._confirmAssociate();
        }
    }

    _seed() {
        if (this.isCsr) {
            this.messages = this._withClasses([
                {
                    id: 'seed-csr',
                    role: 'agent',
                    text: `This case matches active incident ${INCIDENT.number} — ${INCIDENT.title}, a P1 with a ${INCIDENT.eta} restoration window. Add it to this case so Ankit gets proactive updates.`,
                },
            ]);
            this.started = true;
        } else {
            this.messages = this._withClasses([
                {
                    id: 'seed-itsm',
                    role: 'agent',
                    text: `I've triaged ${INCIDENT.number}. Using CMDB service topology, I found ${INCIDENT.impactedAccountCount} impacted enterprise accounts and ${INCIDENT.openCaseCount} already-open cases related to this fiber cut. I can associate the impacted customers, link the open cases, and send a proactive notification.`,
                },
            ]);
            this.started = true;
        }
    }

    _respond() {
        this.thinking = true;
        window.setTimeout(() => {
            this.thinking = false;
            if (this.isCsr) {
                this.messages = this._withClasses([
                    ...this.messages,
                    {
                        id: 'csr-match',
                        role: 'agent',
                        text: `This looks related to ${INCIDENT.number} — ${INCIDENT.title}, an active P1 with a ${INCIDENT.eta} SLA. Would you like me to link this case to it?`,
                    },
                ]);
            } else {
                this._confirmAssociate();
            }
        }, 800);
    }

    _confirmLink() {
        linkCase();
        this.messages = this._withClasses([
            ...this.messages,
            {
                id: 'csr-done',
                role: 'agent',
                text: `Linked. The incident banner is on the case, and Bangalore Tech Corp will receive proactive updates from ${INCIDENT.number}.`,
            },
        ]);
    }

    _confirmAssociate() {
        associateImpact();
        queueNotify();
        this.messages = this._withClasses([
            ...this.messages,
            {
                id: 'itsm-done',
                role: 'agent',
                text: `Done. ${INCIDENT.impactedAccountCount} accounts and ${INCIDENT.openCaseCount} cases are associated. Recipients from linked cases are ready in Communications, and a proactive notification is queued.`,
            },
        ]);
    }

    _withClasses(messages) {
        return messages.map((message) => ({
            ...message,
            rowClass: message.role === 'user' ? 'c-coworker__row-user' : 'c-coworker__row-agent',
            bubbleClass:
                message.role === 'user' ? 'c-coworker__bubble-user' : 'c-coworker__bubble-agent',
        }));
    }
}
