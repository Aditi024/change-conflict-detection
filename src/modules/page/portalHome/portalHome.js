import { LightningElement } from 'lwc';
import { CUSTOMER, submitCase } from 'data/demo';
import LogTicketModal from 'ui/logTicketModal';
import { navigate } from '../../../router';

export default class PortalHome extends LightningElement {
    static renderMode = 'light';
    get firstName() {
        return CUSTOMER.firstName;
    }

    async handleLogCase() {
        const result = await LogTicketModal.open({
            size: 'small',
            label: 'Log a Support Case',
        });
        if (result?.submitted) {
            submitCase();
            navigate('/cases');
        }
    }

    handleCases() {
        navigate('/cases');
    }

    handleKnowledge() {
        navigate('/knowledge');
    }
}
