import { LightningElement, api } from "lwc";

export default class DemoAppNav extends LightningElement {
  @api showAskTab = false;
  @api askTabTitle = "Home";
  @api activeTab = "case"; // "case" | "ask"

  get isCaseActive() {
    return this.activeTab === "case";
  }
  get isAskActive() {
    return this.activeTab === "ask";
  }

  get caseTabClass() {
    return this.isCaseActive
      ? "nav__tab nav__tab--clickable nav__tab--active"
      : "nav__tab nav__tab--clickable";
  }
  get askTabClass() {
    return this.isAskActive
      ? "nav__tab nav__tab--clickable nav__tab--active"
      : "nav__tab nav__tab--clickable";
  }
  get caseCaretFill() {
    return this.isCaseActive ? "#0176d3" : "#5c5c5c";
  }
  get askSparkFill() {
    return this.isAskActive ? "#0250d9" : "#5c5c5c";
  }
  get askTabLabel() {
    return `Ask: ${this.askTabTitle}`;
  }

  handleCaseTab() {
    this.dispatchEvent(new CustomEvent("selectcase"));
  }
  handleAskTab() {
    this.dispatchEvent(new CustomEvent("selectask"));
  }
  handleCloseAsk(evt) {
    evt.stopPropagation();
    this.dispatchEvent(new CustomEvent("closeask"));
  }
}
