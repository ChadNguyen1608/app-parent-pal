# NM01 Activity Effectiveness — Research Findings and Proposed Framework
Version 1.0.0 | 2026-12-30 | Proposed; not approved baseline.

## 1. Objective
Determine how ParentBestPal can evaluate whether a planned or completed Activity plausibly contributes to a Development Target, at what exposure, and with what evidence of change. This is not a claim that the app can infer individual causal effects from routine logs alone.

## 2. NM-R07 — Activity → Development Target mapping

### 2.1 Separate five concepts
- Activity: what the child does (e.g., swimming, ball games, dance, running).
- Activity attributes: movement pattern, skill demands, context, equipment, social setting.
- Mechanism: the plausible learning/physiological pathway (practice, progressive overload, feedback, repetition, aerobic stimulus, balance challenge).
- Development Target: the capability expected to change.
- Outcome indicator: the independently measured result used to test the hypothesis.

Do not map an Activity directly to a Target solely because the activity name sounds related. Define a mapping record with: activity type/version; target ID; proposed mechanism; expected direction; primary/secondary outcome; age band; prerequisites; dose assumptions; evidence population; intervention design; effect estimate if available; limitations; mapping confidence; review date.

### 2.2 Mapping is many-to-many and conditional
One Activity can plausibly support several Targets, but each relationship must have its own rationale. One Target can be supported by multiple Activities. The same Activity may have different effects depending on instruction quality, practice content, intensity, progression, age, prior skill, accessibility and attendance.

Example hypotheses (not approved mapping):
- Ball-skill practice → DT-01-008 Object Control Skills, when the session contains structured throwing/catching/kicking practice with feedback; free play alone may not provide equivalent skill-specific practice.
- Locomotor obstacle course → DT-01-007 Locomotor Skills and potentially DT-01-012 Agility, but the two outcomes require separate assessments.
- Balance-focused practice → DT-01-025 Dynamic Balance and/or DT-01-024 Static Balance only when the training tasks and outcome tests match those constructs.
- Aerobic games/running → DT-01-001 Aerobic Endurance only when sufficient aerobic stimulus is present; attendance or step count alone does not establish improved endurance.

### 2.3 Evidence levels
Use a transparent evidence ladder:
- E0_UNASSESSED: no mapping review.
- E1_MECHANISTIC_HYPOTHESIS: plausible mechanism, no direct intervention evidence.
- E2_INDIRECT_EVIDENCE: evidence from related population/activity/outcome or observational association.
- E3_DIRECT_INTERVENTION_EVIDENCE: controlled intervention evidence for a closely matched activity, target and population.
- E4_REPLICATED_HIGH_CONFIDENCE: replicated, consistent evidence with suitable measurement and follow-up.

This is a product evidence classification, not a validated clinical GRADE scale. Include study design, risk of bias, population match, outcome match, dose match and replication. Never turn the tier into a numeric child score.

## 3. NM-R08 — Dose and dose-response

### 3.1 Dose dimensions
Store separately:
- Frequency: sessions per week/day.
- Duration: minutes per session and intervention weeks.
- Intensity: measured or protocol-defined (e.g., heart-rate zone, perceived exertion, task difficulty); do not infer from activity label.
- Volume: accumulated exposure, with explicit calculation.
- Type: activity content and skill/movement specificity.
- Progression: planned change in difficulty/load.
- Recovery: rest intervals and days.
- Quality: instruction, feedback, repetitions, active practice time and task fidelity.

Distinguish:
- PRESCRIBED_DOSE: intended schedule.
- DELIVERED_DOSE: what provider/session actually offered.
- RECEIVED_DOSE: what child actually performed/experienced.
- ADHERENCE: received versus prescribed exposure, with transparent denominator.
A scheduled 45-minute class is not necessarily 45 minutes of active practice.

### 3.2 Dose-response interpretation
Do not encode a universal dose threshold for every Target. Dose-response can be non-linear, plateau, depend on baseline ability and differ by outcome. Excessive load, insufficient recovery, low engagement or poor task specificity can reduce benefit or increase burden.

WHO recommends children and adolescents aged 5–17 average at least 60 minutes/day of moderate-to-vigorous, mostly aerobic physical activity across the week, with vigorous and muscle/bone-strengthening activities incorporated on at least 3 days/week. This is a population health recommendation, not a prescription that one activity produces a specific Development Target gain and not an individual optimal-dose rule.

A 2025 school-based FMS meta-analysis included 33 studies; nine contributed to pooled analysis (SMD 0.69, 95% CI 0.21–1.16; I² 94%). Subgroup findings suggested interventions ≥60 min, ≥3 times/week and 10–20 weeks were efficacious in that evidence set. High heterogeneity and small pooled subset mean these values are not a universal optimum or a hard-coded schedule rule.

### 3.3 Practical system rules
- Store actual dose rather than only planned dose.
- Keep session attendance separate from active practice and intensity.
- Record missing dose as unknown, not zero.
- Compare dose only when units and definitions match.
- Use safety constraints, age appropriateness, recovery and child preference before dose escalation.
- Avoid optimizing solely for volume; quality, progression and enjoyment matter.
- Do not infer causal response from dose correlation because more motivated or capable children may receive more dose.

## 4. NM-R09 — Effectiveness and causal attribution

### 4.1 Define the estimand first
Before evaluating an Activity, specify:
- population/age and baseline ability;
- Activity/intervention and comparator/usual practice;
- target outcome and assessment method;
- follow-up time;
- effect of interest (assignment/offer, participation, or received dose);
- primary and secondary outcomes;
- adverse effects/burden and missing-data handling.

### 4.2 Evidence design ladder
- Randomized controlled / cluster-randomized trials: strongest causal evidence when well designed and implemented.
- Quasi-experimental: controlled before-after, interrupted time series, matched comparison, stepped implementation; causal confidence depends on assumptions and control of trends/confounding.
- Repeated within-child observation / N-of-1 or single-case experimental designs: useful for individualized response where repeated stable measurement and suitable phase design are feasible; not every ordinary activity log becomes an N-of-1 experiment.
- Uncontrolled pre-post: detects change but cannot isolate activity effect.
- Activity completion / parent report alone: process evidence only, not effectiveness evidence.

For routine ParentBestPal data, label outputs as:
- COMPLETION_RECORDED
- DOSE_RECORDED
- OUTCOME_CHANGE_OBSERVED
- TEMPORAL_ASSOCIATION
- CONTRIBUTION_PLAUSIBLE
- CAUSAL_EFFECT_SUPPORTED
Do not emit CAUSAL_EFFECT_SUPPORTED from uncontrolled pre-post data.

### 4.3 Confounders and competing explanations
Capture or acknowledge:
- maturation/age-related development;
- baseline ability and regression to mean;
- other Activities, school PE and coaching;
- practice/test familiarity and measurement error;
- health, injury, sleep, nutrition and recovery;
- seasonality, school calendar and environment;
- family resources, access, motivation and attendance;
- assessor changes, protocol changes and missingness.

Use comparison groups, baseline trends, repeated outcomes, pre-specified outcomes and sensitivity analysis where feasible. For interrupted time series, multiple pre/post measurements are needed; one before and one after is not a time series.

### 4.4 Individual response vs general efficacy
Group-average effect does not guarantee benefit for every child. Individual trend may be useful for planning, but causal attribution remains weak without a design that addresses counterfactual explanations. Do not promise that a specific Activity will improve a child's score.

## 5. Integration with NM-R01–R06
Effectiveness evaluation requires valid outcome measurement:
- use the indicator/protocol/reference compatibility and reliability metadata from Phase 1;
- compare only compatible measurements;
- consider SEM/SDC/MDC before interpreting change;
- use Component Profile coverage rather than unvalidated composite;
- retain raw outcome and assessment provenance.
If outcome measurement is unreliable or not sensitive to change, Activity effectiveness cannot be established.

## 6. Proposed data flow
Activity Plan → Session Delivery → Received Dose → Activity Fidelity/Quality → Independent Outcome Assessment → Change Estimate → Alternative Explanations/Confounders → Evidence Tier → Parent-facing interpretation.

Do not shortcut Session Completion → Target Achieved.

## 7. ParentBestPal output rules
- Distinguish “activity completed” from “dose received”.
- Distinguish “skill practiced” from “skill demonstrated on assessment”.
- Display evidence tier, age/population match and limitations.
- Say “progress observed during this period” unless stronger causal design supports attribution.
- Never rank children or pressure families to maximize dose.
- Parent remains decision-maker; AI provides evidence and options.

## 8. Completion status
NM-R07/R08/R09 framework research: DESK_RESEARCH_COMPLETE.
Still pending: activity-specific evidence extraction, age-band and target-specific dose tables, Vietnamese intervention evidence, actual session data validation, pilot effectiveness study and PO approval.
