# ParentBestPal — Taxonomy Decision Log & Change Control v1.3

**Document version:** 1.3  
**Updated:** 2026-12-24  
**Baseline:** Master Development Target Registry v1.3 (373 approved Targets)

## Confirmed / preserved

1. 7 Pillars / 41 Factors remain the baseline; no Pillar/Factor is added, removed or renumbered.
2. 30 active Components: CMP-0001…CMP-0009 and CMP-0011…CMP-0031. CMP-0010 is inactive; legacy record only.
3. Component is an independent taxonomy; it is not a mandatory child level of Factor.
4. Master Development Target Registry v1.3 is approved with 373 Targets (349 Batch 1–4 + 16 Batch 5 + 7 Batch 6 + 1 Batch 7). Existing 349 records retain their IDs and ownership; Batch 5 IDs `DT-05-001..016` and Batch 6 IDs `DT-06-001..007` are merged.
5. Six Target Types: Skill, Knowledge, Awareness, Capacity, Value / Disposition, Habit / Behavior.
6. Each Target has one Primary Factor; Component is optional; Related Factors require rationale.
7. TAM-01 remains Development Conditions (Attachment Security, Psychological Safety, Supportive Caregiving, Relational Trust), not a Target list.
8. Activity Mapping (Step 5) is no longer deferred; see "Activity mapping decisions (2026-12-24)".
9. Observable Indicators/Evidence/Assessment are later-stage follow-up, not the core goal of this taxonomy package.

## Batch 5 — approved and merged (2026-12-23)

| Change | Targets | Disposition |
|---|---|---|
| TAX-CP-01 | `DT-05-001..003` under THAN-01 | Approved / merged into Registry v1.1 |
| TAX-CP-02 | `DT-05-004..007` under THAN-02 | Approved / merged into Registry v1.1 |
| TAX-CP-03 | `DT-05-008..010` under TD-01 | Approved / merged into Registry v1.1 |
| TAX-CP-04 | `DT-05-011..013` under TD-04 | Approved / merged into Registry v1.1 |
| TAX-CP-05 | `DT-05-014..016` under TD-08 | Approved / merged into Registry v1.1 |

## Batch 6 — approved and merged (2026-12-24)

| Change | Targets | Disposition |
|---|---|---|
| TAX-CP-06 | `DT-06-001..003` under TD-08 (from `CP-ART-04/05/06`) | Approved / merged into Registry v1.2 |
| TAX-CP-07 | `DT-06-004` under TD-05; `DT-06-005..006` under DS-04 (from `CP-NAT-02/03/04`) | Approved / merged into Registry v1.2 |
| TAX-CP-08 | `DT-06-007` under DUC-02 (from `CP-NAT-05`) | Approved / merged into Registry v1.2 |

`CP-NAT-07` is not approved because of its overlap with `DT-03-105 Value-aligned Action`; it keeps no `DT-` ID.

## Activity mapping decisions (2026-12-24)

| Decision | Detail |
|---|---|
| Mapping order | Activity ↔ Target mapping proceeds before per-Target Age Applicability review. Scheduling filters age by Activity variant. |
| Mapping roles | `Primary`, `Supporting`, `Suggested` ("Gợi ý bổ trợ"). `Suggested` is optional advice only. |
| Component | Derived from the mapped Target, not assigned separately. |
| Old Activity goal fields | Kept as Legacy until the new mapping is approved. **Removed 2026-12-24** after the approval below. |
| Mapping approval | 570 links of 90 Activities approved by the Product Owner on 2026-12-24. The 91 links of the remaining 14 Activities were approved later the same day; all 661 links are approved. |
| Factor definitions | All 41 definitions approved by the Product Owner on 2026-12-24 (Factor Registry v1.0.7 §8). TD-02, GT-02, TD-07, TAM-05 and DS-08 take the Factor Definition Review rewrite; TAM-02 adds self-worth and inner confidence. Knowledge-base Table 1 now uses the Registry definitions. |
| TD-09 | Added to skill-priority row UT-B04 (Quản lý thời gian, tự kiềm chế). |

These decisions do not change any Factor ID, name, Component or Target record. New mapping records stay unapproved until the Product Owner reviews them.

## Batch 7 and folder move (2026-12-24)

| Change | Detail |
|---|---|
| TAX-CP-09 | `DT-07-001` Self-Worth Recognition under TAM-02, type Value / Disposition. Approved / merged into Registry v1.3 |
| Folder | Approved registries moved from `change-proposal/` to `Database-design-document/bang-01-con-nguoi.taxonomy/`. `change-proposal/` keeps only changes that are not approved yet |
| File names | No version number in file names; the version is inside each file and in git history |
| Old reports | 2 Report, 3 Review, 1 PendingReview and 1 Backlog file removed after their open points moved to `08_Viec_Con_Mo.md` |

## Table 1 content approval (2026-12-24, D-102)

| Change | Detail |
|---|---|
| Detailed content | Includes, excludes, warning signs and labels of all 41 Factors, and all detailed content of 7 Pillars, approved by the Product Owner |
| Attention | "Sustained focus" goal, attention-crisis risk and the attention/hyperactivity warning moved to TT-02; TQ-01 keeps only the behaviour of clearing distractions beforehand |
| Digital disconnect | Kept in DS-08 only, removed from TAM-05 |
| Blood sugar wording | Replaced by limiting sweets and "irritable when hungry" (THAN-01, NM-01) |
| Planning, perseverance | Removed from TT-04; they belong to TT-01 |
| Breathing, relaxation | Placed in TAM-03 as a way to calm down |
| Not covered | Orange and red warnings without an `NG-` source still may not be used in answers |

## Current proposed changes — not yet approved

| Proposal | Object | Proposed change | Status |
|---|---|---|---|
| GATE-C-NAT-07 | DUC-05 / environment | `CP-NAT-07` Environmental Stewardship & Collective Action: a separate Target only if evidence is distinct from `DT-03-105` | Not approved 2026-12-24; may be reopened |

## Superseded / historical sources

- `ParentBestPal_Component_Skill_Taxonomy_Review_v0.1.md`: historical working draft. It contains 31 pre-final Component definitions including CMP-0010, older CMP-0020/CMP-0021 meanings, and a Component–Skill mapping with 12 dangling SKL references. Do not use as current source-of-truth.
- `ParentBestPal_Component_Taxonomy_Decision.md`: historical decision draft; not an override of the current Master Development Target Registry.
- `Đề xuất chia Component cho yếu tố rộng.md`: original proposal; retain as provenance only.
- `ParentBestPal_Master_Development_Target_Registry_v1.0_Review.md`: superseded filename/status; its contents are represented in `04_Master_Development_Target_Registry_v1.0_Approved.md` with the 349 Target records preserved.

## Version rules

- Batch 5 IDs `DT-05-001…DT-05-016` are approved and active; Batch 6 IDs `DT-06-001…DT-06-007` and Batch 7 ID `DT-07-001` likewise, in Master Registry v1.3.
- Master Registry v1.3 contains 373 Targets; do not renumber or rewrite the existing 349 records.
- Any future Target removal/merge/split/rename requires a Change Proposal, impact analysis, alias/deprecation policy and Change Log.
- No repository/database/Supabase update is implied by this document package.


## Governance classification

This file is the controlled decision/change authority and historical record of approved Product Owner decisions. It is not a pending-review document: unresolved questions are listed with their status and are listed in `08_Viec_Con_Mo.md`. Changes to this log are made only when a decision is confirmed or its status changes.

## Current package status (2026-12-24)

- Batch 5, 6 and 7 merges are complete at document level; Master Registry v1.3 is the sole canonical Target list.
- The separate Batch 5 proposal is not kept in this repository and is not a parallel canonical source.
- Open points from the cross-taxonomy audit are in `08_Viec_Con_Mo.md`; Taxonomy is not globally frozen.
- No Git, repository, database or Supabase mutation is included in this package.

## Folder move (2027-01-02, D-134)

| Change | Detail |
|---|---|
| Folder | `bang-01-con-nguoi.taxonomy/` moved into `Database-design-document/human-review-table/`, requested by the Product Owner. File content, IDs and names are unchanged |
