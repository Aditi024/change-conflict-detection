import { LightningElement, api } from 'lwc';

const VIEWS = [
    { id: 'change', label: 'Change · Daniel' },
    { id: 'incident', label: 'Incident · Maria' },
    { id: 'case', label: 'Case · Rebecca' },
    { id: 'portal', label: 'Portal · Michael' },
];

/** Presenter pill: switches the demo between the three people the comment reaches. */
export default class DemoBar extends LightningElement {
    static renderMode = 'light';
    @api view = 'incident';

    get views() {
        return VIEWS.map((v) => ({
            ...v,
            pressed: v.id === this.view ? 'true' : 'false',
            className: v.id === this.view ? 'c-demo-bar__btn c-demo-bar__btn_active' : 'c-demo-bar__btn',
        }));
    }

    handleClick(event) {
        this.dispatchEvent(new CustomEvent('viewselect', { detail: { view: event.currentTarget.dataset.id } }));
    }
}
