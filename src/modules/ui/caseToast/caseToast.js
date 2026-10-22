import { LightningElement } from 'lwc';
import { CASE_RECORD, getState, subscribe } from 'data/demo';

export default class CaseToast extends LightningElement {
    static renderMode = 'light';
    visible = false;
    dismissed = false;
    _unsub;

    connectedCallback() {
        this._unsub = subscribe(() => this._sync());
        this._sync();
    }

    disconnectedCallback() {
        this._unsub?.();
    }

    get message() {
        return `${CASE_RECORD.number} is now in My Cases.`;
    }

    handleClose() {
        this.dismissed = true;
        this.visible = false;
    }

    _sync() {
        this.visible = getState().caseSubmitted && !this.dismissed;
    }
}
