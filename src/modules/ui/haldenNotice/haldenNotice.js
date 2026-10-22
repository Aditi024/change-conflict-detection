import { LightningElement } from 'lwc';
import { INCIDENT_BROADCAST, getClusterIncident, subscribeClusterIncident } from 'data/cluster';

/** Halden Home's service notice; it appears once Raj accepts the Major Incident (R264 broadcast). */
export default class HaldenNotice extends LightningElement {
    static renderMode = 'light';

    incident = getClusterIncident();
    broadcast = INCIDENT_BROADCAST;
    _unsub;

    connectedCallback() {
        this._unsub = subscribeClusterIncident((incident) => {
            this.incident = incident;
        });
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    get accepted() {
        return this.incident.accepted;
    }

    get updatedLabel() {
        return INCIDENT_BROADCAST.sentAt.toLowerCase();
    }
}
