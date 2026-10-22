import { LightningElement, api } from 'lwc';

export default class Panel extends LightningElement {
    static renderMode = 'light';
    @api title = '';
    @api showClose = false;

    handleClose() {
        this.dispatchEvent(
            new CustomEvent('close', { bubbles: true, composed: true })
        );
    }
}
