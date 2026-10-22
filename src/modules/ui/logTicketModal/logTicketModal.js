import LightningModal from 'lightning/modal';
import { CASE_RECORD } from 'data/demo';

export default class LogTicketModal extends LightningModal {
    subject = CASE_RECORD.subject;
    description = CASE_RECORD.description;
    priority = 'High';
    category = 'Network Issue';
    notifyChecked = true;

    get categoryOptions() {
        return [
            { label: 'Network Issue', value: 'Network Issue' },
            { label: 'Access Request', value: 'Access Request' },
            { label: 'Software Bug', value: 'Software Bug' },
            { label: 'Hardware', value: 'Hardware' },
        ];
    }

    get priorityOptions() {
        return [
            { label: 'Low', value: 'Low' },
            { label: 'Medium', value: 'Medium' },
            { label: 'High', value: 'High' },
            { label: 'Critical', value: 'Critical' },
        ];
    }

    handleSubjectChange(event) {
        this.subject = event.detail.value;
    }

    handleDescriptionChange(event) {
        this.description = event.detail.value;
    }

    handlePriorityChange(event) {
        this.priority = event.detail.value;
    }

    handleCategoryChange(event) {
        this.category = event.detail.value;
    }

    handleNotifyChange(event) {
        this.notifyChecked = event.detail.checked;
    }

    handleCancel() {
        this.close();
    }

    handleSubmit() {
        this.close({
            submitted: true,
            subject: this.subject,
            description: this.description,
            priority: this.priority,
            category: this.category,
        });
    }
}
