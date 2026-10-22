import { LightningElement } from 'lwc';
import {
    CHILD_CASE,
    CLUSTER,
    INCIDENT_BROADCAST,
    MAJOR_INCIDENT_MANAGER,
    getClusterIncident,
    subscribeClusterIncident,
} from 'data/cluster';

/**
 * Lena's view of Olivia's case once Maya links the cluster to a Major Incident (R266, CS Agent).
 * The case shows its parent incident and picks up incident updates without Lena replying.
 */
export default class ChildCase extends LightningElement {
    static renderMode = 'light';

    incident = getClusterIncident();
    childCase = CHILD_CASE;
    activeTab = 'feed';
    _unsub;

    connectedCallback() {
        this._unsub = subscribeClusterIncident((incident) => {
            this.incident = incident;
        });
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    get linked() {
        return this.incident.proposed;
    }

    get accepted() {
        return this.incident.accepted;
    }

    get status() {
        return this.linked ? 'Waiting on Incident' : this.childCase.status;
    }

    get parentIncident() {
        return this.linked ? this.incident.number : 'None';
    }

    get alertClass() {
        return this.accepted
            ? 'slds-notify slds-notify_alert slds-theme_success c-child-alert'
            : 'slds-notify slds-notify_alert c-child-alert';
    }

    get alertIcon() {
        if (this.accepted) return 'utility:success';
        return this.linked ? 'utility:link' : 'utility:einstein';
    }

    get alertText() {
        const firstName = this.childCase.contact.split(' ')[0];
        if (this.accepted) {
            return `Child case of ${this.incident.number}. Agentforce sent ${firstName} the incident update, so no reply is needed from you.`;
        }
        if (this.linked) {
            return `Child case of ${this.incident.number}. Incident updates will post to this case and reach ${firstName} automatically.`;
        }
        return `Agentforce matched this case to emerging cluster ${CLUSTER.id} (${CLUSTER.confidence}% confidence). Your manager is reviewing it.`;
    }

    get detailFields() {
        const c = this.childCase;
        return [
            { label: 'Case Number', value: c.number },
            { label: 'Status', value: this.status },
            { label: 'Contact', value: c.contact },
            { label: 'Country', value: c.country },
            { label: 'Priority', value: c.priority },
            { label: 'Channel', value: c.channel },
            { label: 'Order', value: c.order },
            { label: 'Opened', value: c.opened },
            { label: 'Parent Incident', value: this.parentIncident },
        ];
    }

    get incidentFields() {
        const i = this.incident;
        return [
            { label: 'Incident', value: i.number },
            { label: 'Status', value: this.accepted ? 'In Progress' : 'Proposed' },
            { label: 'Subject', value: i.subject },
            { label: 'Incident Manager', value: this.accepted ? MAJOR_INCIDENT_MANAGER : 'Unassigned' },
        ];
    }

    get pathSteps() {
        const linked = this.linked;
        return [
            { id: 'new', label: 'New', state: linked ? 'done' : 'current' },
            { id: 'waiting', label: 'Waiting on Incident', state: linked ? 'current' : 'upcoming' },
            { id: 'resolved', label: 'Resolved', state: 'upcoming' },
            { id: 'closed', label: 'Closed', state: 'upcoming' },
        ].map((step) => ({
            ...step,
            className: `c-path__step c-path__step_${step.state}`,
        }));
    }

    get feedItems() {
        const i = this.incident;
        const c = this.childCase;
        const items = [];
        if (this.accepted) {
            items.push(
                {
                    id: 'broadcast',
                    name: 'Agentforce',
                    time: INCIDENT_BROADCAST.sentAt,
                    icon: 'standard:bot',
                    body: `Sent the incident update to ${c.contact} by email and portal: "${INCIDENT_BROADCAST.body}"`,
                },
                {
                    id: 'accepted',
                    name: MAJOR_INCIDENT_MANAGER,
                    time: 'Just now',
                    icon: 'standard:user',
                    body: `Accepted ${i.number} and started a swarm in ${i.swarmChannel}.`,
                }
            );
        }
        if (this.linked) {
            items.push({
                id: 'linked',
                name: 'Agentforce',
                time: i.proposedAt,
                icon: 'standard:bot',
                body: `Linked this case as a child of ${i.number}, proposed by ${i.proposedBy}. Incident updates will post here.`,
            });
        }
        items.push({
            id: 'customer',
            name: c.contact,
            time: `Today · ${CLUSTER.lastSeen} AM`,
            icon: 'standard:contact',
            body: c.description,
        });
        return items;
    }

    get isFeedTab() {
        return this.activeTab === 'feed';
    }

    get isDetailsTab() {
        return this.activeTab === 'details';
    }

    get feedTabClass() {
        return this.tabClass('feed');
    }

    get detailsTabClass() {
        return this.tabClass('details');
    }

    tabClass(tab) {
        return this.activeTab === tab ? 'c-feed__tab c-feed__tab_active' : 'c-feed__tab';
    }

    handleTab(event) {
        this.activeTab = event.currentTarget.dataset.tab;
    }
}
