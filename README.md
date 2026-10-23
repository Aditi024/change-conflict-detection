# 266-Case-Cluster

**Live demo:** https://git.soma.salesforce.com/pages/aditi-sharma2/266-Case-Cluster/

## Vision

Case Cluster for 266 turns a flood of individual support cases into a small set of understandable themes, so teams can fix root causes instead of answering the same problem over and over.

Today, related cases arrive one at a time. Agents triage each in isolation, duplicates pile up, and emerging issues are only noticed after they have already hurt many customers. Case Cluster groups similar cases automatically and makes those groups easy to see, name, and act on.

## What we want to achieve

- **See the patterns:** group cases by meaning (symptom, product area, error), not just by keyword or category field.
- **Spot issues early:** surface fast-growing clusters so emerging problems are caught while they are still small.
- **Cut duplicate work:** let agents resolve or link a whole cluster at once and reuse answers that already worked.
- **Route better:** send each cluster to the team best placed to fix it, with the evidence attached.
- **Stay explainable:** every cluster has a clear label and representative cases, so people can trust it and correct it.

## Principles

1. **Useful over clever:** clusters must be ones a human would agree with.
2. **Human in the loop:** people can rename, merge, split, and reject clusters, and the system learns from it.
3. **Privacy first:** case data is handled according to customer data policies, and only what is needed is used.
4. **Measurable:** success is tracked by duplicate rate, time to detect emerging issues, and time to resolution.

## Status

Clickable demo prototype (R266 · Case Clustering), built with LWC, Vite and SLDS 2 on synthetic data. It is not connected to a Salesforce org. Use the presenter bar at the top to switch between the four people in the story:

- **Maya**, Customer Care Manager (`/csm/queue`): Agentforce spots eight similar checkout cases in twelve minutes, explains the match by signal, and creates a Major Incident with the cases linked as child cases.
- **Raj**, Major Incident Manager (`/service/major-incident`): reviews the proposed incident and its evidence, then accepts it.
- **Lena**, CS Agent (`/csm/case`): sees that her case is already linked to the incident.
- **Olivia**, customer (`/halden`): sees her support request linked to a known checkout problem in the self-service portal.

A 30-second voiceover script is in [Voiceover-AI-Case-Clustering.md](Voiceover-AI-Case-Clustering.md). Run it locally with `npm run dev`; `npm run deploy` publishes the live demo to GitHub Pages.
