# Demo Story: AI Case Clustering → Incident Detection

**Release:** 266 | **Feature ID:** PCO-004
**Based on:** PM one-pager (owner: Dikesh Kumar), reshaped using the Top Demo Quick Reference Guide.
*Draft for review. Names, numbers, and seed data are placeholders. Metrics are targets, not results.*

---

## From → To

**From** finding outages by scanning the queue after customers are already angry, **to** a flagged cluster and a drafted Major Incident in under a minute.

## The cast

| Role | Who | Notes |
| :---- | :---- | :---- |
| **Hero** | Maya, Customer Service Manager *(placeholder name)* | Owns the queue and the customer relationship. Last to connect the dots today. |
| **Challenge** | An outage monitoring doesn't cover | Customers feel it before IT does. |
| **Helper** | Salesforce Agentforce / AI Case Clustering | The helper, not the hero. Differentiator: clusters **continuously**, where ServiceNow clusters on a schedule. |
| **Supporting** | Raj, Major Incident Manager *(placeholder)* | Receives a ready-made Incident instead of a late, thin escalation. |
| **Stakes** | End customers | They file duplicate cases and wait with no update. |
| **Victory** | Maya flags it early, Raj starts with full evidence, customers hear sooner | MTTI drops. |

## Story spine

> **Once upon a time** Maya ran customer service for Halden Home, a company whose customers depend on its checkout flow.
> **Every day** she scanned the case queue by hand, looking for patterns between SLA fires.
> **Until one day** customers in EMEA started reporting "checkout timeout." Monitoring showed nothing wrong.
> **Because of that** case after case landed, each one looking like a one-off to the agent who opened it.
> **Because of that** every duplicate cost an agent touch, started an SLA timer, and cut into CSAT.
> **Because of that** by the time Maya saw the pattern, the queue was swamped and IT was only now hearing about it.
> **Until finally** Case Clustering noticed the pattern at case 3 or 4, flagged an "Emerging Cluster," and drafted a Major Incident with every case attached.
> **Ever since then** Maya finds out in minutes, Raj starts with evidence, and customers hear about the outage before they think to file a case.

## Demo flow (map each beat to a screen)

| # | Beat | What the audience sees | Moment of impact |
| :---- | :---- | :---- | :---- |
| 1 | **Set the scene** | Busy CS Manager queue, normal-looking cases | "Nothing looks wrong. That's the problem." |
| 2 | **The slow burn** | A few EMEA "checkout timeout" cases trickle in | Tension: each looks unrelated. |
| 3 | **The nudge** | "Emerging Cluster" Alert Card at the top of the queue | **Aha moment.** Count, symptom, suggested CIs, geography. |
| 4 | **Investigate** | Cluster Detail View: side-by-side cases, shared attributes, per-attribute confidence, geo heatmap | Trust: the AI shows why it grouped them. |
| 5 | **One click** | Propose Major Incident modal: synthesized description, CIs, impacted customers, cases pre-linked | "Under a minute, 8 cases attached." |
| 6 | **Handoff** | Raj accepts; the R264 swarm → broadcast flow takes over | Victory: customers hear sooner. |
| 7 | **Anywhere** *(optional)* | "@Agentforce show emerging clusters" in Slack or Teams on a phone | Headless: works where Maya already is. |

**Device note:** beats 1–6 on Mac in Service Console; beat 7 on iPhone.

## Talk-track guidance

- **Lead with why, then how, then what.** Open on Maya's problem, not the feature.
- **Use cause and effect.** Connect beats with "because of that…", not "next, we have…".
- **Land the differentiator once.** In beat 3: "It doesn't wait for a schedule. It surfaces the cluster while it's still small enough to act on."
- **Use names.** Say "Maya" and "Raj", not "the CSM" and "the MIM."
- **Quote targets honestly.** "Our goal is to flag incidents 30–45 minutes earlier, and we're piloting with design partners to prove it."

## Objection handling (Defuse → Discover → Deliver, with Feel / Felt / Found)

| Objection | Discover (ask) | Deliver |
| :---- | :---- | :---- |
| **"False positives will waste my team's time."** | "What would an acceptable false-alarm rate look like for your team?" | Human stays in the loop (no auto-created Incidents). Confidence shown per attribute. Dismissals are tracked as precision/recall signals. GA is gated on precision/recall against labeled historical cases. |
| **"How many cases make a cluster?"** | "How large does a spike need to be before your team acts today?" | Default threshold N, admin-configurable. *(N is still open in the PRD; agree a default before demoing.)* |
| **"We already have monitoring."** | "Which outages have customers reported before your monitoring caught them?" | Clustering covers causes that monitoring doesn't. *Feel/Felt/Found:* use a design-partner story once results exist. |
| **"ServiceNow does clustering."** | "How often does their clustering run for you?" | Theirs runs on a schedule; ours is continuous. |
| **"Can we trust the AI's grouping?"** | "What would you need to see to trust it?" | Detail view shows the shared attributes and the reason for the grouping. Humans confirm before anything is created. |

## Demo readiness checklist

- [ ] **Seed data:** 8+ realistic "checkout timeout" EMEA cases, with believable timestamps spread over about 12 minutes, plus unrelated "noise" cases.
- [ ] **Trigger risk:** the live 15-minute rolling window won't fire on cue. Use a pre-staged cluster or a "run now" trigger, and confirm which is available.
- [ ] **Offline fallback:** recorded run-through or slides with screenshots for each beat.
- [ ] **Roles:** one person drives, one speaks.
- [ ] **Devices:** Slack/Teams and the Agentforce MCP tool (`pco.list_case_clusters`) tested on the phone; logins bookmarked.
- [ ] **Day-of:** log out and back in to the orgs, hide bookmarks, tabs in order of execution, zoom shortcuts tested, mifi on hand.
- [ ] **Open decisions to resolve first:** threshold N default, whether confidence scores are shown (PRD recommends yes), and the design-partner proof point.

## Suggested edits back to the one-pager

1. Add the **From → To** line at the top.
2. Name a single hero (the CS Manager) and frame the problem as a cause-and-effect sequence instead of parallel bullets.
3. Move the ServiceNow comparison into the "what" section as the differentiator.
4. Label the metrics as targets until design-partner data exists.
5. Add the demo-readiness items, especially the trigger and fallback plan.
