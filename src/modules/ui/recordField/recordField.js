import { LightningElement, api } from 'lwc';

export default class RecordField extends LightningElement {
    static renderMode = 'light';

    @api record;
    @api label = '';
    @api value = '';
    @api meta = '';
    @api initials = '';
    @api isLink = false;
    @api hasAvatar = false;
    @api isLocked = false;
    @api isEmail = false;
    @api isPhone = false;
    @api isCheckbox = false;
    @api checked = false;

    get resolvedLabel() {
        return this._pick('label', this.label);
    }

    get resolvedValue() {
        return this._pick('value', this.value);
    }

    get resolvedMeta() {
        return this._pick('meta', this.meta);
    }

    get resolvedInitials() {
        return this._pick('initials', this.initials);
    }

    get editLabel() {
        return `Edit ${this.resolvedLabel}`;
    }

    get showAvatar() {
        return this._flag(this._pick('hasAvatar', this.hasAvatar));
    }

    get showLock() {
        return this._flag(this._pick('isLocked', this.isLocked));
    }

    get showCheckbox() {
        return this._flag(this._pick('isCheckbox', this.isCheckbox));
    }

    get isChecked() {
        return this._flag(this._pick('checked', this.checked));
    }

    get showLink() {
        return this._flag(this._pick('isLink', this.isLink)) && Boolean(this.resolvedValue);
    }

    get showEmail() {
        return this._flag(this._pick('isEmail', this.isEmail)) && Boolean(this.resolvedValue);
    }

    get showPhone() {
        return this._flag(this._pick('isPhone', this.isPhone)) && Boolean(this.resolvedValue);
    }

    get showText() {
        return !this.showLink && !this.showEmail && !this.showPhone && !this.showCheckbox;
    }

    _pick(key, fallback) {
        if (this.record && this.record[key] !== undefined && this.record[key] !== null) {
            return this.record[key];
        }
        return fallback;
    }

    _flag(value) {
        return value === true || value === 'true';
    }

    handleLinkClick(event) {
        event.preventDefault();
    }
}
