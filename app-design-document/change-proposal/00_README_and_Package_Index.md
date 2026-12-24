# ParentBestPal Taxonomy Package v1.7 — Index

**Package date:** 2026-12-24  
**Canonical Target baseline:** Master Development Target Registry v1.2 — 372 approved Targets  
**Overall status:** `NOT_FROZEN` — Batch 5 and Batch 6 merged; remaining review and validation work is tracked separately.

## Naming convention

- Main files: `NN_Document_Name.vX_Y.ext`
- Human review: `Review.Document_Name.vX_Y.ext`
- Items awaiting Product Owner review: `PendingReview.NN_Document_Name.vX_Y.ext`
- Reports: `Report.Document_Name.vX_Y.ext`
- Backlogs: `Backlog.NN_Document_Name.vX_Y.ext`
- Decision logs: `DecisionLog.NN_Document_Name.vX_Y.ext`
- Reference material: `Reference.Document_Name.vX_Y.ext`
- Historical provenance: git history of this folder (no `Archive/` folder is kept in the repository)
- Underscores separate words; periods separate prefix, document name, version and extension.
- The redundant `ParentBestPal_` prefix is omitted.

## Package contents

### A. Main / canonical registries

| File | Purpose / status |
|---|---|
| `01_Pillar_Registry.v1_0.md` | 7 Pillars / 41 Factor membership; working scope descriptions. |
| `02_Factor_Registry.v1_0_6.md` | 41 Factors; 35 definitions approved 2026-12-24, 6 still In Review. |
| `03_Component_Registry.v1_0_3.md` | 30 active Components; reconciled to 372 Targets (130 Component-mapped + 242 direct Factor-mapped). |
| `04_Master_Development_Target_Registry.v1_2.md` | **Canonical list of 372 approved Targets; Batch 5 and 6 merged.** |
| `05_Age_Applicability_Register.v0_3.md` | Working age applicability register for 372 Targets; all rows remain `NOT_REVIEWED`. |

### B. Validation and governance

| File | Purpose / status |
|---|---|
| `PendingReview.07_Cross_Taxonomy_Audit_and_Validation.v0_3.md` | Post-Batch-5 audit findings awaiting human disposition; not an approval record. |
| `DecisionLog.09_Taxonomy_Decision_Log_and_Change_Control.v1_2.md` | Decision authority and change history; records Batch 5, Batch 6 and Activity mapping decisions. |

### C. Human review

- `Review.Age_Applicability_and_Developmental_Expectation.v0_1.md` — age applicability review scope and human-review requirements for all approved Targets.
- `Review.Factor_Definitions.v0_1.md` — only review findings / human decisions in scope.
- `Review.Age_Applicability_and_Developmental_Expectation.v0_1.md`
- `Review.Development_Target_Coverage_and_Overlap_Audit.v0_1.md` — coverage gaps and overlap findings.

### D. Reports

- `Report.Taxonomy_Workstream_Execution.v0_5.md` — execution status across workstreams.
- `Report.Taxonomy_Implementation_Status_and_Freeze_Gates.v0_4.md` — implementation and freeze readiness.

### E. Future work and reference

- `Backlog.08_Development_Target_Operationalization.v0_1.md` — deferred operationalization work, not a defect list.
- `Reference.Taxonomy_Model_and_Data_Contracts.v1_2.md` — supporting model/data contract reference.

### F. Archive

- The Batch 5 proposal is not kept in this repository. The 16 Targets are already in Registry 04, which is the only Target source.

## Agent usage rules

1. Registry files are the source of truth for current taxonomy entities.
2. `04_Master_Development_Target_Registry.v1_2.md` is the sole canonical Target list; do not reconstruct it from Batch 5 proposal/archive files.
3. `DecisionLog.09_Taxonomy_Decision_Log_and_Change_Control.v1_2.md` is the decision/change authority.
4. `PendingReview.*` and `Review.*` contain findings or questions, not approved changes.
5. `Report.*` records status for its stated baseline and date; it does not override a newer Registry or Decision Log.
6. Backlog items are future work; they are not automatically blockers or findings.
7. Never mutate canonical IDs, names, Target Types or mappings without an approved change decision.
8. A report or audit must identify the exact baseline version and `status_as_of` date it validates.

## Explicit scope / non-actions

- Batch 5 merge is a document-level update only. No database or Supabase changes were made.
- 7 of the 8 arts/nature candidates are merged as `DT-06-001..007`. `CP-NAT-07` remains outside the approved Targets.
- Taxonomy is not globally frozen. Age applicability, 6 Factor definitions, some Component definitions, cross-taxonomy findings and other marked follow-up work remain open.
- The Component Registry is reconciled to Master Registry v1.2: 130 Component-mapped Targets and 242 direct Factor-mapped Targets.

## Complete file list

- `01_Pillar_Registry.v1_0.md`
- `02_Factor_Registry.v1_0_6.md`
- `03_Component_Registry.v1_0_3.md`
- `04_Master_Development_Target_Registry.v1_2.md`
- `05_Age_Applicability_Register.v0_3.md`
- `Backlog.08_Development_Target_Operationalization.v0_1.md`
- `DecisionLog.09_Taxonomy_Decision_Log_and_Change_Control.v1_2.md`
- `PendingReview.07_Cross_Taxonomy_Audit_and_Validation.v0_3.md`
- `Reference.Taxonomy_Model_and_Data_Contracts.v1_2.md`
- `Report.Taxonomy_Implementation_Status_and_Freeze_Gates.v0_4.md`
- `Report.Taxonomy_Workstream_Execution.v0_5.md`
- `Review.Age_Applicability_and_Developmental_Expectation.v0_1.md`
- `Review.Development_Target_Coverage_and_Overlap_Audit.v0_1.md`
- `Review.Factor_Definitions.v0_1.md`
