import { LightningElement } from 'lwc';
import { HELP_TOPICS } from 'data/cluster';
import { navigate } from '../../../router';

/** Self-service help topic tiles for the Halden Home portal. */
export default class HaldenTopics extends LightningElement {
    static renderMode = 'light';

    topics = HELP_TOPICS;

    handleOpen() {
        navigate('/help');
    }
}
