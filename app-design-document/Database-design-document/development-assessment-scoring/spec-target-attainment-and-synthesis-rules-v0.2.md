# Target Attainment & Multi-Indicator Synthesis Rules

Version 0.2.0 | PROPOSED — additive design refinement
Date: 2026-12-30
Parent package: Development Assessment & Scoring Model v0.1 (PR #171)

## 1. Purpose

Resolve three design questions without changing the approved 365-Target Registry:
1. What evidence is sufficient to report Target attainment?
2. How should multiple Indicators contribute to one Target?
3. When may a Target expose a numeric composite?

This is a decision framework for later Target-by-Target operationalization. It is not permission to score all Targets or to create age expectations.

## 2. Binding baseline constraints

The current Master Development Target Registry is v1.1 with 365 approved Targets. Target Type is not Assessment Type: a Target may require knowledge, performance, repeated behavior or reflection.

The current Age Applicability review remains pending human/domain review. The 365 Target rows are initialized as NOT_REVIEWED / review required across five Age Bands. Therefore:
- no age applicability or expected proficiency may be inferred from Target name, Target Type, Factor, Component or activity example;
- age applicability must be reviewed separately from expected proficiency/mastery;
- age bands must not become rigid milestones or pass/fail rules;
- opportunity, access, disability/accessibility, culture, context, supervision and safety must be considered.

The taxonomy is not globally frozen and the current workstream status leaves per-Target operationalization, evidence indicators and assessment methods incomplete. This package must not be used as a production-wide scoring rule.

## 3. Decision 1 — Target attainment

### 3.1 Separate evidence sufficiency from attainment

A Target profile answers two independent questions:

**Evidence sufficiency:** Do we have enough valid, relevant, current and sufficiently independent evidence to make the intended statement?

**Attainment:** What does that evidence establish under a named, approved Target-specific rule?

A Target can have sufficient evidence while its attainment remains undetermined, for example when evidence is descriptive but no validated threshold or rubric exists.

### 3.2 Proposed attainment statuses

| Status | Use | Required basis |
|---|---|---|
| ATTAINMENT_UNDETERMINED | Default when no approved attainment rule exists or evidence cannot support a conclusion | Any |
| SOURCE_DEFINED_CLASSIFICATION | Report a classification directly defined by a validated external criterion/norm source | Compatible source and protocol |
| RUBRIC_LEVEL_REPORTED | Report an anchored level without translating it into a universal mastery score | Versioned rubric and assessor evidence |
| TARGET_RULE_SATISFIED | A Target-specific approved decision rule is met | Approved synthesis rule and sufficient evidence |
| TARGET_RULE_NOT_SATISFIED | A Target-specific approved decision rule is not met | Same as above; never infer from missing data |
| HUMAN_REVIEW_REQUIRED | Safety, conflict, ambiguity or contextual judgment requires review | Documented reason |

TARGET_RULE_NOT_SATISFIED means only that the specified rule was not met under the stated assessment conditions. It must not be worded as a global deficit or diagnosis.

### 3.3 What is not an attainment status

Do not use these as attainment evidence by themselves:
- activity assigned, scheduled, completed or attended;
- time spent or dose delivered;
- parent expectation or unverified self-report;
- number of attempts without quality/validity checks;
- missing or stale evidence;
- a Component/Factor relationship;
- an AI-generated inference without traceable observations.

These may be contextual, exposure or process evidence, not proof of Target attainment.

## 4. Decision 2 — Multi-indicator synthesis

### 4.1 First classify the relationship among indicators

Every Target operationalization must declare which relationship applies:

| Relationship | Meaning | Synthesis implication |
|---|---|---|
| Essential / conjunctive | Each named indicator is necessary to support the Target claim | All essential indicators must satisfy the specified rule |
| Complementary / profile | Indicators describe distinct facets that should remain visible | Report indicator profile; no total |
| Alternative / substitutable | Different validated methods measure the same construct under equivalent conditions | Select or reconcile using a validated equivalence rule |
| Formative | Distinct indicators jointly define a broader construct and may not be interchangeable | Composite only with theory, justified weights and validation |
| Reflective | Indicators are manifestations of a latent construct | Model-based composite only after structural validation |
| Contextual | Indicator provides context but does not directly establish attainment | Display separately; exclude from attainment calculation |

Do not infer the relationship from numeric data or from the Target Type alone.

### 4.2 Default synthesis rule

**Profile-first, no arithmetic aggregation.**

For each Target:
1. Validate each observation and protocol.
2. Link it only to Indicators that the method directly measures.
3. Check age applicability and reference compatibility.
4. Mark each Indicator's evidence status and provenance.
5. Apply the declared indicator relationship.
6. Report evidence sufficiency separately from attainment.
7. Preserve conflicts and limitations.

If no approved Target-specific synthesis rule exists, return indicator-level evidence and ATTAINMENT_UNDETERMINED.

### 4.3 Essential indicator rule

A Target may be marked SUFFICIENT_EVIDENCE only when:
- all Target-specific essential indicators have valid evidence, or an approved alternative method is used;
- evidence is within the Target/method recency window;
- protocol and age applicability are valid;
- evidence quality meets the minimum specified for the intended claim;
- no unresolved critical conflict exists.

If any essential indicator is missing, the default is PARTIAL_EVIDENCE, not zero and not TARGET_RULE_NOT_SATISFIED.

### 4.4 Conflicting indicators

Use EVIDENCE_CONFLICT when:
- two valid essential indicators point in materially different directions and the synthesis rule does not resolve the difference;
- different assessors or contexts produce incompatible results;
- the observed discrepancy exceeds the method's known measurement error or rubric disagreement tolerance.

Do not average away the conflict. Actions may include repeat assessment, assessor calibration, protocol review or human review.

### 4.5 Repeated observations

Repeated evidence is required when the Target claim concerns consistency, generalization, habit or behavior over time. Repetition must vary enough in time/context to support the intended claim; repeated attempts in one session are not equivalent to longitudinal evidence.

No universal number of repetitions is set here. The minimum must be specified per Target and justified by construct, method, burden and reliability evidence.

## 5. Decision 3 — Target numeric composite gate

### 5.1 Default

TARGET_COMPOSITE_SCORE = null.

A Target must not receive a numeric composite merely because it has multiple numeric indicators.

### 5.2 Required gates

All must pass for the exact Target, population, age range, language/cultural context, protocol and version:

1. **Construct:** explicit construct model and rationale; indicator relationships defined.
2. **Content/structural validity:** indicators represent the intended construct; dimensionality and non-substitutability examined.
3. **Measurement quality:** reliability, measurement error and validity established for intended use.
4. **Aggregation:** weighting and aggregation rule theoretically justified; sensitivity to weights tested.
5. **Missingness/conflict:** rules validated; no silent imputation or arbitrary averaging.
6. **Age/population:** applicability and interpretation validated for the relevant population and age band.
7. **Responsiveness:** change can be interpreted over time; SDC/MDC and meaningful-change criteria separated.
8. **Fairness/accessibility:** subgroup fairness, accommodations and opportunity/access effects reviewed.
9. **Interpretability/safety:** users understand meaning and limits; no harmful ranking or diagnostic implication.
10. **Empirical validation:** pilot evidence supports the exact use case.
11. **Governance:** Product Owner approval recorded with version, scope and rollback path.

Passing the gate for one Target does not approve a Component or Pillar score.

### 5.3 Composite types

If a composite is approved later, it must declare:
- model type: reflective or formative;
- included Indicator IDs and exclusions;
- direction and units;
- transformation and reference source;
- weights and rationale;
- missing-data policy;
- conflict policy;
- uncertainty/error reporting;
- supported population/age/protocol;
- validation report and approval ID.

## 6. Target Type assessment patterns — starting hypotheses only

Target Type guides the initial question, not the final method. Multiple methods may be needed.

| Target Type | Candidate evidence modes | Main caution |
|---|---|---|
| Skill | Direct performance, structured task, product/work sample, observation in context | Performance on one rehearsed task may not generalize |
| Knowledge | Structured recall, explanation, application/problem-solving | Memorization alone may not establish transfer |
| Awareness | Signal recognition, scenario discrimination, explanation, reflection | Self-report alone may not establish actual recognition or action |
| Capacity | Standardized task/test, repeated functional observation, validated instrument | Separate underlying capacity from skill, motivation and opportunity |
| Value / Disposition | Repeated choices, reflection, behavior across contexts, interview/observation triangulation | Do not infer enduring values from one answer or compliance |
| Habit / Behavior | Repeated observations, frequency/context records, self/parent reports triangulated | Separate opportunity, prompts, support and independent behavior |

These are candidate patterns, not approved mappings of assessment methods to any existing Target.

## 7. Worked examples (illustrative, not Registry edits)

### Example A — DT-01-008 Object Control Skills (Skill)

Possible evidence: separate validated tasks for throwing, catching or controlling an object. A single task result should not be treated as the whole Target unless the operational definition says so. If multiple facets are essential, use a profile or conjunctive rule; do not average unlike task scores. Target attainment remains undetermined until the task set, age applicability and rubric/criterion are approved.

### Example B — DT-01-001 Aerobic Endurance (Capacity)

Possible evidence: a protocol-specific field test with age-compatible reference or criterion. Preserve raw performance and protocol. Do not infer a Target-level 1–5 score from percentile. Any trend comparison must use compatible protocol and measurement error evidence.

### Example C — Habit / Behavior Target

Possible evidence: repeated observations across defined contexts and time, with prompts/support recorded. One-off parent report or a completed activity cannot establish a stable habit. The minimum observation window and generalization requirement must be Target-specific.

These examples illustrate decision logic only; they do not approve a method, threshold, indicator or age band.

## 8. Operationalization record required per Target

Before a Target is scoreable, its separate operationalization card should contain:
- Target ID/name/Type (read-only reference to Registry);
- construct definition and boundaries;
- age applicability review status and rationale;
- intended claim and assessment context;
- Indicator IDs and essential/optional designation;
- method/protocol/version and directness of measurement;
- evidence source and population;
- indicator relationship type;
- rubric/criterion/norm and validation status;
- recency and repetition requirements;
- synthesis rule and conflict handling;
- accommodations, safety and access considerations;
- evidence sufficiency gate;
- attainment output rule;
- composite gate status;
- owner, reviewer, approval/version history.

A missing operationalization card means the Target remains non-scoreable; do not auto-generate one from its name.

## 9. Proposed release tiers

| Tier | Meaning | Permitted product output |
|---|---|---|
| R0 — NOT_OPERATIONALIZED | No approved Target operationalization card | Registry display only; no assessment claim |
| R1 — EVIDENCE_CAPTURE_ONLY | Method can capture raw evidence, but interpretation/attainment is not validated | Raw observation and limitations |
| R2 — INDICATOR_INTERPRETABLE | Indicator-level interpretation is supported | Indicator result with provenance; no Target attainment unless rule exists |
| R3 — TARGET_RULE_VALIDATED | Target-specific synthesis/attainment rule is validated and approved | Target evidence status and method-specific attainment |
| R4 — TARGET_COMPOSITE_VALIDATED | Target composite passed all gates and is approved | Scoped Target composite plus underlying profile |

These release tiers are proposed assessment-readiness states, not new Target Record Status, Mapping Status, Coverage Status or taxonomy Freeze Status. Keep those governance dimensions independent.

## 10. Immediate disposition

- Do not assign any release tier to all 365 Targets without a Target-level audit.
- The current age applicability review is pending; age-based assessment claims are blocked until reviewed.
- Begin with a small pilot subset after selecting Target IDs and methods; do not assume the six physical Components represent the full taxonomy.
- Keep existing PR #169 and #170 research proposals separate. This package does not adopt Activity-to-Target mappings.
- No official Registry, Age Applicability Register, Scoring baseline, Agent contract or production schema is modified.

## 11. Acceptance tests

1. An approved Target with no operationalization card is R0 and non-scoreable.
2. A Target with valid raw observations but no validated interpretation is R1.
3. Indicator-level norms do not imply Target attainment without a Target rule.
4. Missing essential evidence yields PARTIAL_EVIDENCE.
5. Conflicting essential indicators are surfaced, not averaged.
6. A habit claim requires the Target-specific longitudinal evidence rule.
7. A single self-report does not establish a stable value/disposition.
8. Composite score remains null when any required gate is missing.
9. Age applicability NOT_REVIEWED blocks age-specific attainment claims.
10. Activity completion/dose cannot set Target attainment.
11. A Target composite approval does not enable Component/Pillar composites.
12. The Activity Selector remains unchanged.

## 12. Open PO decisions

The Product Owner should review:
- whether the proposed attainment status vocabulary is acceptable;
- whether R0–R4 release tiers are useful and should be adopted;
- which small Target subset should be piloted first;
- whether any Target-level numeric composite is a desired product outcome at all.

No approval is implied by inclusion in this proposal.
