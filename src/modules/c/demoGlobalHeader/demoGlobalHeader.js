import { LightningElement, api } from "lwc";

export default class DemoGlobalHeader extends LightningElement {
  @api searchPlaceholder = "Search or ask anything...";
  @api showAsk = false;

  handleAsk() {
    this.dispatchEvent(new CustomEvent("ask"));
  }
}
