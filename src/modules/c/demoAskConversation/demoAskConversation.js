import { LightningElement, api } from "lwc";

export default class DemoAskConversation extends LightningElement {
  static renderMode = "light";

  @api heading = "";
  @api turns = [];
  @api followUp = { visible: false };

  _lastScrollHeight = 0;

  renderedCallback() {
    const scroller = this.template.querySelector(".conv__scroll");
    if (!scroller) {
      return;
    }
    // Auto-scroll to the newest content as the conversation streams in.
    if (scroller.scrollHeight !== this._lastScrollHeight) {
      this._lastScrollHeight = scroller.scrollHeight;
      if (typeof scroller.scrollTo === "function") {
        scroller.scrollTo({ top: scroller.scrollHeight, behavior: "smooth" });
      } else {
        scroller.scrollTop = scroller.scrollHeight;
      }
    }
  }

  handleComposerClick() {
    this.dispatchEvent(new CustomEvent("composerclick"));
  }

  handleBoltClick(evt) {
    evt.stopPropagation();
    this.dispatchEvent(new CustomEvent("boltclick"));
  }

  handleSend(evt) {
    evt.stopPropagation();
    this.dispatchEvent(new CustomEvent("send"));
  }

  handleSkillSelect(evt) {
    this.dispatchEvent(
      new CustomEvent("skillselect", { detail: evt.detail })
    );
  }

  handleAction(evt) {
    this.dispatchEvent(
      new CustomEvent("action", {
        detail: evt.detail,
        bubbles: true,
        composed: true,
      })
    );
  }
}
