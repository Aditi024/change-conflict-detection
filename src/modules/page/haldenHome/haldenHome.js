import { LightningElement } from 'lwc';
import { CHILD_CASE, getClusterIncident, subscribeClusterIncident } from 'data/cluster';

const ORDER_STEPS = [
    { id: 'basket', label: 'Basket saved' },
    { id: 'payment', label: 'Payment' },
    { id: 'confirmed', label: 'Order confirmed' },
    { id: 'delivery', label: 'Delivery and install' },
];

/**
 * Olivia's Halden Home self-service portal (R266, Customer). She is Halden's customer, not a
 * Salesforce user, so she sees her order and support messages rather than cases. The service
 * notice and support reply appear on their own once Raj accepts the Major Incident.
 */
export default class HaldenHome extends LightningElement {
    static renderMode = 'light';

    incident = getClusterIncident();
    _unsub;

    connectedCallback() {
        this._unsub = subscribeClusterIncident((incident) => {
            this.incident = incident;
        });
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    get firstName() {
        return CHILD_CASE.contact.split(' ')[0];
    }

    get accepted() {
        return this.incident.accepted;
    }

    get orderNumber() {
        return CHILD_CASE.order.split(' · ')[0];
    }

    get orderItem() {
        return CHILD_CASE.order.split(' · ')[1];
    }

    get orderSteps() {
        return ORDER_STEPS.map((step, index) => {
            const state = index === 0 ? 'done' : index === 1 ? 'attention' : 'upcoming';
            return { ...step, className: `c-shop__step c-shop__step_${state}` };
        });
    }

    get orderMessage() {
        return this.accepted
            ? 'Payment did not go through because of our checkout problem. You were not charged, and we will let you know when you can finish checkout.'
            : 'Payment did not go through. Your basket is saved.';
    }
}
