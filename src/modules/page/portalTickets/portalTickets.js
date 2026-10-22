import { LightningElement } from 'lwc';
import { getCases, getState, subscribe, submitCase } from 'data/demo';
import LogTicketModal from 'ui/logTicketModal';

const STATUS_CLASS = {
    New: 'c-pill c-pill_new',
    Open: 'c-pill c-pill_open',
    'In Progress': 'c-pill c-pill_progress',
    Resolved: 'c-pill c-pill_resolved',
    Pending: 'c-pill c-pill_pending',
};

export default class PortalTickets extends LightningElement {
    static renderMode = 'light';
    cases = [];
    caseSubmitted = false;
    _unsub;

    connectedCallback() {
        this._sync();
        this._unsub = subscribe(() => this._sync());
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    _sync() {
        this.caseSubmitted = getState().caseSubmitted;
        this.cases = getCases().map((item) => ({
            ...item,
            statusClass: STATUS_CLASS[item.status] || 'c-pill',
        }));
    }

    async handleLogCase() {
        const result = await LogTicketModal.open({
            size: 'small',
            label: 'Log a Support Case',
        });
        if (result?.submitted) {
            submitCase();
        }
    }
}
