import { LightningElement, api } from "lwc";

export default class DemoAgentHandoff extends LightningElement {
  static renderMode = "light";

  @api text = "";
  @api showSparks = false;
  @api fadeSparks = false;

  get sparkClass() {
    return this.fadeSparks ? "handoff__spark handoff__spark--fade" : "handoff__spark";
  }
}
