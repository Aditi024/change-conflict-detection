import { LightningElement, api } from 'lwc';
import { CHILD_CASE, CLUSTER, getClusterIncident, subscribeClusterIncident } from 'data/cluster';
import { navigate } from '../../../router';

/**
 * Olivia's support request, shown the way retail help centres show one: status, latest update
 * and a request history. Her case is a child of the Major Incident, so the update arrives on
 * its own once Raj accepts it. `compact` drops the history (portal home).
 */
export default class HaldenRequest extends LightningElement {
    static renderMode = 'light';

    @api compact = false;

    incident = getClusterIncident();
    subject = CHILD_CASE.subject;
    reference = CHILD_CASE.number;
    openedLabel = `Sent today at ${CLUSTER.lastSeen}`;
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

    get statusLabel() {
        return this.accepted ? 'We are fixing it' : 'Received';
    }

    get statusClass() {
        return this.accepted ? 'slds-theme_warning' : '';
    }

    get latestUpdate() {
        return this.accepted
            ? {
                  time: 'Updated just now',
                  body:
                      'This is part of a checkout problem we are already fixing. Your card was not charged and your ' +
                      'basket is saved. We will let you know here when you can check out again, so there is no need to contact us.',
              }
            : {
                  time: `Updated today at ${CLUSTER.lastSeen}`,
                  body: 'Thanks for getting in touch. We have your request and will reply as soon as we can.',
              };
    }

    get history() {
        const items = [];
        if (this.accepted) {
            items.push({
                id: 'known-issue',
                title: 'Linked to a known checkout problem',
                time: 'Just now',
                body: 'Your card was not charged. We will update you here when the fix is in.',
            });
        }
        items.push(
            {
                id: 'received',
                title: 'We received your request',
                time: `Today, ${CLUSTER.lastSeen}`,
                body: 'A member of our team will look at it.',
            },
            {
                id: 'sent',
                title: 'You contacted us',
                time: `Today, ${CLUSTER.lastSeen}`,
                body: CHILD_CASE.description,
            }
        );
        return items.map((item, index) => ({
            ...item,
            className: index === 0 ? 'c-halden-request__event c-halden-request__event_latest' : 'c-halden-request__event',
        }));
    }

    handleOpen() {
        navigate('/help');
    }
}
