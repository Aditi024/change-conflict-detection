import { LightningElement } from 'lwc';
import { CASE_RECORD, CUSTOMER, INCIDENT, getState, subscribe } from 'data/demo';

export default class CaseRecord extends LightningElement {
    static renderMode = 'light';
    caseLinked = false;
    bannerDismissed = false;
    activeTab = 'feed';
    _unsub;

    connectedCallback() {
        this._unsub = subscribe(() => {
            this.caseLinked = getState().caseLinked;
        });
        this.caseLinked = getState().caseLinked;
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    get incidentNumber() {
        return INCIDENT.number;
    }

    get incidentEtr() {
        return '2h';
    }

    get showBanner() {
        return this.caseLinked && !this.bannerDismissed;
    }

    get caseNumber() {
        return CASE_RECORD.number;
    }

    get accountName() {
        return CUSTOMER.account;
    }

    get contactName() {
        return CUSTOMER.name;
    }

    get contactEmail() {
        return CUSTOMER.email;
    }

    get contactInitials() {
        return CUSTOMER.name
            .split(' ')
            .map((part) => part[0])
            .join('')
            .slice(0, 2)
            .toUpperCase();
    }

    get subject() {
        return CASE_RECORD.subject;
    }

    get description() {
        return CASE_RECORD.description;
    }

    get priority() {
        return CASE_RECORD.priority;
    }

    get status() {
        return this.caseLinked ? 'Working' : CASE_RECORD.status;
    }

    get origin() {
        return CASE_RECORD.origin;
    }

    get assetName() {
        return INCIDENT.affectedCi;
    }

    get relatedIncident() {
        return this.caseLinked ? INCIDENT.number : 'Not linked';
    }

    get isFeedTab() {
        return this.activeTab === 'feed';
    }

    get isDetailsTab() {
        return this.activeTab === 'details';
    }

    get isRelatedTab() {
        return this.activeTab === 'related';
    }

    get feedTabClass() {
        return this.activeTab === 'feed' ? 'c-feed__tab c-feed__tab_active' : 'c-feed__tab';
    }

    get detailsTabClass() {
        return this.activeTab === 'details' ? 'c-feed__tab c-feed__tab_active' : 'c-feed__tab';
    }

    get relatedTabClass() {
        return this.activeTab === 'related' ? 'c-feed__tab c-feed__tab_active' : 'c-feed__tab';
    }

    get pathSteps() {
        const linked = this.caseLinked;
        return [
            { id: 'open', label: 'Open', state: 'done' },
            { id: 'triage', label: 'Triage', state: linked ? 'done' : 'current' },
            { id: 'linked', label: 'Linked', state: linked ? 'current' : 'upcoming' },
            { id: 'restoring', label: 'Restoring', state: 'upcoming' },
            { id: 'restored', label: 'Restored', state: 'upcoming' },
        ].map((step) => ({
            ...step,
            className: `c-path__step c-path__step_${step.state}`,
        }));
    }

    get auditItems() {
        const items = [
            {
                id: 'created',
                title: 'Case created from portal',
                time: 'Today · 9:22 AM',
                description: `${CUSTOMER.name} submitted this case from the Apex Fiber portal.`,
            },
            {
                id: 'routed',
                title: 'Omni-Channel routed to Chris Baker',
                time: 'Today · 9:23 AM',
                description: 'Assigned from the customer support queue.',
            },
        ];
        if (this.caseLinked) {
            items.push({
                id: 'linked',
                title: `Linked to ${INCIDENT.number}`,
                time: 'Just now',
                description: `${INCIDENT.title}. Estimated restoration: ${INCIDENT.eta}.`,
            });
        }
        return items;
    }

    get feedItems() {
        const items = [
            {
                id: 'portal',
                name: 'Apex Fiber Portal',
                time: 'Today · 9:22 AM',
                icon: 'standard:case',
                body: `${CUSTOMER.name} logged this case: ${CASE_RECORD.subject}.`,
            },
            {
                id: 'assistant',
                name: 'Service Assistant',
                time: 'Today · 9:23 AM',
                icon: 'standard:bot',
                body: `This looks like an IT service issue. Active incident ${INCIDENT.number} — ${INCIDENT.title} — matches the Bangalore office outage. Use Add to Case in Service Assistant to link it.`,
            },
        ];
        if (this.caseLinked) {
            items.unshift({
                id: 'linked',
                name: 'Service Assistant',
                time: 'Just now',
                icon: 'standard:bot',
                body: `This case is now related to ${INCIDENT.number}. Ankit will receive proactive restoration updates.`,
            });
        }
        return items;
    }

    handleTab(event) {
        this.activeTab = event.currentTarget.dataset.tab;
    }

    handleIncidentClick(event) {
        event.preventDefault();
    }

    handleDismissBanner() {
        this.bannerDismissed = true;
    }
}
