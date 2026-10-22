import { LightningElement, api, track } from "lwc";
import { SKILLS } from "c/demoData";

const SKILL_ICON =
  "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAADwAAAA8CAYAAAA6/NlyAAADA0lEQVR4AeyYS07cQBCG2z4B4gwsQbCYyZplkhVniBKJ5BScIkFKlCvAKsySdWYWSGw5Q8INmvosNbLs8aP6MTP0eORS2+Wq9v91tXtsl0Z+Zyd3H0+PFzdi/0+P72xethCmxQ2MgmpKdqw1V8bYC7EDk93PCpO9gBHW0triizDOxXLf5rAypc9zJ63xnQswJa+5st61BwKcNWELbgJuDUlmjqnCmRW0hTNVuDUkmTmmCmdW0BZOUIV//X5nsIfH9yaF0fflt6OW6BCHNzCAs/mhwUIE9OXS9+XXo2pQ++I057yAm6O+Wv7TXFMdCzimTmwnGD9gGXXX19nJwnz+9Lcy50vRUukY/XoBuwvXK8s+5s7tahsEvKtQfbq2Cnz946lPW5JzwcAsJs40CoG9/v5kxt4GXEPTf1dsEDAi+K90xnHXhZp+YPEBTrsp8wIOFVnPp8L149TgfsAyFfkrQmjdED8kuIqX/Hoc1cZf963b18ygdfn4vIBJBK4SKuJf24FFCChiyW8afs43/bGPvYE1QgDhAQWovjzOV3EycAxoX6zvueTACAdEI5AcTbwmNjkw9x0vGs3n7y6RxLHqk9cVE+JPDuzE8SwMeBcIfs4T53KaLTFNn/Y4KvCYqdhVPfxa8T7xUYHHCmjCMY3H5obGbQUY0Q6Stm8aE+tsNjt0u97t9oBr79Te6tWJxu8DQN91xtzHLn9okXJxMdutVTgmhKavCVgzWpuO5X+Y24DW99pvssJjV/V1gxIdeLUa/mTLy4SPuQXxTVUY0bxM+Ni6iml90SusFbDp+OjAVLAPYsyU78oPmcquz+jAruOulgWHZ2mtsTq7Prn/3b62jQ5MhYcEUSmtObCqf/ms5I61bXRgBFQLUuTPNIBifDzkGr6WBBgxQCOOb1QxjL4w+g6xZMAholLmTsApR3cX+t6vCsuIT8AyCFlvU4WzLq/A7WOFi2cB35OteKbC92Z/fvdlUdifwrsUy31bwlo+PH74UxTmypjiVizD6V0IU3ELI6wvAAAA//89NE+UAAAABklEQVQDACDn+EAQRChQAAAAAElFTkSuQmCC";

export default class DemoSkillPalette extends LightningElement {
  static renderMode = "light";

  @api skills = SKILLS;
  @track activeId;
  skillIcon = SKILL_ICON;

  connectedCallback() {
    if (!this.activeId && this.skills.length) {
      this.activeId = this.skills[0].id;
    }
  }

  get decoratedSkills() {
    return this.skills.map((s) => ({
      ...s,
      cssClass:
        s.id === this.activeId ? "palette__item palette__item--active" : "palette__item"
    }));
  }

  get activeDescription() {
    const active = this.skills.find((s) => s.id === this.activeId);
    return active ? active.description : null;
  }

  handleHover(evt) {
    this.activeId = evt.currentTarget.dataset.id;
  }

  handleSelect(evt) {
    const id = evt.currentTarget.dataset.id;
    const skill = this.skills.find((s) => s.id === id);
    this.dispatchEvent(
      new CustomEvent("skillselect", {
        detail: {
          id: skill.id,
          name: skill.name,
          chipLabel: skill.chipLabel
        }
      })
    );
  }
}
