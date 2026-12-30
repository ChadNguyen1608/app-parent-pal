# NM01 Measurement Foundation — Research Findings
Version 1.0.0 | 2026-12-30 | Proposed research recommendation; Product Owner approval required before adoption.

## Scope and governance
Pilot Components referenced without modification: CMP-0001 Sức bền; CMP-0002 Sức mạnh cơ; CMP-0003 Phối hợp và kỹ thuật vận động; CMP-0004 Nhanh nhẹn và phản xạ; CMP-0005 Dẻo dai; CMP-0007 Thăng bằng và cảm nhận cơ thể. No Component, Target, Blueprint, scoring baseline, scheduling rule or Agent contract is changed by this package. Activity-to-Target contribution is not inferred from Component membership.

## NM-R01 — Reference standards
A universal reference table is not defensible. Select a reference per indicator and exact protocol. Recommended evidence hierarchy: validated local Vietnamese reference; comparable regional reference; international reference with transportability caveat; otherwise raw-only.

Compatibility gate: construct, protocol/version, equipment, unit, age convention/range, sex applicability, population, collection period, sample size, inclusion criteria, direction of performance and conversion method. Store age convention. Hanoi 2026 guidance uses completed years for fitness tests and exact age in months for anthropometry.

Evidence reviewed:
- International 20m shuttle-run norms: 1,142,026 children/youth aged 9–17 from 50 countries, age/sex centiles and LMS curves. Not Vietnam-specific.
- SEANUTS II includes Vietnam and uses a modified 15m shuttle run, standing long jump, handgrip, muscular endurance and flexibility. The 15m protocol is not interchangeable with 20m norms; design paper is not a complete norm table.
- Hanoi Plan 3262/KH-SGDDT (2026-07-06) describes school fitness tests for ages 6–18, annual assessment, safety, privacy and no ranking. Numerical threshold annex was not available in retrieved text; this is local protocol/context evidence, not a complete norm table.
- WHO 5–19 and CDC growth references apply to anthropometry, not motor fitness.

Disposition: support multiple versioned references and strict compatibility. Do not treat Chinese age-9 knots in earlier v0.2 as Vietnamese norms.

## NM-R02 — Assessment indicators
ALPHA supports 20m shuttle run, handgrip, standing broad jump and anthropometry; extended battery includes 4x10m shuttle run. YFIT provides international expert consensus on candidate youth fitness tests. Neither covers all six Components one-to-one.

Construct separation:
- CMP-0001: aerobic endurance differs from sustained activity capacity and recovery.
- CMP-0002: handgrip is an upper-body isometric proxy; broad jump is lower-body explosive strength/power. Neither alone measures all functional strength, core stability or muscular endurance.
- CMP-0003: locomotor, object control, bilateral coordination, sequencing and sport-specific skills require distinct tasks.
- CMP-0004: agility, simple reaction, acceleration/deceleration and anticipation are distinct. 4x10m shuttle is not a direct cognitive reaction test.
- CMP-0005: joint ROM, flexibility and dynamic mobility are not interchangeable. Sit-and-reach is a limited flexibility proxy.
- CMP-0007: static/dynamic balance, proprioception, postural control and body awareness need distinct tasks. Single-leg stance alone is incomplete.

Every method requires review of construct validity, reliability, measurement error, age suitability, protocol clarity, safety, equipment, administration time, cultural adaptation and reference availability.

Disposition: many-to-many relationships between Component, Target, Indicator, Method and Protocol; report partial coverage explicitly.

## NM-R03 — Reliability and measurement error
Reliability concerns distinguishing individuals despite noise; measurement error concerns precision of an individual result. A high ICC alone does not prove a small within-child change is real.

Record test-retest ICC/model/CI/sample/interval; inter- and intra-rater reliability where relevant; SEM; limits of agreement; SDC/MDC; validity; responsiveness; protocol/equipment/assessor conditions. A change beyond SDC is detectable, not automatically meaningful.

Preserve every attempt. Do not compare materially different protocols. Do not transfer coefficients across populations without caveats. Missing test-specific evidence is NOT_ESTABLISHED, never a fabricated ICC.

## NM-R04 — Rubric design
Rubric levels are not percentiles. Each rubric needs construct, observable task, criteria, anchors, scoring rule, assessor training, evidence type, version, protocol, accommodations, rater-agreement evidence and revision history. Anchors must describe observable performance, not vague labels such as “good” or “normal”.

Validation: expert content review; age-group administration pilot; assessor manual/training; inter-/intra-rater study; floor/ceiling and subgroup fairness review; responsiveness study. Until validated, use VALID_PROVISIONAL_RUBRIC.

## NM-R05 — Normalization
Raw, percentile, z-score, criterion classification and rubric level answer different questions. LMS may be used only when valid L/M/S or equivalent centile model exists for exact indicator, age and sex strata. Do not infer LMS from sparse percentile knots.

Store raw observation separately from interpretation. If a source provides discrete centiles, interpolation is an approximation limited to supported age/sex/protocol ranges; never extrapolate. Criterion thresholds must be explicit and sourced. A 1–5 display index is secondary UI only, not mastery or developmental percentage. The v0.2 transform 1 + 4 x percentile/100 is not a canonical score.

Extreme values trigger data-quality review, not deletion. Preserve original and audit corrections.

## NM-R06 — Component Profile
Do not average distinct indicators by default. Reflective models may support summation only after structural validity; formative composites require explicit theory, weighting and non-substitutability decisions.

Default profile: indicator-level results, status, coverage, essential coverage, evidence quality, measurement-error caveat, comparable within-child trend and unassessed domains. Composite score is disabled until construct model, essential indicators, weighting, missing-data rules, reliability, validity, responsiveness and fairness are validated. No Pillar average is defined.

## Status vocabulary
NOT_ASSESSED; ASSESSMENT_REQUIRED; INVALID; NOT_APPLICABLE; VALID_RAW_ONLY; NORMALIZATION_UNAVAILABLE; VALID_NORM_REFERENCED; VALID_CRITERION_REFERENCED; VALID_PROVISIONAL_RUBRIC. UNKNOWN is only for unresolved applicability/status, not missing assessment.

## Safety
Assessment is not diagnosis. Follow screening, contraindications, supervision and stopping rules. No ranking, leaderboards, punitive use or public comparison. Minimize child data, restrict access and retain audit history. Do not infer low ability from missing data or lack of an Activity.

## Completion
NM-R01 to NM-R06 desk-research disposition is complete. Empirical validation, local norms, exact protocol review, rubric validation and PO approval remain pending. See ref-evidence-register.md.
