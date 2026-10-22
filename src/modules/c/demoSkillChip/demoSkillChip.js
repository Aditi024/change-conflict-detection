import { LightningElement, api } from "lwc";

export default class DemoSkillChip extends LightningElement {
  static renderMode = "light";

  @api label;
}
