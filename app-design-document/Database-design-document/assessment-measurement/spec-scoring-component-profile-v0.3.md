# NM01 Scoring and Component Profile Specification
Version 0.3.0 | Proposed technical specification; not approved baseline. No existing file is superseded.

## Principles
Preserve raw observations and invalid attempts. Keep raw, norm-referenced, criterion-referenced and rubric results separate. Never invent a reference or convert missing results to low scores. Do not calculate Component/Pillar averages by default. Show coverage and evidence quality. A test result is not a diagnosis or complete description of a child.

## Raw assessment record
Required: assessment_record_id, child_id, component_id, optional target_id only if directly assessed, indicator_id, method_id, protocol_version, assessed_at, age_value/unit/convention, raw_value/unit, attempt_number, validity_status, invalid_reason when invalid, assessor_id, device_id, context_notes, accommodations and deviations.

## Interpretation record
Separate interpretation_type (NORM_REFERENCED / CRITERION_REFERENCED / RUBRIC), reference_id/version, method, percentile/z_score only if supported, criterion_code or rubric_version, interpretation_status and limitations. New reference versions create new interpretation records; raw result is never overwritten.

## Normalization
Raw observation is canonical. Unit conversion must retain source unit, target unit and conversion rule.

For validated LMS reference:
- L != 0: z = ((X/M)^L - 1) / (L*S)
- L = 0: z = ln(X/M) / S

Use only valid L/M/S for exact indicator, age and sex strata. Do not infer LMS from sparse centile knots. Discrete centile interpolation is approximate and restricted to supported range; no extrapolation.

Criterion classification requires explicit sourced thresholds for exact age/sex/protocol. Do not convert categories into total scores unless the authority defines that calculation.

Rubric levels are ordinal/structured unless interval properties are validated. Never map rubric to percentile by default.

A 1–5 display index may be secondary UI only, clearly labelled and with derivation visible. It is not mastery, development percentage, health status or absolute ability. The v0.2 transform 1 + 4 x percentile/100 is not canonical.

Outliers trigger data-quality review, not deletion. Preserve original and audit correction.

## Status vocabulary
NOT_ASSESSED; ASSESSMENT_REQUIRED; INVALID; NOT_APPLICABLE; VALID_RAW_ONLY; NORMALIZATION_UNAVAILABLE; VALID_NORM_REFERENCED; VALID_CRITERION_REFERENCED; VALID_PROVISIONAL_RUBRIC. UNKNOWN is only for unresolved applicability/status, not missing assessment.

## Component Profile
Default output: Component ID/name; each indicator's latest valid raw result; available norm/criterion/rubric interpretation; assessment date/protocol; status and invalid attempts; coverage; essential coverage; evidence quality; comparable within-child trend; explicit unassessed domains.

Coverage is not a score. Unassessed is not zero. Activity completion is not assessment. A partial profile is allowed without composite score.

## Composite gate
Disabled by default. Requires approved construct model (reflective or formative), essential indicators, justified weighting/aggregation, validated missing-data rule, reliability/validity, responsiveness, interpretability, subgroup fairness and sensitivity analysis. Neither construct model is assumed for the six Components. No Pillar score is defined.

## Progress
Compare only compatible indicator/protocol/unit/equipment/conditions. Mark change as observed until SDC/MDC exists. Change beyond SDC is detectable, not automatically meaningful. Do not attribute progress to one Activity from simple before/after association. Consider maturation, practice effects, other activities, health, sleep and context.

## Safety
Preserve invalid attempts and corrections. Store accommodations without penalizing. Follow protocol stop rules. Restrict identifiable child data. No rankings, leaderboards or punitive use.

## Proposed output contract
component_profile: component_id; profile_status; indicator_results[]; coverage; essential_coverage; evidence_quality; trend_summary; limitations[]; composite_score=null unless composite gate approved.

Existing Target Selection / Activity Scheduling Agent may consume only fields explicitly approved for it. This spec does not change its contract or scheduling rules.

## Acceptance tests
1. Same raw result with different compatible age reference may yield different norm interpretation.
2. Incompatible reference returns NORMALIZATION_UNAVAILABLE.
3. Missing assessment remains NOT_ASSESSED, not zero.
4. Invalid attempt is preserved and excluded from valid result.
5. Rubric is never automatically converted to percentile.
6. Partial coverage returns profile, not average.
7. Activity completion cannot set Target achieved.
8. New reference version preserves raw data.
9. Extreme value triggers review and remains auditable.
10. No Pillar average is emitted.

## Approval boundary
No existing Scoring baseline, registry, scheduling algorithm or Agent contract is modified. Present any such change to Product Owner before editing.
