# ParentBestPal — Taxonomy Foundation Package v1.0

**Package date:** 2026-12-22  
**Package status:** `REVIEW PACKAGE — STRUCTURAL BASELINE RECONCILED; NOT YET FULLY FROZEN`

## 1. What this package closes

- Consolidates the 7 Pillars / 41 Factors / 30 active Components architecture.
- Treats Master Development Target Registry v1.0 as the approved baseline of 349 Targets.
- Reconciles the current Component Registry to the Master Target Registry, especially CMP-0020/CMP-0021 and retired CMP-0010.
- Re-reviews the five Factors missing from the 349-target baseline and prepares a 16-Target additive Batch 5 proposal.
- Separates taxonomy completion from later Age Applicability and Observable Indicator/Evidence work.

## 2. Source-of-truth order

1. `04_Master_Development_Target_Registry_v1.0_Approved.md` — approved 349 Target baseline; do not silently edit.
2. `01_Pillar_Registry_v1.0_Review.md` — Pillar grouping and Factor membership.
3. `02_Factor_Registry_v1.0_Review.md` — 41 Factor definitions and review/acceptance status.
4. `03_Component_Registry_v1.0_Review.md` — 30 active Components and alignment with Master Target Registry.
5. `05_Taxonomy_Model_and_Data_Contracts_v1.0.md` — entity relationships and Target Type rules.
6. `06_Batch_5_Development_Target_Proposal_v0.1.md` — proposed additive Targets only; not active.
7. `07_Cross_Taxonomy_Audit_and_Validation_v1.0.md` — structural checks and remaining gates.

Reference and historical files are explicitly marked `REFERENCE_` or `HISTORICAL_`; they must not override current registries.

## 3. Verified counts

| Item | Count |
|---|---:|
| Pillars | 7 |
| Factors | 41 |
| Active Components | 30 |
| Approved Development Targets (Batch 1–4) | 349 |
| Target-to-Component assignments | 130 |
| Direct Factor-to-Target assignments | 219 |
| Batch 5 proposed Targets (not approved) | 16 |
| Total if Batch 5 is approved | 365 |

Target Type counts across the approved 349: `Skill 219; Knowledge 8; Awareness 48; Capacity 30; Value / Disposition 7; Habit / Behavior 37`.

## 4. Important scope and status distinctions

- The 349 Target baseline remains approved and unchanged.
- TAX-CP-01…05 are change proposal tracking IDs, not changes to the 349 approved Targets.
- Batch 5 proposed Target IDs DT-05-001…DT-05-016 are inactive until approved.
- TAM-01 remains Development Conditions, not a missing Target Factor.
- CMP-0010 is inactive; legacy only.
- Activity Mapping (Step 5) is not part of this package.
- Observable Indicators and Evidence are deferred follow-up; Age Applicability must be completed before age-based Activity mapping/scheduling.

## 5. What is still needed for a full taxonomy freeze

1. Product Owner review of Factor definitions marked `Baseline retained — consolidated review pending`.
2. Product Owner approval of Component definitions/scope, with special attention to CMP-0017…CMP-0021 and cross-boundary definitions.
3. Approval/revision of Batch 5 (16 proposed Targets), including whether artistic expression belongs in TD-08.
4. Final Change Log/approval record.

## 6. What has not been changed

No Git repository, database, Supabase, Activity Registry or external source-of-truth has been modified. This is a document package for review and handoff.
