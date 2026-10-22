import { LightningElement, api } from 'lwc';

/**
 * "Emerging Cluster" alert card shown at the top of the CS Manager's queue.
 * Shows case count, common symptom, suggested CIs, and geography (R266 Flow 2, step 3).
 *
 * Events: investigate, propose, dismiss — each with detail { clusterId }.
 */
export default class EmergingClusterCard extends LightningElement {
    static renderMode = 'light';

    @api cluster;

    get headline() {
        const c = this.cluster;
        return c ? `${c.caseCount} similar cases in ${c.windowMinutes} minutes` : '';
    }

    get trendLabel() {
        const n = this.cluster?.newInLastFiveMinutes;
        return n ? `+${n} in the last 5 min` : '';
    }

    get windowLabel() {
        const c = this.cluster;
        return c ? `${c.firstSeen}–${c.lastSeen}` : '';
    }

    get countriesLabel() {
        return this.cluster?.countries?.join(', ') ?? '';
    }

    handleInvestigate() {
        this._fire('investigate');
    }

    handlePropose() {
        this._fire('propose');
    }

    handleDismiss() {
        this._fire('dismiss');
    }

    _fire(name) {
        this.dispatchEvent(new CustomEvent(name, { detail: { clusterId: this.cluster?.id } }));
    }
}
