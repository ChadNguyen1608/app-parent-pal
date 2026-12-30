# NM01 Development Assessment & Scoring Model

Version 0.1.0 | Status: PROPOSED — research/design artifact, not approved baseline  
Date: 2026-12-30

## 1. Purpose

Define how ParentBestPal can turn valid observations into defensible, age-aware evidence about a child's Development Targets (DTs) and Component profiles.

This specification concerns **measurement of development**, not ranking or selecting activities. It does not restore or modify cumulative scoring in the Activity Selector. The Activity Scheduling Agent must continue to follow its separately approved selection/scheduling rules.

## 2. Governance and scope

This is an additive proposal. It does not modify:
- Product Blueprint or existing decision log;
- official Component Registry or Development Target Registry (365 approved targets);
- existing Scoring baseline;
- Activity Selector / Activity Scheduling Agent / scheduler contract;
- activity-to-Target mapping.

No proposed score, state, threshold, weight or aggregation rule becomes official without Product Owner approval.

### 2.1 Inputs inherited from Phase 1

The model carries forward these safeguards:
1. Preserve raw observations; never overwrite them with normalized results.
2. Keep norm-referenced, criterion-referenced and rubric interpretations distinct.
3. Reference compatibility is checked against construct, protocol, age, sex applicability, population, unit and reference version.
4. Missing data is not zero and is not evidence of low ability.
5. Rubric levels are ordinal unless interval properties are demonstrated.
6. A change beyond SDC/MDC is detectable, not automatically meaningful.
7. Component/Pillar averages are disabled by default.

## 3. Measurement hierarchy

`Pillar → Factor → Component → Development Target → Indicator → Method/Protocol → Observation`

This is a measurement and traceability chain, not a claim that every child relationship is one-to-one.

- **Observation**: raw result from one administration/attempt.
- **Indicator**: a defined measurable expression of part of a Target construct.
- **Development Target**: a capability or outcome being assessed; it may require multiple indicators or methods.
- **Component**: a broader development domain containing multiple Targets.
- **Component Profile**: structured summary of available Target evidence; not automatically a single score.
- **Pillar Profile**: optional portfolio view across Components; not a total development score.

A Target can only be marked as directly assessed when its indicator-method mapping explicitly supports that Target. Component membership or activity completion is not direct assessment.

## 4. Separate four layers of data

### 4.1 Raw observation layer

Store the observation as collected, including:
- child and assessment identifiers;
- Component ID, Target ID (only when directly measured), Indicator ID;
- method/protocol and version;
- raw value and unit, attempt number, date/time;
- age value and age convention at assessment;
- validity and invalidity reason;
- assessor/device, conditions, accommodations and deviations.

Invalid attempts remain in the audit trail and are excluded from valid interpretation unless the method explicitly says otherwise.

### 4.2 Interpretation layer

A raw observation may have zero or more versioned interpretations:
- `NORM_REFERENCED`: percentile, z-score or other source-defined norm output;
- `CRITERION_REFERENCED`: source-defined criterion band/status;
- `RUBRIC`: anchored performance level;
- `RAW_ONLY`: no defensible reference or rubric is available.

Never convert one interpretation type into another by assumption. In particular:
- percentile is not a mastery percentage;
- rubric level is not a percentile;
- a raw result is not a developmental level without a validated interpretation;
- a UI display index is not the canonical score.

### 4.3 Target evidence layer

The Target layer records whether valid evidence exists and what the evidence supports. It does not automatically average indicator scores.

Required fields:
- Target ID and assessment window;
- required/optional indicator coverage;
- linked valid observations and interpretations;
- synthesis rule ID/version, if approved;
- evidence sufficiency status;
- method-specific attainment classification, if supported;
- uncertainty, limitations and reviewer/assessor provenance.

### 4.4 Component profile layer

The Component Profile summarizes:
- Target evidence status by Target;
- indicator-level latest valid result and comparable trend;
- coverage and essential coverage;
- evidence quality and unresolved limitations;
- Targets not assessed or not currently applicable.

Do not collapse this profile into a Component number by default.

## 5. Score and status model

### 5.1 Canonical score policy

There is **no universal 0–100 development score** and no universal 1–5 mastery score in v0.1.

The canonical result is a typed measurement:
- raw value + unit;
- or source-derived norm result;
- or source-defined criterion classification;
- or rubric level with rubric version.

A numeric display transformation may be considered later for a specific validated instrument, but it must remain secondary and expose its derivation.

### 5.2 Observation / indicator validity statuses

Use the Phase 1 vocabulary:
- `NOT_ASSESSED`
- `ASSESSMENT_REQUIRED`
- `INVALID`
- `NOT_APPLICABLE`
- `VALID_RAW_ONLY`
- `NORMALIZATION_UNAVAILABLE`
- `VALID_NORM_REFERENCED`
- `VALID_CRITERION_REFERENCED`
- `VALID_PROVISIONAL_RUBRIC`

These describe evidence availability/quality, not the child's ability.

### 5.3 Target evidence sufficiency statuses (proposed)

| Status | Meaning |
|---|---|
| `NOT_ASSESSED` | No valid assessment evidence exists in the current window. |
| `PARTIAL_EVIDENCE` | Some supported indicators exist, but essential coverage or synthesis requirements are not met. |
| `SUFFICIENT_EVIDENCE` | Approved Target-specific evidence requirements are met. |
| `EVIDENCE_CONFLICT` | Valid indicators disagree beyond the approved synthesis rule; human review or repeat assessment is required. |
| `NOT_APPLICABLE` | Target is not applicable under an explicit, versioned rule. |
| `STALE_EVIDENCE` | Evidence exists but is outside the approved recency window. |

These statuses do not imply pass/fail or attainment.

### 5.4 Attainment classification

Attainment is **method-specific**, not a global shared scale.

Examples:
- criterion-based: use the source's exact category and threshold;
- norm-based: report the source's percentile/z-score without inventing a mastery boundary;
- rubric-based: report the anchored rubric level and version;
- raw-only: do not infer attainment.

A Target-level classification can be emitted only when an approved Target synthesis rule defines:
1. essential indicators;
2. valid methods/protocols;
3. decision logic for multiple indicators;
4. treatment of disagreement and missingness;
5. age applicability and reference version;
6. evidence quality and uncertainty requirements.

Until then, show the evidence profile and `ATTAINMENT_UNDETERMINED`.

## 6. Target synthesis rules

### 6.1 No default arithmetic mean

Do not average:
- unlike units or constructs;
- percentiles with rubric levels;
- raw results with normalized results;
- indicators that are not substitutable;
- results from incompatible protocols or reference populations.

Even when indicators share a numeric scale, aggregation requires construct validation and an approved rule.

### 6.2 Permitted synthesis patterns (candidates only)

| Pattern | Possible use | Gate |
|---|---|---|
| Single direct indicator | A Target has one validated direct indicator | Indicator validity and Target mapping approved |
| Conjunctive rule | All essential indicators must meet a defined condition | Construct theory and threshold evidence approved |
| Compensatory composite | Indicators can compensate for each other | Formative/reflective model, weights and validation approved |
| Profile / non-composite | Multiple non-substitutable indicators | Default when no validated composite exists |
| Expert rubric | Observable multi-dimensional performance | Anchors, training and inter-rater evidence established |

No pattern is selected for the six pilot Components by this document.

### 6.3 Coverage

Report at least:
- `assessed_indicator_count`;
- `required_indicator_count`;
- `essential_coverage`;
- `optional_coverage`;
- `coverage_status`.

Coverage is descriptive metadata, not a score. A high coverage ratio does not establish high ability.

## 7. Age-aware interpretation

Age adjustment is applied at the **indicator interpretation layer**, not by adding/subtracting points from a Component score.

For each reference, store:
- age convention (completed years, months, exact date-derived age);
- supported age range and strata;
- sex applicability, where required by source;
- population and sampling context;
- protocol and equipment;
- reference version and publication/source;
- interpolation/extrapolation policy.

Rules:
1. Use only a compatible reference for the exact indicator and protocol.
2. Do not transfer international norms as Vietnamese norms.
3. Do not extrapolate beyond the supported range.
4. Do not interpolate sparse centile knots as if they were validated LMS curves.
5. When no compatible reference exists, retain raw-only evidence and disclose the limitation.
6. Age-appropriate rubric anchors must be validated; do not assume one rubric level has identical meaning at every age.

## 8. Development progress over time

Compare observations only when indicator, protocol, unit, equipment and administration conditions are sufficiently compatible.

Report three separate concepts:
- **Observed change**: difference between comparable observations.
- **Detectable change**: change exceeds the relevant SDC/MDC or measurement-error boundary.
- **Meaningful change**: change meets an independently supported meaningful-change criterion for the construct/population.

Do not infer meaningful change from statistical detectability alone. Do not attribute change to one Activity from simple before/after association. Consider maturation, practice effects, other activities, PE/coaching, health, sleep, nutrition, seasonality and context.

## 9. Activity evidence is not Target attainment

The following are separate records:
1. activity planned;
2. activity delivered;
3. child exposure / participation;
4. assessment performed;
5. outcome observed;
6. Target evidence synthesized.

Completion, attendance, dose or adherence can support exposure/process evaluation. None alone proves Target attainment. Activity-to-Target links remain evidence-qualified hypotheses until validated.

## 10. Component and Pillar output

### 10.1 Component Profile (default)

Return a profile containing:
- Component ID/name;
- Target-by-Target evidence status;
- indicator results and interpretation types;
- latest valid assessment date;
- comparable trend, if available;
- essential/optional coverage;
- evidence quality and uncertainty;
- unassessed/not-applicable/stale domains;
- limitations and recommended reassessment needs.

`component_score = null` unless an approved composite gate is passed.

### 10.2 Pillar Profile

A Pillar view may display Component Profiles and coverage side by side. Do not compute a Pillar average or rank children. The number of assessed Components must not be interpreted as overall development.

## 11. Composite-score approval gate

A numeric Target, Component or Pillar composite remains disabled until all relevant conditions are met:
1. explicit construct model (reflective/formative) and rationale;
2. construct/content validity;
3. validated indicator set and essential coverage;
4. reliability and measurement error;
5. justified weighting/aggregation and non-substitutability;
6. missing-data and conflicting-evidence rules;
7. age/population/protocol reference validity;
8. responsiveness and meaningful-change interpretation;
9. subgroup fairness and sensitivity analysis;
10. interpretability, user comprehension and safety review;
11. empirical pilot evidence;
12. Product Owner approval and versioned decision record.

A composite must be scoped to the construct, population, age range, protocol and version validated. Passing a gate for one Target does not approve a Component or Pillar composite.

## 12. Safety and UX requirements

- Never label a child as lazy, weak, abnormal or deficient based on a score.
- No public ranking, leaderboard or punitive use.
- Do not compare children using incompatible references.
- Show uncertainty and missing evidence neutrally.
- Explain what was measured, what was not measured and what the result cannot establish.
- Preserve accommodations and do not penalize disability-related adaptations.
- Follow test-specific screening, supervision and stop rules.
- Parent remains decision-maker; AI may explain evidence and suggest next steps, not diagnose or prescribe.

## 13. Proposed output contract

See `schema-target-assessment-profile-v0.1.json`. The contract intentionally allows null/undetermined attainment and requires provenance. It is a proposal only and must not be wired into production Agent contracts before approval.

## 14. Acceptance tests

1. Missing assessment yields `NOT_ASSESSED`, never zero.
2. Incompatible reference yields `NORMALIZATION_UNAVAILABLE` and preserves raw result.
3. Norm percentile and rubric level remain separate typed interpretations.
4. Partial essential coverage yields `PARTIAL_EVIDENCE`, not a Target score.
5. Conflicting valid indicators yield `EVIDENCE_CONFLICT` unless an approved rule resolves them.
6. A Target with raw-only evidence does not receive invented attainment.
7. No Component/Pillar composite is emitted without passing the composite gate.
8. A protocol change prevents direct trend comparison unless equivalence is established.
9. Change beyond SDC is labelled detectable, not automatically meaningful.
10. Activity completion or attendance cannot set a Target as achieved.
11. Reference version changes create a new interpretation without overwriting raw observations.
12. The Activity Selector does not consume these measurement profiles unless its contract is separately approved for change.

## 15. Open decisions for Product Owner

- Which Target(s) should be the first empirical pilot after this design review?
- For each pilot Target, what are the essential indicators and approved direct methods?
- Which method-specific attainment labels should be exposed to parents, if any?
- What evidence recency window is acceptable for each indicator?
- Should any Target use a composite, or should the initial product remain profile-only?
- What child-facing and parent-facing explanations are appropriate for uncertainty and reassessment?

## 16. Relationship to existing work

- Phase 1 measurement foundation: PR #169.
- Phase 2 activity effectiveness framework: PR #170.
- Existing Activity Selector change removing cumulative scoring: PR #107. That change concerns activity selection and is not reversed here.

This document is a proposed design artifact, not an approved product decision.
