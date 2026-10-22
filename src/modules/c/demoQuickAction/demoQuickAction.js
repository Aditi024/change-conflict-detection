import { LightningElement, api } from "lwc";

export default class DemoQuickAction extends LightningElement {
  static renderMode = "light";

  @api text;
  @api link;

  handleClick(event) {
    event.preventDefault();
    this.dispatchEvent(
      new CustomEvent("action", {
        detail: { link: this.link },
        bubbles: true,
        composed: true,
      })
    );
  }
}
