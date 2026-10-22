import { LightningElement, api } from "lwc";
import { FULFILLER } from "c/demoData";

export default class DemoAskHome extends LightningElement {
  static renderMode = "light";

  @api value = "";
  @api firstName = FULFILLER.firstName;
  @api placeholder = 'Try "Summarize the latest updates on INC-4892"';

  get hasValue() {
    return this.value && this.value.length > 0;
  }

  handleInputClick() {
    if (!this.hasValue) {
      this.dispatchEvent(new CustomEvent("prefill"));
    }
  }

  handleSend(evt) {
    evt.stopPropagation();
    if (!this.hasValue) {
      this.dispatchEvent(new CustomEvent("prefill"));
    }
    this.dispatchEvent(new CustomEvent("send"));
  }
}
