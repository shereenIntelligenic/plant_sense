# PlantSense context mesh

This document is the shared vocabulary for frontend, backend, vision/ML, product, and botanical reviewers. The TypeScript source of truth is `backend/src/types/index.ts`; every persisted evidence item carries an owner, source, timestamp, confidence where relevant, and model or recommendation version.

## Domain and relationships

- A **User** is derived from a private bearer token and owns Plants and every descendant record. Tokens are hashed before becoming owner identifiers.
- A **Plant** has a name, confirmed or unknown Species, location, healthy Baseline Scan, Scans, Environmental Readings, Care Actions, and Reminders.
- A **Scan** belongs to one Plant, may link to a parent follow-up Scan, contains one to five Images plus environmental Context, and produces a Diagnosis Result. Required: plant, overview image, capture metrics. Optional/unknown: species and all environmental answers.
- An **Image** has an area (`overview`, `leaf-top`, `leaf-underside`, `stem`, `soil`), quality/color metrics, warnings, and an explicit warning override. An Observation always points back to its image and area.
- An **Observation** is visible evidence from a versioned vision model. It is never itself a diagnosis. Observations support zero or more ranked **Possible Causes**, retaining conflicting and weak evidence.
- **Environmental Evidence** covers light, watering history, soil/drainage, humidity, temperature, location, and recent changes. Each reading distinguishes user, device, vision-model, or inferred source; null/“I don’t know” remains valid.
- A **Possible Cause** records confidence, supporting observation IDs, and the specific environmental answers that raised or lowered its likelihood.
- A **Care Recommendation** links to a cause, priority, category, reason, contraindications, safe schedule, and botanically reviewed rules version. Low-confidence evidence only produces conservative monitoring or expert escalation.
- A **Care Action** links a completed action and date to the original scan/recommendation. A **Reminder** links back to the plant, scan, and recommendation.
- A follow-up Scan and user-reported **Outcome** (`improvement`, `decline`, `no-change`, `insufficient-evidence`) close the loop. **Feedback** separately identifies ordinary quality issues, incorrect diagnoses, unexpected outcomes, and urgent unsafe suggestions.

## Primary journeys and context timing

| Journey | Context and source | When available | Missing/uncertain experience |
|---|---|---|---|
| First scan | Camera/upload images; client device quality metrics; user environment answers | Before analysis | Actionable warning, retake, or explicit override; unknown answers allowed |
| Diagnosis review | Vision observations; ranked inferred causes; confidence, severity, versions | After analysis | Multiple causes retained; low confidence cannot create unexplained high severity |
| Care action | Cause, species, severity, environment, prior action, contraindication | After review | Conservative monitoring or expert escalation |
| Follow-up | Parent scan, new images/context, intervening care actions | Later scan | Comparison can return insufficient evidence |
| Progress | Scans, readings, actions, outcomes, source labels | Timeline | Correlations are phrased as possibilities, never proof |

## Validation and safety gates

The validation endpoint exposes the active rules. Release validation includes healthy plants, ambiguous symptoms, multiple plausible causes, and poor-quality images. Unsafe patterns fail review: pesticide without evidence, fertilizer on a stressed plant, watering without a moisture check, or high severity supported only by low-confidence evidence. Measures are diagnostic usefulness, confidence calibration, safety-report rate, and reduction in avoidable trial-and-error care.

Images are private by default. Model-improvement consent is separate and revocable. Deleting an image, scan, or plant removes its owned descendants from the active store; deployment operators must disclose any infrastructure backup retention separately.
