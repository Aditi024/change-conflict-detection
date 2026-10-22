import { LightningElement } from "lwc";
import {
  INCIDENT,
  REQUESTER,
  STATUS_PATH,
  INCIDENT_FEED,
  SMART_SERVICE_HUB
} from "c/demoData";

export default class DemoServiceConsole extends LightningElement {
  incident = INCIDENT;
  requester = REQUESTER;
  statusPath = STATUS_PATH.map((s) => ({
    ...s,
    className: `path__item path__item--${s.state}`
  }));
  feed = INCIDENT_FEED.map((f) => ({
    ...f,
    isIncidentIcon: f.metaIcon === "incident",
    isEmailIcon: f.metaIcon === "email",
    showBody: f.expanded && !!f.body,
    itemClass: f.divider ? "fi fi--divider" : "fi"
  }));

  hub = {
    ...SMART_SERVICE_HUB,
    assistant: {
      ...SMART_SERVICE_HUB.assistant,
      sections: SMART_SERVICE_HUB.assistant.sections.map((section) => ({
        ...section,
        items: section.items.map((item) => ({
          ...item,
          isPrimary: item.type === "primary",
          isAction: item.type === "action",
          isButton: item.type === "button",
          checkClass: item.checked
            ? "assist-check"
            : "assist-check assist-check--off"
        }))
      }))
    }
  };
}
