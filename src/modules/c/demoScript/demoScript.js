/**
 * The scripted talk track for the Coworker conversation.
 * Each turn: the user's message, the tab/heading title, the visible
 * line-of-thinking steps, and the formatted response sections.
 * The container component plays these back in order with timed reveals.
 */

export const PREFILL_QUERY_1 = "Please bring in the latest incident assigned to me";
export const PREFILL_QUERY_2 = "What was the latest checkout release?";
export const SKILL_SENTENCE_SUFFIX =
  "based on the latest checkout release and resolve the incident";

export const TURNS = [
  {
    id: "turn-1",
    tabTitle: "Most Recent Assigned Incident",
    userMessage: PREFILL_QUERY_1,
    intro:
      "Let me find the latest incident assigned to you. I'm checking Salesforce for your most recent open incident.",
    thinkingUnit: "results",
    thinking: [
      { id: "t1-1", text: "Searching for incidents assigned to Sarah Chen in Salesforce", count: 8 },
      { id: "t1-2", text: "Sorting by most recently created", count: 1 },
      { id: "t1-3", text: "Fetching full incident details for INC-5102", count: 1 }
    ],
    recordCard: {
      number: "INC-000002403",
      subtitle: 'Incident • "Store checkout failed" • Critical priority • Major Incident'
    },
    sections: [
      {
        id: "t1-s1",
        heading: "Incident Summary",
        body:
          "INC-5102 is a Critical priority incident opened today at 10:32 AM. The checkout service in US-East is failing ~40% of requests since last night's 11 PM deploy. Error rate spiked right after the release; no database or infrastructure alarms. The incident was auto-escalated and is assigned to you on the Payments Platform team."
      },
      {
        id: "t1-s2",
        heading: "Recommended Actions:",
        inlineHeading: true,
        body:
          "Review the recent checkout deployment and roll back if it's the cause. Check application logs for the checkout service to identify which endpoint is failing and whether the errors correlate with the deploy timestamp."
      }
    ],
    followUpPrefill: PREFILL_QUERY_2
  },
  {
    id: "turn-2",
    tabTitle: "Highest Priority Open Incident",
    userMessage: PREFILL_QUERY_2,
    intro:
      "Let me find the latest checkout release for you. I'm checking the release history for the checkout service.",
    thinkingUnit: "results",
    thinking: [
      { id: "t2-1", text: "Searching for recent releases of the checkout service", count: 8 },
      { id: "t2-2", text: "Sorting by most recent deployment date", count: 1 },
      { id: "t2-3", text: "Fetching release details for CHG-4471", count: 1 }
    ],
    sections: [
      {
        id: "t2-s1",
        heading: "Latest Checkout Release",
        body:
          "The most recent checkout release is CHG-4471, deployed last night at 11:00 PM to US-East. This release updated the payment processing endpoint. Since deployment, the checkout service has been failing ~40% of requests. Error rate spiked immediately after the release with no database or infrastructure alarms."
      },
      {
        id: "t2-s2",
        heading: "Recommended Actions:",
        inlineHeading: true,
        body:
          "This release appears to be causing the checkout failures. You can roll back CHG-4471 to restore the previous version, or check application logs to identify which endpoint is failing."
      }
    ],
  },
  {
    id: "turn-3",
    tabTitle: "Highest Priority Open Incident",
    // Rendered with a skill chip inline in the user bubble.
    userChip: "RollbackChange",
    userMessagePrefix: "Please",
    userMessageSuffix: SKILL_SENTENCE_SUFFIX,
    intro:
      "Rolling back the latest checkout release and resolving the incident. I'm verifying the deployment details and initiating the rollback now.",
    thinkingUnit: "sources",
    handoff: true,
    handoffLines: [
      "Delegating to IT Fulfiller",
      "IT Fulfiller: Executing rollback for CHG-00000004471",
      "Heard back from IT Fulfiller"
    ],
    thinking: [
      { id: "t3-1", text: "Looking up the latest checkout release in Salesforce", count: 1 },
      { id: "t3-2", text: "Verifying rollback target: checkout-service v2.14.0 \u2192 v2.13.8", count: 1 },
      { id: "t3-3", text: "Executing rollback via deployment pipeline", count: 1, privileged: true }
    ],
    sections: [
      {
        id: "t3-s1",
        heading: "Rollback Complete",
        body:
          "The latest checkout release (CHG-4471) has been rolled back. The checkout service in US-East has been reverted from v2.14.0 to v2.13.8 (last known stable). The bad pricing-validation path from last night's 11 PM deploy is no longer in production. Error rates are already dropping — currently at 4% and falling."
      },
      {
        id: "t3-s2",
        heading: "Rollback Details",
        body:
          "CHG-4471 (checkout service deploy v2.14.0) was deployed Jul 24 at 11:00 PM and contained a bad pricing-validation path. The rollback to v2.13.8 was triggered and completed successfully — all US-East instances are now running the stable version. Error rates dropped from ~40% to baseline within minutes of the rollback."
      },
      {
        id: "t3-s3",
        heading: "Incident Resolution:",
        inlineHeading: true,
        divider: true,
        body:
          "INC-5102 has been marked as resolved. The root cause was a bad pricing-validation path in the latest checkout release. Error rates have returned to baseline. A post-incident review has been scheduled."
      }
    ],
    showFeedback: true
  }
];
