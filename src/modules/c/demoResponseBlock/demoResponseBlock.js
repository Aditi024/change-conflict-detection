import { LightningElement, api } from "lwc";

export default class DemoResponseBlock extends LightningElement {
  static renderMode = "light";

  @api heading;
  @api body;
  @api inlineHeading = false;
  @api divider = false;
  @api preformatted = false;

  get bodyClass() {
    return this.preformatted ? "block__body block__body_pre" : "block__body";
  }
}
