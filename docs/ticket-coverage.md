# PHS ticket implementation map

| Ticket | Implemented coverage |
|---|---|
| PHS-32 | Camera/upload, preview/remove/replace, framing guidance, supported-type and 5 MB validation, quality messages, authenticated image transmission. |
| PHS-33 | Pixel-derived quality/color evidence, sourced observations and confidence, unusable-image retake, safe retry. |
| PHS-34 | Water, light, soil, drainage, location, temperature, humidity, recent changes, unknown/optional answers, and displayed context influence. |
| PHS-35 | Visible observations are separated from ranked possible causes; confidence, ambiguity, and plain-language uncertainty are explicit. |
| PHS-36 | Prioritized, reasoned, context/species-aware recommendations with contraindications, monitoring, and expert escalation. |
| PHS-37 | Persistent plant profiles, multiple scans, images/findings/recommendations, linked care actions, follow-ups/outcomes, and cascading deletion. |
| PHS-38 | Pre-analysis species suggestions with confidence/distinguishing information; confirm, alternative, or unknown; confirmed species affects advice. |
| PHS-39 | Scan-linked reminders, safe timing/duplicate-watering guard, complete/snooze/reschedule/dismiss, and controllable channels. |
| PHS-40 | Healthy-baseline eligibility, replace/remove baseline, same-plant validation, and future scan comparison without treating every difference as illness. |
| PHS-41 | Helpful/not-helpful feedback, separate unsafe/incorrect/outcome categories, optional note/image, and submission confirmation. |
| PHS-42 | First-scan processing/retention notice, token-isolated ownership, image/scan/plant deletion, and separate revocable model-improvement consent. |
| PHS-43 | Shared typed user/plant/scan/image/observation/cause/context/recommendation/action/outcome model with timestamps, provenance, versions, and uncertainty. |
| PHS-44 | First scan, review, care, follow-up, and progress journeys plus source/timing/missing-context behavior documented in `context-mesh.md`. |
| PHS-45 | Structured observation vocabulary linked to multiple causes, image area, confidence, model version, and retained weak/conflicting evidence. |
| PHS-46 | Environmental schema/readings preserve source, time, units, optional confidence, unknown values, and likelihood influence. |
| PHS-47 | Evidence-linked, versioned guidance varies by species, severity, environment, and prior care; unsafe combinations are represented. |
| PHS-48 | Linked outcomes/feedback, model/recommendation versions, validation scenarios/unsafe rules endpoint, regression tests, and documented success measures. |
| PHS-49 | Client image checks for blur, lighting, size/distance, framing/obstruction; correction guidance, explicit override, hard retake threshold, responsive flow. |
| PHS-50 | Optional overview/leaf-top/leaf-underside/stem/soil images, per-image provenance, conflicting-evidence uncertainty, review/remove/replace. |
| PHS-51 | Separate severity and diagnostic confidence, evidence-backed urgency, low-confidence safety rules, and expert-review guidance. |
| PHS-52 | Sourced environmental readings, scans, care and outcomes on one timeline with explicit correlation-not-causation language. |
| PHS-53 | Same-plant scan selection, labeled images when framing differs, changed indicators/confidence, four outcomes, and intervening care actions. |

Production deployments must terminate TLS for secure transport and disclose any infrastructure backup-retention period; local development intentionally uses `http://localhost`.
